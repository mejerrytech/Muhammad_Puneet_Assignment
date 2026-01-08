import { Router } from 'express'
import type { Request, Response } from 'express'
import { LRUCache } from '../cache'
import { config } from '../config'
import type { User } from '../types'

const router = Router()
const cache = new LRUCache<User>(config.cache.maxSize, config.cache.ttl)

router.get('/status', (_req: Request, res: Response): void => {
  const stats = cache.getStats()
  res.json(stats)
})

router.delete('/', (_req: Request, res: Response): void => {
  cache.clear()
  res.json({ message: 'Cache cleared successfully' })
})

export default router
export { cache }
