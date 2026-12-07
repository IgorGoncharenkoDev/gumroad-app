import type { Currency } from '@/types/currency'

export type CreatorSaleEntity = {
  productTitle: string
  amountPaid: number
  currency: Currency
  purchasedAt: Date
  buyerEmail?: string
  buyerName?: string
}