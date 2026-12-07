import type { Currency } from '@/types/currency'

export function toSupportedCurrency(currency: string): Currency {
  const normalized = currency.toUpperCase()

  if (normalized !== 'EUR') {
    throw new Error(`Unsupported currency: ${currency}`)
  }

  return 'EUR'
}