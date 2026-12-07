import type { Request, Response } from 'express'

import type { ApiResponse } from '@/api/types/api.types'
import type { CreatorSaleDTO } from '@/api/types/dtos.types'
import { purchaseRepository } from '@/container'
import { ForbiddenError } from '@/errors/forbidden.error'

type GetCreatorSalesResponse = ApiResponse<CreatorSaleDTO[]>

export async function httpGetCreatorSales(
  req: Request,
  res: Response<GetCreatorSalesResponse>,
) {
  if (!req.user.isCreator) {
    throw new ForbiddenError('Forbidden. You are not authorized. Creator only.')
  }

  const sales = await purchaseRepository.getCreatorSales(req.user.id)

  return res.status(200).json({
    status: 'success',
    data: sales,
  })
}