import express from 'express'
import type { Request, Response } from 'express'
import cors from 'cors'
import { config } from './config'
import { errorHandler } from './middleware/errorHandler'
import userRoutes from './routes/userRoutes'
import cacheRoutes from './routes/cacheRoutes'

const app = express()

// Middleware
app.use(
  cors({
    origin: config.corsOrigin,
    credentials: true,
  })
)
app.use(express.json())
app.use(express.urlencoded({ extended: true }))

// Routes
app.get('/', (_req: Request, res: Response): void => {
  res.json({ message: 'User Data API with Advanced Caching' })
})

app.get('/api/health', (_req: Request, res: Response): void => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() })
})

app.use('/users', userRoutes)
app.use('/cache', cacheRoutes)

// Error handler (must be last)
app.use(errorHandler)

// Start server
app.listen(config.port, () => {
  console.log(`Server is running on http://localhost:${config.port}`)
})
