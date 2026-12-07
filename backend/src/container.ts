/* * This is a composition root - place where the dependencies are assembled.
 * Its job is to create implementations and wire them together.
 * */

import { createImageAssetRepository } from '@/repositories/mongodb/image-asset.repository'
import { createProductRepository } from '@/repositories/mongodb/product.repository'
import { createPublicProductRepository } from '@/repositories/mongodb/public-product.repository'
import { createPurchaseRepository } from '@/repositories/mongodb/purchase.repository'
import { createUserRepository } from '@/repositories/mongodb/user.repository'
import { createCreatorProductService } from '@/services/creator-product.service'
import { createMongoCreatorProductTransaction } from '@/services/creator-product/mongodb-creator-product-transaction'
import { createLibraryService } from '@/services/library.service'
import { createPurchaseService } from '@/services/purchase.service'
import { createMongoPurchaseTransaction } from '@/services/purchase/mongodb-purchase-transaction'

// MongoDB-specific transaction implementation
const purchaseTransaction = createMongoPurchaseTransaction()

// Service
export const purchaseService = createPurchaseService({
  transaction: purchaseTransaction,
})

export const productRepository = createProductRepository()

// MongoDB-specific transaction implementation
const creatorProductTransaction = createMongoCreatorProductTransaction()

// Service
export const creatorProductService = createCreatorProductService({
  transaction: creatorProductTransaction,
})

export const userRepository = createUserRepository()

export const imageAssetRepository = createImageAssetRepository()

export const publicProductRepository = createPublicProductRepository()

export const purchaseRepository = createPurchaseRepository()

export const libraryService = createLibraryService()