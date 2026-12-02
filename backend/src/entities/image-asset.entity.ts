export type ImageAssetEntity = {
  id: string

  productId: string
  creatorId: string

  source: {
    sourceUrl: string
    sourcePageUrl?: string
  }

  cloudinary: {
    publicId: string
    secureUrl: string
    folder: string
  }

  meta: {
    filename: string
    contentType: string
    sizeBytes: number
    width: number
    height: number
  }

  orderIndex: number

  createdAt: Date
  updatedAt: Date
}