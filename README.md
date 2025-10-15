# Rate Limiter Backend Design

## Overview

This document explains the backend architecture of the rate limiter system using the "what, why, and how" approach for each component.

## AI-Assisted Development Process

For a detailed look at how this system was developed using AI assistance, see the [AI Development Process](./ai-development-process/README.md) documentation which includes:

- [AI Prompting Strategy](./ai-development-process/ai-prompting-strategy.md)
- [Design Constraints and Technology Choices](./ai-development-process/design-constraints.md)
- [AI-Influenced Decision Making](./ai-development-process/ai-influenced-decisions.md)
- [Technical Specifications](./ai-development-process/technical-specifications.md)
- [Conversation Logs](./ai-development-process/conversation-logs/)

## Visual Architecture

The following diagrams illustrate the backend architecture and data flow:

1. [Backend Flow Diagram](./diagrams/backend-flow.mmd) - High-level component interaction
2. [Request Flow Diagram](./diagrams/request-flow.mmd) - Detailed request processing sequence
3. [Component Architecture](./diagrams/component-architecture.mmd) - Component relationships

## Core Components

### 1. Server (`backend/server.js`)

**What:** Main application entry point that initializes the Express server and connects to databases.

**Why:** Centralizes server configuration, database connections, and route registration in one place for easier management.

**How:** 
- Loads environment variables using dotenv
- Establishes MongoDB connection via [connectDB()](file:///d:/myaii/rate-limitter/Rate-Limiter-and-Monitoring-/backend/config/db.js#L3-L12)
- Establishes Redis connection via [redis](file:///d:/myaii/rate-limitter/Rate-Limiter-and-Monitoring-/backend/config/redis.js#L3-L6) instance
- Configures Express middleware (CORS, Morgan logger, JSON parser)
- Registers API routes:
  - `/api/*` - Protected endpoints with rate limiting
  - `/admin/*` - Administrative endpoints for monitoring

### 2. Database Configuration

#### MongoDB (`backend/config/db.js`)

**What:** Handles MongoDB connection setup using Mongoose.

**Why:** Centralizes database connection logic and error handling for MongoDB.

**How:**
- Uses Mongoose to connect to MongoDB with connection string from environment variables
- Implements error handling that exits the process if connection fails
- Logs connection status to console

#### Redis (`backend/config/redis.js`)

**What:** Manages Redis connection for high-performance rate limit tracking.

**Why:** Redis provides fast, in-memory operations needed for real-time rate limiting.

**How:**
- Creates Redis instance using ioredis with connection URL from environment variables
- Sets up event listeners for connection status logging
- Handles Redis connection errors without crashing the server

### 3. Data Models

#### API Key (`backend/models/ApiKey.js`)

**What:** Defines the schema for API keys with rate limit configurations.

**Why:** Stores API key information and their associated rate limits (per-minute and per-day).

**How:**
- Uses Mongoose schema with fields for key, owner, perMinute limit, and perDay limit
- Sets default limits (100 per minute, 1000 per day) if not specified
- Ensures key uniqueness with MongoDB unique index

#### Usage Log (`backend/models/UsageLog.js`)

**What:** Defines the schema for logging API usage data.

**Why:** Tracks request history for monitoring, analytics, and debugging purposes.

**How:**
- Uses Mongoose schema with fields for API key, timestamp, route, status, response time, method, IP, and user agent
- Restricts status to "allowed" or "blocked" values
- Automatically sets timestamp on creation

### 4. Rate Limiting Logic

#### Middleware (`backend/middleware/rateLimiter.js`)

**What:** Core rate limiting implementation that intercepts requests and enforces limits.

**Why:** Centralizes rate limiting logic as middleware to protect all API endpoints consistently.

**How:**
1. Validates API key from request headers
2. Retrieves rate limit configuration from MongoDB
3. Manages daily window transitions
4. Executes Lua script in Redis for atomic rate limit evaluation
5. Logs request details to MongoDB
6. Either allows request to proceed or blocks with 429 status

#### Lua Script (`backend/utils/limiterScript.lua`)

**What:** Atomic Redis script that performs rate limit calculations.

**Why:** Ensures thread-safe rate limit evaluation without race conditions.

**How:**
1. Removes expired entries from sorted sets
2. Counts current requests in time windows
3. Compares counts against configured limits
4. If under limits, adds current request to counters
5. Sets appropriate TTLs on keys
6. Returns structured result indicating allowance status

### 5. API Routes

#### Protected Routes (`backend/routes/api.js`)

**What:** API endpoints that require rate limiting protection.

**Why:** Demonstrates how to apply rate limiting middleware to protect endpoints.

**How:**
- Defines Express router with rate limiter middleware applied to routes
- Currently implements a simple `/data` endpoint that returns a success message
- Can be extended with additional protected endpoints

#### Admin Routes (`backend/routes/admin.js`)

**What:** Administrative endpoints for monitoring and managing the rate limiter.

**Why:** Provides tools for system operators to monitor usage and manage API keys.

**How:**
- Implements usage statistics aggregation endpoint
- Provides detailed logs retrieval for specific API keys
- Offers rate limit reset functionality for troubleshooting

## Data Flow

### Request Processing

1. **Incoming Request** → Server receives request to protected endpoint
2. **API Key Validation** → Middleware validates `x-api-key` header
3. **Daily Window Check** → System ensures daily counters are current
4. **Rate Limit Evaluation** → Lua script atomically checks limits in Redis
5. **Response Handling** → Either allow request or return 429 status
6. **Logging** → Request details logged to MongoDB
7. **Endpoint Processing** → Actual endpoint logic executes
8. **Response Completion** → Final response logged to MongoDB

### Redis Data Structure

**What:** Uses Redis sorted sets to track request timestamps.

**Why:** Sorted sets provide efficient operations for time-based window management.

**How:**
- Key format: `ratelimit:{apiKey}:{timeWindow}`
- Member: Request timestamp as string
- Score: Request timestamp as numeric value
- Operations: ZREMRANGEBYSCORE (cleanup), ZCARD (counting), ZADD (adding)

## System Characteristics

### Performance

- **Latency:** Single-digit millisecond rate limit checks
- **Scalability:** Stateless Express servers with shared Redis/MongoDB
- **Concurrency:** Atomic Lua scripts prevent race conditions

### Reliability

- **Error Handling:** Graceful degradation when Redis is unavailable
- **Data Consistency:** Atomic operations in Redis ensure accurate limits
- **Recovery:** Automatic cleanup of expired data prevents memory leaks

### Security

- **API Key Protection:** Unique keys with configurable limits
- **Request Tracking:** Comprehensive logging of request metadata
- **Access Control:** Unauthorized requests blocked with appropriate HTTP status codes