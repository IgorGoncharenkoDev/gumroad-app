import { connectToMongoDB, disconnectFromMongoDB } from '@/config/db'
import { up } from '@/db/mongodb/migrations/001-add-currency-to-purchases'

async function main() {
  try {
    await connectToMongoDB()
    // await up()
  } finally {
    await disconnectFromMongoDB()
  }
}

main().catch(console.error)
