import { Types } from 'mongoose'

import { ImageAssetModel } from '@/db/mongodb/models/image-asset.model'
import { ProductModel } from '@/db/mongodb/models/product.model'
import type { PublicProductEntity, PublicProductListEntity } from '@/entities/product.entity'
import type { MongoRepositoryDependencies } from '@/repositories/mongodb/repository.types'
import type { PublicProductRepository } from '@/repositories/public-product.repository'

/*
* There is no need to apply a mapper just to convert the result from a Mongoose document into an application entity.
*
* Convention rule:
*   For aggregation queries, we can project directly into the desired shape and avoid a mapper.
* */

export function createPublicProductRepository({
  session,
}: MongoRepositoryDependencies = {}): PublicProductRepository {
  return {
    async getProduct(productId) {
      const [product] = await ProductModel.aggregate<PublicProductEntity>([
        // pipeline
        {
          $match: {
            _id: new Types.ObjectId(productId),
            visibility: 'published',
          },
        },
        {
          $lookup: {
            from: ImageAssetModel.collection.name,
            localField: 'coverImageAssetId',
            foreignField: '_id',
            as: 'cover',
          },
        },
        {
          $addFields: {
            coverUrl: {
              $ifNull: [{ $first: '$cover.cloudinary.secureUrl' }, null],
            },
          },
        },
        {
          $project: {
            id: { $toString: '$_id' },
            creatorId: { $toString: '$creatorId' },
            coverImageAssetId: {
              $cond: [
                { $ne: ['$coverImageAssetId', null] },
                { $toString: '$coverImageAssetId' },
                null,
              ],
            },
            title: 1,
            description: 1,
            price: 1,
            currency: 1,
            slug: 1,
            visibility: 1,
            stats: 1,
            createdAt: 1,
            updatedAt: 1,
            coverUrl: 1,
          },
        },
      ])

      return product ?? null
    },

    async getProducts() {
      return ProductModel.aggregate<PublicProductListEntity>([
        {
          $match: { visibility: 'published' },
        },
        {
          $lookup: {
            from: ImageAssetModel.collection.name,
            localField: 'coverImageAssetId',
            foreignField: '_id',
            as: 'cover',
          },
        },
        {
          $addFields: {
            coverUrl: {
              $ifNull: [{ $first: '$cover.cloudinary.secureUrl' }, null],
            },
          },
        },
        { $sort: { createdAt: -1 } },
        {
          $project: {
            id: { $toString: '$_id' },
            creatorId: { $toString: '$creatorId' },
            title: 1,
            price: 1,
            slug: 1,
            coverUrl: 1,
            createdAt: 1,
            updatedAt: 1,
          },
        },
      ])
    },
  }
}
