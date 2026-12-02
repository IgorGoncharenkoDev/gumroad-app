import type { UserEntity } from '@/entities/user.entity'
import type {
  CreateUserParams,
  UpdateUserParams,
} from '@/repositories/repository.types'

export type UserRepository = {
  create({ email, name, passwordHash }: CreateUserParams): Promise<UserEntity>
  findByEmail(email: string): Promise<UserEntity | null>
  findById(userId: string): Promise<UserEntity | null>
  update(params: UpdateUserParams): Promise<void>
  updateCreatorStatus(userId: string): Promise<void>
}
