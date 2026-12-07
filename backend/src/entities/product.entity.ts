/*
* ProductEntity represents what your application knows about a product.
* SafeProductDTO represents what you're willing to expose to an API consumer.
*
* */

import type { ProductVisibility } from '@/db/mongodb/models/product.model'
import type { Currency } from '@/types/currency'

export type ProductEntity = {
  id: string

  creatorId: string

  title: string
  description: string
  price: number
  currency: Currency

  slug: string
  visibility: ProductVisibility

  coverImageAssetId: string | null

  stats: {
    assetCount: number
    soldCount: number
  }

  createdAt: Date
  updatedAt: Date
}

export type PublicProductEntity = ProductEntity & { coverUrl: string | null }

export type PublicProductListEntity = Pick<
  PublicProductEntity,
  'id' | 'creatorId' | 'title' | 'price' | 'slug' | 'coverUrl' | 'createdAt' | 'updatedAt'
>