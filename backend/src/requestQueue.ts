interface QueueEntry<T> {
  promise: Promise<T>
  resolve: (value: T) => void
  reject: (error: Error) => void
}

export class RequestQueue {
  // eslint-disable-next-line @typescript-eslint/no-explicit-any
  private pendingRequests: Map<string, QueueEntry<any>>

  constructor() {
    this.pendingRequests = new Map()
  }

  async enqueue<T>(key: string, fetchFn: () => Promise<T>): Promise<T> {
    if (this.pendingRequests.has(key)) {
      return this.pendingRequests.get(key)!.promise
    }

    let resolve: (value: T) => void
    let reject: (error: Error) => void

    const promise = new Promise<T>((res, rej) => {
      resolve = res
      reject = rej
    })

    const entry: QueueEntry<T> = {
      promise,
      resolve: resolve!,
      reject: reject!,
    }

    this.pendingRequests.set(key, entry)

    try {
      const result = await fetchFn()
      entry.resolve(result)
      return result
    } catch (error) {
      entry.reject(error as Error)
      throw error
    } finally {
      this.pendingRequests.delete(key)
    }
  }
}
