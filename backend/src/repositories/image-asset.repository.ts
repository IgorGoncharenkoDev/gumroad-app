import type { ImageAssetEntity } from '@/entities/image-asset.entity'
import type { CreateImageAssetInputParams } from '@/repositories/repository.types'

export type ImageAssetRepository = {
  create(imageAssetInput: CreateImageAssetInputParams): Promise<ImageAssetEntity>
  findById(imageAssetId: string): Promise<ImageAssetEntity | null>
  getDocumentsCount(productId: string): Promise<number>
  findProductAssets(productId: string): Promise<ImageAssetEntity[]>
}