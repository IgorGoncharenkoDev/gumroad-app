import type { Request, Response } from 'express'

import type { ApiResponse, RequestWithParams } from '@/api/types/api.types'
import type { SafeImageAssetDTO } from '@/api/types/dtos.types'
import { libraryService } from '@/container'
import type { LibraryItemEntity } from '@/entities/purchase.entity'
import { assertTrustedCloudinaryUrl } from '@/lib/cloudinary/cloudinary'
import { toAttachmentUrl } from '@/lib/cloudinary/download'

type GetLibraryResponse = ApiResponse<LibraryItemEntity[]>

export async function httpGetLibrary(
  req: Request,
  res: Response<GetLibraryResponse>,
) {
  const libraryItems = await libraryService.getLibrary(req.user.id)

  return res.json({
    status: 'success',
    message: 'Library retrieved successfully',
    data: libraryItems,
  })
}

type GetProductAssets = ApiResponse<SafeImageAssetDTO[]>

export async function httpGetProductAssets(
  req: RequestWithParams<{ productId: string }>,
  res: Response<GetProductAssets>,
) {
  const assets = await libraryService.getProductAssets({
    productId: req.params.productId,
    userId: req.user.id,
  })

  return res.json({
    status: 'success',
    message: 'GetProductAssets is healthy',
    data: assets,
  })
}

export async function httpGetProductAssetDownload(
  req: Request<{ assetId: string }>,
  res: Response,
) {
  const asset = await libraryService.downloadProductAsset({
    assetId: req.params.assetId,
    userId: req.user.id,
  })

  assertTrustedCloudinaryUrl(asset.cloudinary.secureUrl)

  const attachmentUrl = toAttachmentUrl(asset.cloudinary.secureUrl)

  return res.redirect(302, attachmentUrl)
}