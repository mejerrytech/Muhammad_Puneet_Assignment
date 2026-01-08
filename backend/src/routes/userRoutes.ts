import { Router } from 'express'
import type { Request, Response } from 'express'
import { LRUCache } from '../cache'
import { RequestQueue } from '../requestQueue'
import { UserService } from '../services/userService'
import { rateLimitMiddleware } from '../middleware/rateLimitMiddleware'
import { config } from '../config'
import type { User } from '../types'

const router = Router()
const cache = new LRUCache<User>(config.cache.maxSize, config.cache.ttl)
const requestQueue = new RequestQueue()
const userService = new UserService()

router.get('/:id', rateLimitMiddleware, async (req: Request, res: Response): Promise<void> => {
  const startTime = Date.now()
  const userIdParam = req.params.id

  if (!userIdParam) {
    res.status(400).json({ error: 'User ID is required' })
    return
  }

  const userId = parseInt(userIdParam, 10)

  if (isNaN(userId)) {
    res.status(400).json({ error: 'Invalid user ID' })
    return
  }

  const cachedUser = cache.get(userId.toString())
  if (cachedUser) {
    const responseTime = Date.now() - startTime
    cache.recordResponseTime(responseTime)
    res.json({ ...cachedUser, cached: true, responseTime })
    return
  }

  try {
    const user = await requestQueue.enqueue(userId.toString(), () =>
      userService.getUserById(userId)
    )

    if (!user) {
      res.status(404).json({
        error: 'User not found',
        message: `User with ID ${userId} does not exist`,
      })
      return
    }

    cache.set(userId.toString(), user)
    const responseTime = Date.now() - startTime
    cache.recordResponseTime(responseTime)

    res.json({ ...user, cached: false, responseTime })
  } catch {
    res.status(500).json({ error: 'Internal server error' })
  }
})

router.post('/', rateLimitMiddleware, (req: Request, res: Response): void => {
  const { name, email } = req.body

  if (!name || !email) {
    res.status(400).json({ error: 'Name and email are required' })
    return
  }

  const newUser = userService.createUser(name, email)
  cache.set(newUser.id.toString(), newUser)

  res.status(201).json(newUser)
})

export default router
