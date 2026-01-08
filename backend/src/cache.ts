interface CacheNode<T> {
  key: string
  value: T
  timestamp: number
  prev: CacheNode<T> | null
  next: CacheNode<T> | null
}

interface CacheStats {
  size: number
  maxSize: number
  hits: number
  misses: number
  averageResponseTime: number
}

export class LRUCache<T> {
  private maxSize: number
  private ttl: number
  private cache: Map<string, CacheNode<T>>
  private head: CacheNode<T> | null
  private tail: CacheNode<T> | null
  private hits: number
  private misses: number
  private responseTimes: number[]
  private cleanupInterval: NodeJS.Timeout

  constructor(maxSize: number, ttl: number) {
    this.maxSize = maxSize
    this.ttl = ttl
    this.cache = new Map()
    this.head = null
    this.tail = null
    this.hits = 0
    this.misses = 0
    this.responseTimes = []

    this.cleanupInterval = setInterval(() => {
      this.clearStaleEntries()
    }, 10000)
  }

  private clearStaleEntries(): void {
    const now = Date.now()
    const keysToDelete: string[] = []

    this.cache.forEach((node, key) => {
      if (now - node.timestamp > this.ttl) {
        keysToDelete.push(key)
      }
    })

    keysToDelete.forEach(key => {
      this.remove(key)
    })
  }

  private moveToFront(node: CacheNode<T>): void {
    if (node === this.head) return

    if (node.prev) node.prev.next = node.next
    if (node.next) node.next.prev = node.prev
    if (node === this.tail) this.tail = node.prev

    node.prev = null
    node.next = this.head
    if (this.head) this.head.prev = node
    this.head = node
    if (!this.tail) this.tail = node
  }

  private removeLRU(): void {
    if (!this.tail) return

    const key = this.tail.key
    if (this.tail.prev) {
      this.tail.prev.next = null
      this.tail = this.tail.prev
    } else {
      this.head = null
      this.tail = null
    }

    this.cache.delete(key)
  }

  private remove(key: string): void {
    const node = this.cache.get(key)
    if (!node) return

    if (node.prev) node.prev.next = node.next
    if (node.next) node.next.prev = node.prev
    if (node === this.head) this.head = node.next
    if (node === this.tail) this.tail = node.prev

    this.cache.delete(key)
  }

  get(key: string): T | null {
    const node = this.cache.get(key)

    if (!node) {
      this.misses++
      return null
    }

    if (Date.now() - node.timestamp > this.ttl) {
      this.remove(key)
      this.misses++
      return null
    }

    this.hits++
    this.moveToFront(node)
    return node.value
  }

  set(key: string, value: T): void {
    if (this.cache.has(key)) {
      const node = this.cache.get(key)!
      node.value = value
      node.timestamp = Date.now()
      this.moveToFront(node)
      return
    }

    const newNode: CacheNode<T> = {
      key,
      value,
      timestamp: Date.now(),
      prev: null,
      next: this.head,
    }

    if (this.head) this.head.prev = newNode
    this.head = newNode
    if (!this.tail) this.tail = newNode

    this.cache.set(key, newNode)

    if (this.cache.size > this.maxSize) {
      this.removeLRU()
    }
  }

  clear(): void {
    this.cache.clear()
    this.head = null
    this.tail = null
    this.hits = 0
    this.misses = 0
    this.responseTimes = []
  }

  recordResponseTime(time: number): void {
    this.responseTimes.push(time)
    if (this.responseTimes.length > 1000) {
      this.responseTimes.shift()
    }
  }

  getStats(): CacheStats {
    const avgResponseTime =
      this.responseTimes.length > 0
        ? this.responseTimes.reduce((a, b) => a + b, 0) / this.responseTimes.length
        : 0

    return {
      size: this.cache.size,
      maxSize: this.maxSize,
      hits: this.hits,
      misses: this.misses,
      averageResponseTime: Math.round(avgResponseTime * 100) / 100,
    }
  }

  destroy(): void {
    clearInterval(this.cleanupInterval)
  }
}
