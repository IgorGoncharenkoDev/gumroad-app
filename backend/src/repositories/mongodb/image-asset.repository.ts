import { ImageAssetModel } from '@/db/mongodb/models/image-asset.model'
import { toImageAssetEntity } from '@/lib/mappers/image-asset.mapper'
import type { ImageAssetRepository } from '@/repositories/image-asset.repository'
import type { MongoRepositoryDependencies } from '@/repositories/mongodb/repository.types'

export function createImageAssetRepository({
  session,
}: MongoRepositoryDependencies = {}): ImageAssetRepository {
  return {
    async create(imageAssetInput) {
      const document = await ImageAssetModel.create(imageAssetInput)

      return toImageAssetEntity(document)
    },

    async findById(imageAssetId) {
      const document = await ImageAssetModel.findById(imageAssetId)

      if (!document) {
        return null
      }

      return toImageAssetEntity(document)
    },

    async getDocumentsCount(productId) {
      return ImageAssetModel.countDocuments({
        productId,
      })
    },

    async findProductAssets(productId: string) {
      const documents = await ImageAssetModel.find({ productId }).sort({
        orderIndex: 1,
      })

      return documents.map((doc) => toImageAssetEntity(doc))
    },
  }
}