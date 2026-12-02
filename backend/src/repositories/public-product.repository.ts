import type {
  PublicProductEntity,
  PublicProductListEntity,
} from '@/entities/product.entity'

export type PublicProductRepository = {
  getProduct(productId: string): Promise<PublicProductEntity | null>
  getProducts(): Promise<PublicProductListEntity[]>
}