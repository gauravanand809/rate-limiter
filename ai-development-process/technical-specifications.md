# Technical Specifications Document

This document outlines the technical specifications that were developed through the AI-assisted process for the rate limiter system.

## System Overview

The rate limiter system implements a sliding window algorithm to enforce request rate limits on API endpoints. It supports both per-minute and per-day rate limits with automatic window transitions.

## Architecture Components

### Backend Services

#### Express.js Server
- **Purpose**: Main application entry point
- **Responsibilities**:
  - Route handling for API and administrative endpoints
  - Middleware integration
  - Database and cache connections
- **Key Features**:
  - RESTful API design
  - CORS support
  - Request logging

#### Rate Limiting Middleware
- **Purpose**: Enforce rate limits on protected endpoints
- **Algorithm**: Sliding window using Redis sorted sets
- **Key Operations**:
  - API key validation
  - Daily window transition detection
  - Rate limit evaluation
  - Request logging

#### Data Access Layer
- **MongoDB Models**:
  - ApiKey: Store API key configurations
  - UsageLog: Track request history
- **Redis Operations**:
  - Sorted set management for sliding windows
  - Atomic operations for consistency

### Data Models

#### ApiKey Model
```javascript
{
  key: String,          // Unique API key
  owner: String,        // Owner identifier
  perMinute: Number,    // Requests per minute limit
  perDay: Number        // Requests per day limit
}
```

#### UsageLog Model
```javascript
{
  apiKey: String,       // Associated API key
  timestamp: Date,      // Request timestamp
  route: String,        // Requested endpoint
  status: String,       // "allowed" or "blocked"
  responseTime: Number, // Request processing time
  method: String,       // HTTP method
  ip: String,           // Client IP address
  userAgent: String     // Client user agent
}
```

### Redis Data Structure

#### Key Format
- Minute window: `ratelimit:{apiKey}:minute`
- Daily window: `ratelimit:{apiKey}:daily`

#### Sorted Set Structure
- Member: Request timestamp (string)
- Score: Request timestamp (number)

### API Endpoints

#### Protected Routes
- `GET /api/data` - Sample protected endpoint

#### Administrative Routes
- `GET /admin/usage` - Usage statistics aggregation
- `GET /admin/logs/:apiKey` - Request logs for specific API key
- `GET /admin/keys` - List all API keys
- `POST /admin/reset/:apiKey` - Reset rate limits for API key

## Implementation Details

### Sliding Window Algorithm

1. **Window Management**:
   - Remove expired entries with `ZREMRANGEBYSCORE`
   - Count current requests with `ZCARD`
   - Add new requests with `ZADD`

2. **Daily Transition Handling**:
   - Check for day boundary crossings
   - Automatically clear counters when day changes
   - Reset both minute and daily counters

3. **Rate Limit Evaluation**:
   - Check minute limit first
   - Check daily limit second
   - Allow request if both limits are satisfied

### Performance Optimizations

1. **Connection Pooling**:
   - Redis connection pooling
   - MongoDB connection pooling

2. **Asynchronous Operations**:
   - Non-blocking logging to MongoDB
   - Parallel Redis operations where possible

3. **Efficient Data Access**:
   - Indexed MongoDB queries
   - Optimized Redis key structure

### Error Handling

1. **Graceful Degradation**:
   - Allow requests when Redis is unavailable
   - Log errors without blocking requests

2. **Validation**:
   - API key validation
   - Request parameter validation

3. **Recovery**:
   - Automatic cleanup of expired data
   - Connection retry mechanisms

## Technology Stack

### Backend
- **Runtime**: Node.js
- **Framework**: Express.js
- **Database**: MongoDB with Mongoose
- **Cache**: Redis with ioredis
- **Logging**: Morgan
- **Environment**: Dotenv

### Frontend
- **Framework**: React with Vite
- **Styling**: Tailwind CSS
- **Charts**: Chart.js
- **State Management**: React hooks

### Infrastructure
- **Containerization**: Docker (planned)
- **Deployment**: Platform agnostic
- **Monitoring**: Console logging

## Scalability Considerations

### Horizontal Scaling
- Stateless application servers
- Redis Cluster for distributed caching
- MongoDB replica sets

### Performance Metrics
- Sub-millisecond rate limit checks
- Support for thousands of concurrent API keys
- Memory-efficient data structures

### Resource Management
- Automatic TTL-based cleanup
- Connection pooling
- Efficient database indexing

This technical specification document represents the culmination of the AI-assisted development process, incorporating insights and recommendations from multiple conversations while maintaining human oversight of architectural decisions.