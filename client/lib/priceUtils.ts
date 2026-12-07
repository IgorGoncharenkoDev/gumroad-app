import { Currency } from '@/types/currency'

export function formatPrice(amount: number, currency: Currency) {
  return new Intl.NumberFormat('en-IE', {
    style: 'currency',
    currency,
  }).format(amount / 100)
}

/* How to consume:

  formatPrice(4999, 'EUR') // €49.99

*/