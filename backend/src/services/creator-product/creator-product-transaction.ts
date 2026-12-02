import type { CreatorProductRepositories } from './creator-product-repositories'

export type CreatorProductTransaction = {
  run<T>(
    callback: (repositories: CreatorProductRepositories) => Promise<T>,
  ): Promise<T>
}
