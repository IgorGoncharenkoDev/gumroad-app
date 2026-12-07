import type { Request, Response } from 'express'

import type { ApiResponse } from '@/api/types/api.types'
import { libraryService } from '@/container'
import type { LibraryItemEntity } from '@/entities/purchase.entity'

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
