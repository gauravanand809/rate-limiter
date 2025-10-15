import fs from "fs";
import path from "path";
import { redis } from "../config/redis.js";
import ApiKey from "../models/ApiKey.js";
import UsageLog from "../models/UsageLog.js";

const scriptPath = path.join(process.cwd(), "utils/limiterScript.lua");
const luaScript = fs.readFileSync(scriptPath, "utf8");

export const rateLimiter = async (req, res, next) => {
  try {
    const apiKeyHeader = req.headers["x-api-key"];
    if (!apiKeyHeader) {
      return res.status(401).json({ error: "Missing API key" });
    }

    const keyDoc = await ApiKey.findOne({ key: apiKeyHeader });
    if (!keyDoc) {
      return res.status(403).json({ error: "Invalid API key" });
    }

    console.log('Rate Limit Config:', {
      key: apiKeyHeader,
      perMinute: keyDoc.perMinute,
      perDay: keyDoc.perDay
    });

    const minuteKey = `ratelimit:${apiKeyHeader}:minute`;
    const dailyKey = `ratelimit:${apiKeyHeader}:daily`;
    const now = Date.now();
    const minuteWindow = 60_000; // 1 minute in ms
    const dayWindow = 86_400_000; // 24 hours in ms
    const minuteTTL = 120; // 2 minutes
    const dailyTTL = 86_400; // 24 hours

// Get the current day's start timestamp
const startOfDay = new Date();
startOfDay.setHours(0, 0, 0, 0);

// Only clear daily data if it's from a previous day
const dailyKeyExists = await redis.exists(dailyKey);
if (dailyKeyExists) {
  const oldestRequest = await redis.zrange(dailyKey, 0, 0, 'WITHSCORES');
  if (oldestRequest && oldestRequest[1] < startOfDay.getTime()) {
    // Clear both daily and minute counters on day change
    await redis.del(dailyKey);
    await redis.del(minuteKey);
  }
}

const [allowed, minuteCount, dailyCount, limitType, minLimit, dayLimit] = await redis.eval(
      luaScript,
      2, // number of keys
      minuteKey,
      dailyKey,
      now,
      minuteWindow,
      dayWindow,
      keyDoc.perMinute,
      keyDoc.perDay,
      minuteTTL,
      dailyTTL
    );

    console.log('Rate Limit Check:', {
      apiKey: apiKeyHeader,
      allowed: allowed === 1,
      limitType: limitType || 'none',
      dailyCount,
      dailyLimit: keyDoc.perDay,
      minuteCount,
      minuteLimit: keyDoc.perMinute,
      timestamp: new Date().toISOString()
    });

    const startTime = process.hrtime();
    
    if (allowed === 0) {
      // Log to Mongo
      await UsageLog.create({
        apiKey: apiKeyHeader,
        route: req.path,
        status: "blocked",
        method: req.method,
        ip: req.ip,
        userAgent: req.get('user-agent'),
        responseTime: process.hrtime(startTime)[1] / 1000000 // Convert to milliseconds
      });

      const errorMessage = limitType === 'daily' 
        ? "Daily rate limit exceeded. Please try again tomorrow." 
        : "Rate limit exceeded for current minute. Please try again soon.";

      return res.status(429).json({
        error: errorMessage,
        limitType,
        currentCounts: {
          minute: minuteCount,
          daily: dailyCount
        },
        limits: {
          minute: keyDoc.perMinute,
          daily: keyDoc.perDay
        },
        remainingRequests: {
          minute: Math.max(0, keyDoc.perMinute - minuteCount),
          daily: Math.max(0, keyDoc.perDay - dailyCount)
        }
      });
    }

    // Log allowed request
    await UsageLog.create({
      apiKey: apiKeyHeader,
      route: req.path,
      status: "allowed",
      method: req.method,
      ip: req.ip,
      userAgent: req.get('user-agent'),
      responseTime: process.hrtime(startTime)[1] / 1000000 // Convert to milliseconds
    });

    next();
  } catch (err) {
    console.error("RateLimiter error:", err);
    res.status(500).json({ error: "Internal Server Error" });
  }
};
