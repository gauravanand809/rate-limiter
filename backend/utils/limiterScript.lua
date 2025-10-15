local minute_key = KEYS[1]
local daily_key = KEYS[2]
local now = tonumber(ARGV[1])
local minute_window = tonumber(ARGV[2])
local day_window = tonumber(ARGV[3])
local minute_limit = tonumber(ARGV[4])
local daily_limit = tonumber(ARGV[5])
local minute_ttl = tonumber(ARGV[6])
local daily_ttl = tonumber(ARGV[7])

-- Clean up old entries
redis.call('ZREMRANGEBYSCORE', minute_key, '-inf', now - minute_window)
redis.call('ZREMRANGEBYSCORE', daily_key, '-inf', now - day_window)

-- Get current counts
local minute_count = redis.call('ZCARD', minute_key)
local daily_count = redis.call('ZCARD', daily_key)

-- Check minute limit first
if minute_count >= minute_limit then
    return {0, minute_count, daily_count, "minute", minute_limit, daily_limit}
end

-- Then check daily limit
if daily_count >= daily_limit then
    return {0, minute_count, daily_count, "daily", minute_limit, daily_limit}
end

-- If we're under both limits, allow the request
redis.call('ZADD', minute_key, now, tostring(now))
redis.call('ZADD', daily_key, now, tostring(now))

-- Set TTL
redis.call('EXPIRE', minute_key, minute_ttl)
redis.call('EXPIRE', daily_key, daily_ttl)

return {1, minute_count + 1, daily_count + 1, "allowed", minute_limit, daily_limit}
