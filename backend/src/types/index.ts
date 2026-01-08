export interface User {
  id: number
  name: string
  email: string
}

export interface CacheStats {
  size: number
  maxSize: number
  hits: number
  misses: number
  averageResponseTime: number
}

export interface ApiResponse<T> {
  data?: T
  error?: string
  message?: string
}
