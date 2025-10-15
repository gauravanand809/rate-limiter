import express from "express";
import UsageLog from "../models/UsageLog.js";
import ApiKey from "../models/ApiKey.js";
import { redis } from "../config/redis.js";

const router = express.Router();

// Fetch usage stats per API key
router.get("/usage", async (req, res) => {
  const stats = await UsageLog.aggregate([
    {
      $group: {
        _id: "$apiKey",
        totalRequests: { $sum: 1 },
        allowed: { $sum: { $cond: [{ $eq: ["$status", "allowed"] }, 1, 0] } },
        blocked: { $sum: { $cond: [{ $eq: ["$status", "blocked"] }, 1, 0] } },
      },
    },
  ]);

  res.json(stats);
});

// Fetch logs for a specific API key
router.get("/logs/:apiKey", async (req, res) => {
  const { apiKey } = req.params;
  const logs = await UsageLog.find({ apiKey })
    .sort({ timestamp: -1 })
    .limit(100); // Get last 100 logs
  res.json(logs);
});

// Fetch all API keys
router.get("/keys", async (req, res) => {
  try {
    const keys = await ApiKey.find({}, { key: 1, owner: 1, perMinute: 1, perDay: 1 });
    res.json(keys);
  } catch (error) {
    console.error('Error fetching API keys:', error);
    res.status(500).json({ error: "Failed to fetch API keys" });
  }
});

// Reset limits for a specific API key
router.post("/reset/:apiKey", async (req, res) => {
  const { apiKey } = req.params;
  
  try {
    // Clear Redis rate limit data
    const minuteKey = `ratelimit:${apiKey}:minute`;
    const dailyKey = `ratelimit:${apiKey}:daily`;
    await redis.del(minuteKey);
    await redis.del(dailyKey);

    // Clear usage logs for this key
    await UsageLog.deleteMany({ apiKey });

    res.json({ success: true, message: `Rate limits reset for ${apiKey}` });
  } catch (error) {
    console.error('Reset error:', error);
    res.status(500).json({ success: false, error: "Failed to reset limits" });
  }
});

export default router;