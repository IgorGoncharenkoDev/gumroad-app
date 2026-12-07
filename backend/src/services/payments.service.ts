import { productRepository } from '@/container'
import { ConflictError } from '@/errors/conflict.error'
import { logger } from '@/lib/logger'
import { hasUserProductAccess } from '@/repositories/mongodb/product-access.repository'
import { createCheckoutSession } from '@/services/stripe.service'

type HandleCheckoutParams = {
  productId: string
  userId: string
}

export async function handleCheckout({
  productId,
  userId,
}: HandleCheckoutParams) {
  const product = await productRepository.findById(productId)

  if (!product || product.visibility !== 'published') {
    throw new ConflictError('Product not found')
  }

  const hasAccessToProduct = await hasUserProductAccess({
    productId,
    userId,
  })

  if (hasAccessToProduct) {
    logger.info('Checkout rejected: product already purchased', {
      userId,
      productId,
    })

    throw new ConflictError('You have already purchased this product')
  }

  return await createCheckoutSession({
    product: {
      id: productId,
      title: product.title,
      price: product.price,
      currency: product.currency,
    },
    userId,
  })
}
