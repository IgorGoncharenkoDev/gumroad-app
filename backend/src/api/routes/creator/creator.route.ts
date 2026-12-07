import { Router } from 'express'

import { productRouter } from '@/api/routes/creator/product.route'
import { salesRouter } from '@/api/routes/creator/sales.route'
import { requireAuth } from '@/middlewares/require-auth.middleware'

export const creatorRouter = Router()

creatorRouter.use(requireAuth)

creatorRouter.use('/products', productRouter)

creatorRouter.use('/sales', salesRouter)