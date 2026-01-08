import dotenv from 'dotenv'

dotenv.config()

export const config = {
  port: process.env.PORT,
  corsOrigin: process.env.CORS_ORIGIN,
  cache: {
    maxSize: 100,
    ttl: 60000,
  },
  rateLimit: {
    maxRequests: 10,
    windowMs: 60000,
    burstCapacity: 5,
    burstWindowMs: 10000,
  },
}
