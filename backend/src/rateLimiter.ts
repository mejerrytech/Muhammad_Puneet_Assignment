interface RateLimitEntry {
  tokens: number
  lastRefill: number
  burstTokens: number
  lastBurstRefill: number
}

export class RateLimiter {
  private maxRequests: number
  private windowMs: number
  private burstCapacity: number
  private burstWindowMs: number
  private clients: Map<string, RateLimitEntry>

  constructor(maxRequests: number, windowMs: number, burstCapacity: number, burstWindowMs: number) {
    this.maxRequests = maxRequests
    this.windowMs = windowMs
    this.burstCapacity = burstCapacity
    this.burstWindowMs = burstWindowMs
    this.clients = new Map()

    setInterval(() => {
      const now = Date.now()
      this.clients.forEach((entry, clientId) => {
        if (now - entry.lastRefill > this.windowMs * 2) {
          this.clients.delete(clientId)
        }
      })
    }, 60000)
  }

  allowRequest(clientId: string): boolean {
    const now = Date.now()
    let entry = this.clients.get(clientId)

    if (!entry) {
      entry = {
        tokens: this.maxRequests - 1,
        lastRefill: now,
        burstTokens: this.burstCapacity - 1,
        lastBurstRefill: now,
      }
      this.clients.set(clientId, entry)
      return true
    }

    const timeSinceLastRefill = now - entry.lastRefill
    const tokensToAdd = Math.floor((timeSinceLastRefill / this.windowMs) * this.maxRequests)
    if (tokensToAdd > 0) {
      entry.tokens = Math.min(this.maxRequests, entry.tokens + tokensToAdd)
      entry.lastRefill = now
    }

    const timeSinceLastBurstRefill = now - entry.lastBurstRefill
    const burstTokensToAdd = Math.floor(
      (timeSinceLastBurstRefill / this.burstWindowMs) * this.burstCapacity
    )
    if (burstTokensToAdd > 0) {
      entry.burstTokens = Math.min(this.burstCapacity, entry.burstTokens + burstTokensToAdd)
      entry.lastBurstRefill = now
    }

    if (entry.burstTokens > 0 && entry.tokens > 0) {
      entry.tokens--
      entry.burstTokens--
      return true
    }

    return false
  }
}
