import { Types } from 'mongoose'

import { ProductModel } from '@/db/mongodb/models/product.model'
import { PurchaseModel } from '@/db/mongodb/models/purchase.model'
import { UserModel } from '@/db/mongodb/models/user.model'
import type { CreatorSaleEntity } from '@/entities/creator-sale.entity'
import type { LibraryItemEntity, PurchaseEntity } from '@/entities/purchase.entity'
import { ConflictError } from '@/errors/conflict.error'
import { toSupportedCurrency } from '@/lib/payment/currencyUtils'
import type { MongoRepositoryDependencies } from '@/repositories/mongodb/repository.types'
import type { PurchaseRepository } from '@/repositories/purchase.repository'

export function createPurchaseRepository({
  session,
}: MongoRepositoryDependencies = {}): PurchaseRepository {
  return {
    async create(purchase: PurchaseEntity) {
      try {
        await PurchaseModel.create(
          [
            {
              userId: purchase.userId,
              productId: purchase.productId,
              stripeEventId: purchase.stripeEventId,
              stripePaymentIntentId: purchase.stripePaymentIntentId,
              stripeSessionId: purchase.stripeSessionId,
              amountPaid: purchase.amountPaid,
              currency: purchase.currency,
            },
          ],
          { session },
        )
      } catch (error) {
        throw new ConflictError('Purchase was not created')
      }
    },

    async findByStripeSessionId(stripeSessionId: string) {
      const document = await PurchaseModel.findOne({ stripeSessionId })
        .session(session ?? null)
        .lean()

      if (!document) {
        return null
      }

      return {
        id: document._id.toString(),
        // the conversion is the responsibility of the DB-specific repository
        userId: document.userId.toString(),
        productId: document.productId.toString(),
        stripeEventId: document.stripeEventId,
        stripeSessionId: document.stripeSessionId,
        stripePaymentIntentId: document.stripePaymentIntentId,
        amountPaid: document.amountPaid,
        currency: toSupportedCurrency(document.currency),
        purchasedAt: document.purchasedAt,
      }
    },

    async getCreatorSales(creatorId) {
      return await PurchaseModel.aggregate<CreatorSaleEntity>([
        {
          $lookup: {
            from: ProductModel.collection.name,
            localField: 'productId',
            foreignField: '_id',
            as: 'product',
          },
        },
        {
          $unwind: '$product',
        },
        {
          $match: {
            'product.creatorId': new Types.ObjectId(creatorId),
          },
        },
        {
          $lookup: {
            from: UserModel.collection.name,
            localField: 'userId',
            foreignField: '_id',
            as: 'buyer',
          },
        },
        {
          $unwind: {
            path: '$buyer',
            preserveNullAndEmptyArrays: true,
          },
        },
        {
          $project: {
            _id: 0,
            productTitle: '$product.title',
            amountPaid: 1,
            currency: 1,
            purchasedAt: 1,
            buyerEmail: '$buyer.email',
            buyerName: '$buyer.name',
          },
        },
        {
          $sort: {
            purchasedAt: -1,
          },
        },
        {
          $limit: 100,
        },
      ])
    },

    async findLibraryByUserId(userId) {
	    return await PurchaseModel.aggregate<LibraryItemEntity>([
        {
          $match: {
            userId: new Types.ObjectId(userId),
          },
        },
        {
          $sort: {
            purchasedAt: -1,
          },
        },
        {
          $lookup: {
            from: ProductModel.collection.name,
            localField: 'productId',
            foreignField: '_id',
            as: 'product',
          },
        },
        {
          $unwind: '$product',
        },
        {
          $project: {
            _id: 0,
            productId: { $toString: '$product._id' },
            title: '$product.title',
            price: '$product.price',
            currency: '$product.currency',
            purchasedAt: 1,
          },
        },
      ])
    },

    async existsByUserIdAndProductId({
      productId,
      userId,
    }) {
      const purchase = await PurchaseModel.exists({
        productId,
        userId,
      })

      return purchase !== null
    }
  }
}
