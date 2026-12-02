import type { ProductRepository } from '@/repositories/product.repository'
import type { UserRepository } from '@/repositories/user.repository'

export type CreatorProductRepositories = {
  productRepository: ProductRepository
  userRepository: UserRepository
}