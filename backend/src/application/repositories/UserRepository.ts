import { User } from '@domain/entities/User.ts'

export interface UserRepository {
  save(user: User): Promise<void>
  findById(userId: string): Promise<User | undefined>
  findByEmail(email: string): Promise<User | undefined>
}
