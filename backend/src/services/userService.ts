import type { User } from '../types'
import { mockUsers } from '../data/mockUsers'

export class UserService {
  async getUserById(id: number): Promise<User | null> {
    await new Promise(resolve => setTimeout(resolve, 200))
    return mockUsers[id] || null
  }

  createUser(name: string, email: string): User {
    const newId = Math.max(...Object.keys(mockUsers).map(Number), 0) + 1
    const newUser: User = { id: newId, name, email }
    mockUsers[newId] = newUser
    return newUser
  }

  getAllUsers(): User[] {
    return Object.values(mockUsers)
  }
}
