import mongoose from 'mongoose'

import { productRepository } from '@/container'
import { ForbiddenError } from '@/errors/forbidden.error'
import { NotFoundError } from '@/errors/not-found.error'
import { ValidationError } from '@/errors/validation.error'

type GetOwnProductParams = {
  productId: string
  userId: string
}

export async function getOwnProduct({ productId, userId }: GetOwnProductParams) {
  if (!mongoose.isValidObjectId(productId)) {
    throw new ValidationError('Invalid product id')
  }

  const product = await productRepository.findById(productId)

  if (!product) {
    throw new NotFoundError('Product with the provided id does not exist')
  }

  // checking if the product is created by current user
  if (product.creatorId !== userId) {
    throw new ForbiddenError('Forbidden. You are not owner of this product')
  }
  
  return product
}