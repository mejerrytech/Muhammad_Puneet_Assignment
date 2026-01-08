import type { Request, Response, NextFunction } from 'express'
import { RateLimiter } from '../rateLimiter'
import { config } from '../config'

const rateLimiter = new RateLimiter(
  config.rateLimit.maxRequests,
  config.rateLimit.windowMs,
  config.rateLimit.burstCapacity,
  config.rateLimit.burstWindowMs
)

export const rateLimitMiddleware = (req: Request, res: Response, next: NextFunction): void => {
  const clientId = req.ip || 'unknown'

  if (!rateLimiter.allowRequest(clientId)) {
    res.status(429).json({
      error: 'Too many requests',
      message: 'Rate limit exceeded. Please try again later.',
    })
    return
  }

  next()
}
