import { Router } from 'express'

import { httpGetLibrary } from '@/api/controllers/library.controller'
import { requireAuth } from '@/middlewares/require-auth.middleware'

export const libraryRouter = Router()

libraryRouter.use(requireAuth)

libraryRouter.get('', httpGetLibrary)