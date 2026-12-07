import type { RegisterUserRequestBodyDTO } from '@/api/schemas/auth/auth.schema'
import type { ProductVisibility } from '@/db/mongodb/models/product.model'
import type {
  DbUserDocument,
  UserSchemaType,
} from '@/db/mongodb/models/user.model'
import type { Currency } from '@/types/currency'

export type CreateProductInputParams = {
  creatorId: string
  title: string
  description: string
  price: number
  currency: Currency
  slug: string
}

export type UpdateProductInputParams = {
  title?: string
  description?: string
  price?: number
  slug?: string
  visibility?: ProductVisibility
  coverImageAssetId?: string | null
  'stats.assetCount'?: number
  'stats.soldCount'?: number
}

export type UpdateUserInputParams = {
  email?: string
  name?: string
  isCreator?: boolean
}

export type FindProductsOptions = {
  sort?: {
    createdAt?: 1 | -1
  }
}

export type UpdateUserFilter = Partial<UserSchemaType> & {
  _id?: DbUserDocument['_id']
}

export type UpdateUserParams = {
  filter: UpdateUserFilter
  update: UpdateUserInputParams
}

export type CreateUserParams = Omit<RegisterUserRequestBodyDTO, 'password'> & {
  passwordHash: string
}

export type CreateImageAssetInputParams = {
  cloudinary: {
    publicId: string
    secureUrl: string
    folder: string
  }

  creatorId: string

  meta: {
    filename: string
    contentType: string
    sizeBytes: number
    width: number
    height: number
  }

  productId: string

  source: {
    sourceUrl: string
    sourcePageUrl?: string
  }

  orderIndex: number
}

export type CreatePurchaseInputParams = {
  userId: string
  productId: string

  stripeEventId: string
  stripeSessionId: string
  stripePaymentIntentId?: string

  amountPaid: number
  currency: Currency
}