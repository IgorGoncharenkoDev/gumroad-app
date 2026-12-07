import { Router } from 'express'

import { httpGetCreatorSales } from '@/api/controllers/creator/sales.controller'

export const salesRouter = Router()

salesRouter.get('/', httpGetCreatorSales)