import { isValidObjectId, Types } from 'mongoose'

import { imageAssetRepository, purchaseRepository } from '@/container'
import { ForbiddenError } from '@/errors/forbidden.error'
import { NotFoundError } from '@/errors/not-found.error'
import { ValidationError } from '@/errors/validation.error'
import { toSafeImageAssetDTO } from '@/lib/mappers/image-asset.mapper'

export function createLibraryService() {
  return {
    async getLibrary(userId: string) {
      return await purchaseRepository.findLibraryByUserId(userId)
    },

    async getProductAssets({
      productId,
      userId,
    }: {
      productId: string
      userId: string
    }) {
      if (!isValidObjectId(productId)) {
        throw new ValidationError('Product id is invalid')
      }

      const productObjectId = new Types.ObjectId(productId)
      const userObjectId = new Types.ObjectId(userId)

      // purchase verification
      const hasPurchased = await purchaseRepository.existsByUserIdAndProductId({
        productId: productObjectId,
        userId: userObjectId,
      })

      if (!hasPurchased) {
        throw new ForbiddenError('Product not purchased')
      }

      const assets = await imageAssetRepository.findProductAssets(productId)

      return assets.map((asset) => toSafeImageAssetDTO(asset))
    },

    async downloadProductAsset({
      assetId,
      userId,
    }: {
      assetId: string
      userId: string
    }) {
      // validate assetId extracted from request params
      if (!isValidObjectId(assetId)) {
        throw new ValidationError('Asset id is invalid')
      }

      // check if asset was purchased
      const asset = await imageAssetRepository.findById(assetId)

      if (!asset) {
        throw new NotFoundError('Asset not found')
      }

      const productObjectId = new Types.ObjectId(asset.productId)
      const userObjectId = new Types.ObjectId(userId)

      const hasPurchased = await purchaseRepository.existsByUserIdAndProductId({
        productId: productObjectId,
        userId: userObjectId,
      })

      if (!hasPurchased) {
        throw new ForbiddenError('Asset not purchased')
      }

      return asset
    },
  }
}
