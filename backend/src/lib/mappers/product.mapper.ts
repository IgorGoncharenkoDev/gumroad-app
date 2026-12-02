/*
* a mapper is designed to accept an Entity and to spit out a DTO that we intend to expose to an API consumer
* */

import type {
  PublicProductListRecordDTO,
  PublicProductRecordDTO,
  SafeProductDTO,
} from '@/api/types/dtos.types'
import type { DbProductDocument } from '@/db/mongodb/models/product.model'
import type {
  ProductEntity,
  PublicProductEntity,
  PublicProductListEntity,
} from '@/entities/product.entity'

export function toSafeProductDTO(product: ProductEntity): SafeProductDTO {
  return {
    id: product.id,
    creatorId: product.creatorId,
    title: product.title,
    description: product.description,
    price: product.price / 100,
    slug: product.slug,
    coverImageAssetId: product.coverImageAssetId,
    stats: product.stats,
    visibility: product.visibility,
  }
}

export function toPublicProductListRecordDTO(
  product: PublicProductListEntity,
): PublicProductListRecordDTO {
  return {
    coverUrl: product.coverUrl,
    creatorId: product.creatorId,
    id: product.id,
    price: product.price,
    slug: product.slug,
    title: product.title,
  }
}

export function toPublicProductRecordDTO(
  product: PublicProductEntity,
): PublicProductRecordDTO {
  return {
    coverImageAssetId: product.coverImageAssetId ?? null,
    coverUrl: product.coverUrl,
    creatorId: product.creatorId,
    currency: product.currency,
    description: product.description,
    id: product.id,
    price: product.price,
    slug: product.slug,
    stats: { ...product.stats },
    title: product.title,
    visibility: product.visibility,
  }
}

export function toProductEntity(document: DbProductDocument): ProductEntity {
  return {
    id: document._id.toString(),
    creatorId: document.creatorId.toString(),

    title: document.title,
    description: document.description,
    price: document.price,
    currency: document.currency,

    slug: document.slug,
    visibility: document.visibility,

    coverImageAssetId: document.coverImageAssetId?.toString() ?? null,

    stats: {
      assetCount: document.stats.assetCount,
      soldCount: document.stats.soldCount,
    },

    createdAt: document.createdAt,
    updatedAt: document.updatedAt,
  }
}