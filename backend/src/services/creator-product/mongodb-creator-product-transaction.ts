import mongoose from 'mongoose'

import { createProductRepository } from '@/repositories/mongodb/product.repository'
import { createUserRepository } from '@/repositories/mongodb/user.repository'

import type { CreatorProductTransaction } from './creator-product-transaction'

export function createMongoCreatorProductTransaction(): CreatorProductTransaction {
  return {
    async run(callback) {
      const session = await mongoose.startSession()

      try {
        return await session.withTransaction(async () => {
          const repositories = {
            productRepository: createProductRepository({ session }),
            userRepository: createUserRepository({ session }),
          }

          return callback(repositories)
        })
      } finally {
        await session.endSession()
      }
    },
  }
}
