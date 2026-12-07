import { PurchaseModel } from '../models/purchase.model'

export async function up() {
  const result = await PurchaseModel.updateMany(
    { currency: { $exists: false } },
    { $set: { currency: 'EUR' } },
  )

  console.log('Migration completed:', {
    matched: result.matchedCount,
    modified: result.modifiedCount,
  })
}
