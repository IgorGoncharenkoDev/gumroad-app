import { ProductModel } from '@/db/mongodb/models/product.model'
import { toProductEntity } from '@/lib/mappers/product.mapper'
import type { MongoRepositoryDependencies } from '@/repositories/mongodb/repository.types'
import type { ProductRepository } from '@/repositories/product.repository'
import type { CreateProductInputParams } from '@/repositories/repository.types'

export function createProductRepository({
  session,
}: MongoRepositoryDependencies = {}): ProductRepository {
  return {
    async create(product: CreateProductInputParams) {
      try {
        const [createdProduct] = await ProductModel.create(
          [
            {
              creatorId: product.creatorId,
              title: product.title,
              description: product.description,
              price: product.price,
              currency: product.currency,
              slug: product.slug,
            },
          ],
          {
            session,
          },
        )

        return toProductEntity(createdProduct)
      } catch (error) {
        throw new Error('Product was not created')
      }
    },

    async findById(productId) {
      const query = ProductModel.findById(productId)

      if (session) {
        void query.session(session)
      }

      const dbProduct = await query

      return dbProduct ? toProductEntity(dbProduct) : null
    },

    async incrementSoldCount(productId) {
      await ProductModel.updateOne(
        { _id: productId },
        {
          $inc: {
            'stats.soldCount': 1,
          },
        },
        { session },
      )
    },

    async update(productId, updates) {
      const document = await ProductModel.findByIdAndUpdate(
        productId,
        { $set: updates },
        { new: true, runValidators: true, session },
      )

      if (!document) {
        return null
      }

      return toProductEntity(document)
    },

    async existsBySlug(slug) {
      const query = ProductModel.exists({ slug })

      if (session) {
        void query.session(session)
      }

      return Boolean(await query)
    },

    async findByCreatorId(creatorId, options = {}) {
      const query = ProductModel.find({ creatorId }).session(session ?? null)

      if (options.sort) {
        void query.sort(options.sort)
      }

      return (await query).map(toProductEntity)
    },

    async getDocumentsCount(slug) {
      return ProductModel.countDocuments({ slug })
    },
  }
}
