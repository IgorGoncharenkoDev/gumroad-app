/*
* a mapper is designed to accept an Entity and to spit out a DTO that we intend to expose to an API consumer
* */

import type { SafeUserDTO } from '@/api/types/dtos.types'
import type { DbUserDocument } from '@/db/mongodb/models/user.model'
import type { UserEntity } from '@/entities/user.entity'

export function toSafeUserDTO(userEntity: UserEntity): SafeUserDTO {
  return {
    email: userEntity.email,
    id: userEntity.id,
    isCreator: userEntity.isCreator,
    name: userEntity.name,
  }
}

export function toUserEntity(
  document: DbUserDocument,
): UserEntity {
  return {
    id: document._id.toString(),
    email: document.email,
    name: document.name,
    isCreator: document.isCreator,
    passwordHash: document.passwordHash,
    createdAt: document.createdAt,
    updatedAt: document.updatedAt,
  }
}