# User Data API with Advanced Caching

An expert-level Express.js API featuring advanced caching strategies, sophisticated rate limiting, and asynchronous request processing for high-performance user data management.

## Features

- **LRU Cache Implementation**: Least Recently Used cache with 60-second TTL and automatic stale entry cleanup
- **Sophisticated Rate Limiting**: Token bucket algorithm with burst capacity (10 req/min, 5 burst in 10s)
- **Asynchronous Request Queue**: Handles concurrent requests efficiently, preventing duplicate database calls
- **Cache Statistics**: Real-time monitoring of cache hits, misses, size, and average response times
- **TypeScript**: Full type safety with strict mode enabled

## Architecture & Design Decisions

### Caching Strategy
The LRU cache uses a doubly-linked list with a hash map for O(1) get/set operations. A background task runs every 10 seconds to clear stale entries, preventing memory leaks. The cache stores up to 100 entries with a 60-second TTL. This approach balances memory usage with performance, ensuring frequently accessed data stays hot while old data is automatically evicted.

### Rate Limiting
Implemented a token bucket algorithm with dual-layer protection: a base rate limit (10 req/min) and a burst capacity (5 req/10s). This allows legitimate burst traffic while preventing abuse. The refill mechanism is time-based, providing smooth rate limiting without strict time windows.

### Asynchronous Processing
The RequestQueue class implements request coalescing - when multiple concurrent requests arrive for the same user ID, only one database call is made. Subsequent requests wait for the first to complete and share the result. This dramatically reduces load during traffic spikes and prevents cache stampede scenarios.

## Installation & Running

```bash
# Install dependencies
npm install

# Development mode with hot reload
npm run dev

# Build for production
npm run build

# Run production build
npm start
```

## API Endpoints

### GET /users/:id
Retrieve user data by ID with caching.

**Response:**
```json
{
  "id": 1,
  "name": "John Doe",
  "email": "john@example.com",
  "cached": false,
  "responseTime": 203
}
```

**Status Codes:**
- 200: Success
- 400: Invalid user ID
- 404: User not found
- 429: Rate limit exceeded

### POST /users
Create a new user (automatically cached).

**Request Body:**
```json
{
  "name": "Bob Wilson",
  "email": "bob@example.com"
}
```

**Response:**
```json
{
  "id": 4,
  "name": "Bob Wilson",
  "email": "bob@example.com"
}
```

### GET /cache-status
Get cache statistics and performance metrics.

**Response:**
```json
{
  "size": 3,
  "maxSize": 100,
  "hits": 45,
  "misses": 12,
  "averageResponseTime": 15.23
}
```

### DELETE /cache
Clear the entire cache.

**Response:**
```json
{
  "message": "Cache cleared successfully"
}
```

## Testing

### Test Caching Effect
```bash
# First request (cache miss, ~200ms)
curl http://localhost:5000/users/1

# Second request (cache hit, <5ms)
curl http://localhost:5000/users/1
```

### Test Rate Limiting
```bash
# Send 15 rapid requests (last 5 should be rate limited)
for i in {1..15}; do curl http://localhost:5000/users/1; done
```

### Test Concurrent Requests
```bash
# Send 10 concurrent requests for the same user
for i in {1..10}; do curl http://localhost:5000/users/1 & done
wait
```

### Monitor Cache Performance
```bash
curl http://localhost:5000/cache-status
```

## Performance Characteristics

- **Cache Hit Response Time**: < 5ms
- **Cache Miss Response Time**: ~200ms (simulated DB delay)
- **Concurrent Request Handling**: Single DB call for multiple simultaneous requests
- **Rate Limit**: 10 requests/minute with 5-request burst capacity
- **Memory**: O(n) where n is cache size (max 100 entries)

## Trade-offs & Considerations

**LRU vs Other Strategies**: LRU was chosen over LFU (Least Frequently Used) because it better handles changing access patterns. In a real-world scenario, user access patterns shift over time, and LRU adapts better.

**In-Memory vs Redis**: This implementation uses in-memory caching for simplicity and performance. For production with multiple server instances, Redis would be necessary for shared cache state.

**Rate Limiting Granularity**: Per-IP rate limiting is simple but can be problematic behind proxies. Production systems should use authenticated user IDs or more sophisticated fingerprinting.

**Request Queue**: The current implementation is in-memory and single-process. For distributed systems, consider Redis-based queues (Bull, BullMQ) or message brokers.

## Environment Variables

Create a `.env` file:

```env
PORT=5000
CORS_ORIGIN=http://localhost:5173
```

## Dependencies

- **express**: Web framework
- **cors**: Cross-origin resource sharing
- **dotenv**: Environment variable management
- **TypeScript**: Type safety and better developer experience
