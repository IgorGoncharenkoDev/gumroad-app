import { Router } from 'express'

import {
  httpGetLibrary,
  httpGetProductAssetDownload,
  httpGetProductAssets,
} from '@/api/controllers/library.controller'
import { requireAuth } from '@/middlewares/require-auth.middleware'

export const libraryRouter = Router()

libraryRouter.use(requireAuth)

libraryRouter.get('/', httpGetLibrary)
libraryRouter.get('/:productId/assets', httpGetProductAssets)

libraryRouter.get('/assets/:assetId/download', httpGetProductAssetDownload)