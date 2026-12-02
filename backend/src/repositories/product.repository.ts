import type { ProductEntity } from '@/entities/product.entity'
import type {
  CreateProductInputParams,
  FindProductsOptions,
  UpdateProductInputParams,
} from '@/repositories/repository.types'

export type ProductRepository = {
  create(product: CreateProductInputParams): Promise<ProductEntity>

  findById(productId: string): Promise<ProductEntity | null>

  findByCreatorId(
    creatorId: string,
    options?: FindProductsOptions,
  ): Promise<ProductEntity[]>

  incrementSoldCount(productId: string): Promise<void>

  update(
    productId: string,
    updates: UpdateProductInputParams,
  ): Promise<ProductEntity | null>

  existsBySlug(slug: string): Promise<boolean>

  getDocumentsCount(productId: string): Promise<number>
}

