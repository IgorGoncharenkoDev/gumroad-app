import { UserModel } from '@/db/mongodb/models/user.model'
import { toUserEntity } from '@/lib/mappers/user.mapper'
import type { MongoRepositoryDependencies } from '@/repositories/mongodb/repository.types'
import type { UserRepository } from '@/repositories/user.repository'

export function createUserRepository({
  session,
}: MongoRepositoryDependencies = {}): UserRepository {
  return {
    async create({ email, name, passwordHash }) {
      const document = await UserModel.create({
        email,
        name,
        passwordHash,
      })

      return toUserEntity(document)
    },
    async findByEmail(email) {
      const document = await UserModel.findOne({ email })

      if (!document) {
        return null
      }

      return toUserEntity(document)
    },
    async findById(userId) {
      const document = await UserModel.findById(userId)

      if (!document) {
        return null
      }

      return toUserEntity(document)
    },
    async update({ filter, update }) {
      await UserModel.updateOne(
        filter,
        {
          $set: update,
        },
        {
          session,
        },
      )
    },
    async updateCreatorStatus(userId: string) {
      await UserModel.updateOne(
        {
          _id: userId,
          isCreator: false,
        },
        {
          $set: {
            isCreator: true,
          },
        },
        {
          session,
        },
      )
    },
  }
}