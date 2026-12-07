import { purchaseRepository } from '@/container'

export function createLibraryService() {
  return {
    async getLibrary (userId: string) {
      return await purchaseRepository.findLibraryByUserId(userId)
    }
  }
}