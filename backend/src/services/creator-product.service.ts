import mongoose from 'mongoose'
import slugify from 'slugify'

import type {
  CreateProductRequestBodyDTO,
  UpdateProductCoverRequestBodyDTO,
  UpdateProductRequestBodyDTO,
} from '@/api/schemas/creator/product.schema'
import type { SafeUserDTO, SelectedAsset } from '@/api/types/dtos.types'
import { imageAssetRepository, productRepository } from '@/container'
import type { ImageAssetEntity } from '@/entities/image-asset.entity'
import { ForbiddenError } from '@/errors/forbidden.error'
import { NotFoundError } from '@/errors/not-found.error'
import { ValidationError } from '@/errors/validation.error'
import {
  deleteFromCloudinary,
  uploadToCloudinary,
} from '@/lib/cloudinary/cloudinary'
import { firecrawlScrape, firecrawlSearch } from '@/lib/firecrawl/firecrawl'
import { getUniqueImages } from '@/lib/firecrawl/get-unique-images'
import { downloadAndInspectImage } from '@/lib/image/download-and-inspect'
import { toSafeImageAssetDTO } from '@/lib/mappers/image-asset.mapper'
import { toSafeProductDTO } from '@/lib/mappers/product.mapper'
import { createUniqueSlug } from '@/lib/product/find-unique-slug'
import { getOwnProduct } from '@/lib/product/get-own-product'
import type { UpdateProductInputParams } from '@/repositories/repository.types'
import type { CreatorProductTransaction } from '@/services/creator-product/creator-product-transaction'

type SearchCreatorProductParams = {
  productId: string
  searchData: {
    limit: number
    query: string
  }
  userId: string
}

export default async function searchCreatorProduct({
  productId,
  searchData,
  userId,
}: SearchCreatorProductParams) {
  const { limit, query } = searchData

  const product = await productRepository.findById(productId)

  if (!product) {
    throw new NotFoundError('Invalid product id')
  }

  const creatorId = product.creatorId.toString()

  // checking if the product is created by current user
  if (creatorId !== userId) {
    throw new ForbiddenError('Forbidden. You are not owner of this product')
  }

  return await firecrawlSearch({
    limit,
    query,
  })
}

type CreateProductParams = {
  productData: CreateProductRequestBodyDTO
  user: SafeUserDTO
}

type CreatorProductServiceDependencies = {
  transaction: CreatorProductTransaction
}

export function createCreatorProductService({
  transaction,
}: CreatorProductServiceDependencies) {
  return {
    async createProduct({ productData, user }: CreateProductParams) {
      const { description, price, title } = productData
      const { id: userId } = user

      const priceInCents = Math.round(price * 100)

      const baseSlug = slugify(title, {
        lower: true,
        strict: true,
        trim: true,
      })

      return transaction.run(async ({ productRepository, userRepository }) => {
        const uniqueSlug = await createUniqueSlug(baseSlug, async (slug) => {
          return productRepository.existsBySlug(slug)
        })

        const product = await productRepository.create({
          creatorId: userId,
          title,
          description,
          price: priceInCents,
          currency: 'EUR',
          slug: uniqueSlug,
        })

        await userRepository.updateCreatorStatus(userId)

        return toSafeProductDTO(product)
      })
    },
  }
}

type UpdateProductParams = {
  data: UpdateProductRequestBodyDTO
  productId: string
  userId: string
}

export async function updateProduct({
  data,
  productId,
  userId,
}: UpdateProductParams) {
  const product = await getOwnProduct({ productId, userId })

  const { description, price, title } = data

  const updates: UpdateProductInputParams = {}

  if (description !== undefined && description !== product.description) {
    updates.description = description
  }

  if (price !== undefined && price !== product.price) {
    // price in cents
    updates.price = Math.round(price * 100)
  }

  if (title !== undefined && title !== product.title) {
    const baseSlug = slugify(title, {
      lower: true,
      strict: true,
      trim: true,
    })

    // unique slug
    updates.slug = await createUniqueSlug(baseSlug, async (slug) => {
      const count = await productRepository.getDocumentsCount(slug)
      return count > 0
    })
    updates.title = title
  }

  if (Object.keys(updates).length === 0) {
    return product
  }

  const updatedProduct = await productRepository.update(product.id, updates)

  if (!updatedProduct) {
    throw new NotFoundError('Product not found')
  }

  return updatedProduct
}

type UpdateProductCoverParams = {
  data: UpdateProductCoverRequestBodyDTO
  productId: string
  userId: string
}

export async function updateProductCover({
  data,
  productId,
  userId,
}: UpdateProductCoverParams) {
  const product = await getOwnProduct({ productId, userId })

  const { imageAssetId } = data

  const imageAsset = await imageAssetRepository.findById(imageAssetId)

  if (!imageAsset) {
    throw new NotFoundError('Asset with the provided id does not exist')
  }

  // checking if the product is eligible for an update
  if (imageAsset.productId !== productId || imageAsset.creatorId !== userId) {
    throw new ForbiddenError('Forbidden')
  }

  const updatedProduct = await productRepository.update(product.id, {
    coverImageAssetId: imageAssetId,
  })

  if (!updatedProduct) {
    throw new NotFoundError('Product not found')
  }

  return updatedProduct
}

type UpdateProductVisibilityParams = {
  productId: string
  userId: string
}

export async function updateProductVisibility({
  productId,
  userId,
}: UpdateProductVisibilityParams) {
  const product = await getOwnProduct({ productId, userId })

  const imageAssetDocumentsCount = await imageAssetRepository.getDocumentsCount(
    product.id,
  )

  if (!imageAssetDocumentsCount) {
    throw new ValidationError(
      'A product must have at least one image to be published',
    )
  }

  const updates: UpdateProductInputParams = {}

  updates.visibility = 'published'
  updates['stats.assetCount'] = imageAssetDocumentsCount

  const updatedProduct = await productRepository.update(product.id, updates)

  if (!updatedProduct) {
    throw new NotFoundError('Product not found')
  }

  return updatedProduct
}

type GetProductAssetsParams = {
  productId: string
  userId: string
}

export async function getProductAssets({
  productId,
  userId,
}: GetProductAssetsParams) {
  const product = await getOwnProduct({ productId, userId })
  const assets = await imageAssetRepository.findProductAssets(product.id)

  return assets.map((asset) => toSafeImageAssetDTO(asset))
}

type ScrapeCreatorProductParams = {
  productId: string
  url: string
  userId: string
}

export async function scrapeCreatorProduct({
  productId,
  userId,
  url,
}: ScrapeCreatorProductParams) {
  const product = await getOwnProduct({ productId, userId })

  const scrape = await firecrawlScrape(url)
  const images = scrape.images ?? []
  const description = scrape.json.description
  const descriptionText = description || ''

  const candidates = getUniqueImages(images, 6).map((i) => ({
    url: i,
    sourcePageUrl: url,
  }))

  await productRepository.update(product.id, {
    description: descriptionText,
  })

  return {
    candidates,
    description: descriptionText,
  }
}

type IngestAssetsParams = {
  productId: string
  selectedCandidates: SelectedAsset[]
  userId: string
}

export async function ingestAssets({
  selectedCandidates,
  productId,
  userId,
}: IngestAssetsParams) {
  const product = await getOwnProduct({ productId, userId })

  let imageAssetDocumentsCount = await imageAssetRepository.getDocumentsCount(
    product.id,
  )

  const folder = `gumroad-app/products/${product.id}`
  const created: ImageAssetEntity[] = []
  const failed: (SelectedAsset & { message: string })[] = []

  for (const asset of selectedCandidates) {
    const { sourcePageUrl, url } = asset

    try {
      const image = await downloadAndInspectImage(url)

      if (!image) {
        throw new ValidationError('Failed to download and inspect the image')
      }

      const uploadedToCloud = await uploadToCloudinary({
        buffer: image.buffer,
        folder,
      })

      try {
        const doc = await imageAssetRepository.create({
          cloudinary: {
            folder,
            publicId: uploadedToCloud.publicId,
            secureUrl: uploadedToCloud.secureUrl,
          },
          creatorId: userId,
          meta: {
            filename: image.fileName,
            contentType: image.contentType,
            sizeBytes: image.sizeBytes,
            width: image.width,
            height: image.height,
          },
          productId: product.id,
          source: {
            sourceUrl: url,
            sourcePageUrl,
          },
          orderIndex: imageAssetDocumentsCount,
        })

        created.push(doc)
        imageAssetDocumentsCount++
      } catch (error) {
        try {
          // Cloudinary cleanup when MongoDB creation fails
          await deleteFromCloudinary(uploadedToCloud.publicId)
        } catch (cleanupError) {
          // in case Cloudinary deletion itself fails

          console.error('Failed to clean up Cloudinary image', {
            publicId: uploadedToCloud.publicId,
            cleanupError,
          })
        }

        throw error
      }
    } catch (error) {
      console.log(error)

      failed.push({
        message:
          error instanceof mongoose.Error.ValidationError
            ? 'Failed to create image asset'
            : 'Failed to ingest a new asset',
        sourcePageUrl,
        url,
      })
    }
  }

  const updates: UpdateProductInputParams = {}

  updates['stats.assetCount'] =
    await imageAssetRepository.getDocumentsCount(productId)

  const updatedProduct = await productRepository.update(product.id, updates)

  if (!updatedProduct) {
    throw new NotFoundError('Product not found')
  }

  return {
    assetsIngested: created.map((asset) => toSafeImageAssetDTO(asset)),
    assetsFailedToIngest: failed,
  }
}
