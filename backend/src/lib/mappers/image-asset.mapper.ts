/*
* a mapper is designed to accept an Entity and to spit out a DTO that we intend to expose to an API consumer
* */

import type { SafeImageAssetDTO } from '@/api/types/dtos.types'
import type { DbImageAssetDocument } from '@/db/mongodb/models/image-asset.model'
import type { ImageAssetEntity } from '@/entities/image-asset.entity'

export function toSafeImageAssetDTO(imageAssetEntity: ImageAssetEntity,
): SafeImageAssetDTO {
  return {
    id: imageAssetEntity.id,
    creatorId: imageAssetEntity.creatorId,
    cloudinary: {
      secureUrl: imageAssetEntity.cloudinary.secureUrl,
    },
    productId: imageAssetEntity.productId,
    meta: {
      contentType: imageAssetEntity.meta.contentType,
      filename: imageAssetEntity.meta.filename,
      sizeBytes: imageAssetEntity.meta.sizeBytes,
      width: imageAssetEntity.meta.width,
      height: imageAssetEntity.meta.height,
    },
    source: {
      sourcePageUrl: imageAssetEntity.source.sourcePageUrl,
      sourceUrl: imageAssetEntity.source.sourceUrl,
    },
    orderIndex: imageAssetEntity.orderIndex,
  }
}

export function toImageAssetEntity(document: DbImageAssetDocument): ImageAssetEntity {
  return {
    id: document._id.toString(),

    productId: document.productId.toString(),
    creatorId: document.creatorId.toString(),

    source: {
      sourceUrl: document.source.sourceUrl,
      sourcePageUrl: document.source.sourcePageUrl
    },

    cloudinary: {
      publicId: document.cloudinary.publicId,
      secureUrl: document.cloudinary.secureUrl,
      folder: document.cloudinary.folder,
    },

    meta: {
      filename: document.meta.filename,
      contentType: document.meta.contentType,
      sizeBytes: document.meta.sizeBytes,
      width: document.meta.width,
      height: document.meta.height,
    },

    orderIndex: document.orderIndex,

    createdAt: document.createdAt,
    updatedAt: document.updatedAt,
  }
}