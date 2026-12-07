import mongoose from 'mongoose'

import { env } from '@/config/env'
import { chalkLogger } from '@/lib/chalkLogger'

export async function connectToMongoDB() {
  try {
    await mongoose.connect(env.MONGO_URI, {
      serverSelectionTimeoutMS: 10000,
    })

    chalkLogger.success('Connected to MongoDB')
  } catch (error) {
    chalkLogger.error(`Failed to connect to MongoDB: ${error}`)

    process.exit(1)
  }
}

export async function disconnectFromMongoDB() {
  try {
    await mongoose.disconnect()

    chalkLogger.success('Disconnected from MongoDB')
  } catch (error) {
    chalkLogger.error(`Failed to disconnect from MongoDB: ${error}`)

    throw error
  }
}