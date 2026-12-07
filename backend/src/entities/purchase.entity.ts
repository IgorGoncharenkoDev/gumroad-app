import type { Currency } from '@/types/currency'

export type PurchaseEntity = {
  id: string

  userId: string
  productId: string

  stripeEventId: string
  stripeSessionId: string
  stripePaymentIntentId?: string

  amountPaid: number
  currency: Currency
  purchasedAt: Date
}

export type LibraryItemEntity = {
  productId: string
  title: string
  price: number
  currency: 'EUR'
  purchasedAt: Date
}