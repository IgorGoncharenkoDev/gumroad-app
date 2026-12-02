import type { ClientSession } from 'mongoose'

export type MongoRepositoryDependencies = {
  session?: ClientSession
}