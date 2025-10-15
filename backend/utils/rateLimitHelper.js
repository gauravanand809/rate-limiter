/**
 * JavaScript implementation of rate limiting logic
 * Replaces the Lua script functionality with Node.js code
 */

/**
 * Check if a request is allowed based on rate limits
 * @param {Object} redis - Redis client instance
 * @param {string} minuteKey - Redis key for minute counter
 * @param {string} dailyKey - Redis key for daily counter
 * @param {number} now - Current timestamp
 * @param {number} minuteWindow - Minute window size in milliseconds
 * @param {number} dayWindow - Day window size in milliseconds
 * @param {number} minuteLimit - Maximum requests per minute
 * @param {number} dailyLimit - Maximum requests per day
 * @param {number} minuteTTL - TTL for minute key in seconds
 * @param {number} dailyTTL - TTL for daily key in seconds
 * @returns {Object} Result object with allowance status and counts
 */
export const checkRateLimit = async (redis, minuteKey, dailyKey, now, minuteWindow, dayWindow, minuteLimit, dailyLimit, minuteTTL, dailyTTL) => {
  try {
    // Clean up old entries
    await redis.zremrangebyscore(minuteKey, '-inf', now - minuteWindow);
    await redis.zremrangebyscore(dailyKey, '-inf', now - dayWindow);

    // Get current counts
    const minuteCount = await redis.zcard(minuteKey);
    const dailyCount = await redis.zcard(dailyKey);

    // Check minute limit first
    if (minuteCount >= minuteLimit) {
      return {
        allowed: false,
        minuteCount,
        dailyCount,
        limitType: "minute",
        minuteLimit,
        dailyLimit
      };
    }

    // Then check daily limit
    if (dailyCount >= dailyLimit) {
      return {
        allowed: false,
        minuteCount,
        dailyCount,
        limitType: "daily",
        minuteLimit,
        dailyLimit
      };
    }

    // If we're under both limits, allow the request
    await redis.zadd(minuteKey, now, now.toString());
    await redis.zadd(dailyKey, now, now.toString());

    // Set TTL
    await redis.expire(minuteKey, minuteTTL);
    await redis.expire(dailyKey, dailyTTL);

    return {
      allowed: true,
      minuteCount: minuteCount + 1,
      dailyCount: dailyCount + 1,
      limitType: "allowed",
      minuteLimit,
      dailyLimit
    };
  } catch (error) {
    console.error("Rate limit check error:", error);
    throw error;
  }
};