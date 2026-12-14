import type { Types } from 'mongoose'

import type { CreatorSaleEntity } from '@/entities/creator-sale.entity'
import type { LibraryItemEntity, PurchaseEntity } from '@/entities/purchase.entity'
import type { CreatePurchaseInputParams } from '@/repositories/repository.types'

export type PurchaseRepository = {
  create(purchase: CreatePurchaseInputParams): Promise<void>
  findByStripeSessionId(stripeSessionId: string): Promise<PurchaseEntity | null>
  findLibraryByUserId(userId: string): Promise<LibraryItemEntity[]>
  getCreatorSales(creatorId: string): Promise<CreatorSaleEntity[]>
  existsByUserIdAndProductId({
    productId,
    userId,
  }: {
    productId: Types.ObjectId,
    userId: Types.ObjectId,
  }): Promise<boolean>
}
