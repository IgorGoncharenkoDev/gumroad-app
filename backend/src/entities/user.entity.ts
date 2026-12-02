export type UserEntity = {
  id: string

  email: string
  name: string

  isCreator: boolean

  passwordHash: string

  createdAt: Date
  updatedAt: Date
}