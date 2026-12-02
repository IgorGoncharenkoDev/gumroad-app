import type {
  LoginUserRequestBodyDTO,
  RegisterUserRequestBodyDTO,
} from '@/api/schemas/auth/auth.schema'
import { userRepository } from '@/container'
import { ConflictError } from '@/errors/conflict.error'
import { UnauthorizedError } from '@/errors/unauthorized.error'
import { comparePasswords, createHashedPassword } from '@/lib/auth/hash'

type RegisterUserParams = RegisterUserRequestBodyDTO

export async function registerUser({
  email,
  name,
  password,
}: RegisterUserParams) {
  const user = await userRepository.findByEmail(email)

  if (user) {
    throw new ConflictError('Email already exists')
  }

	return await userRepository.create({
    email,
    name,
    passwordHash: await createHashedPassword(password),
  })
}

type LoginUserParams = LoginUserRequestBodyDTO

export async function loginUser({ email, password }: LoginUserParams) {
  const user = await userRepository.findByEmail(email)

  if (!user) {
    throw new UnauthorizedError('Incorrect email or password')
  }

  const passwordsMatch = await comparePasswords({
    hashedPassword: user.passwordHash,
    rawPassword: password,
  })

  if (!passwordsMatch) {
    throw new UnauthorizedError('Incorrect email or password')
  }

  return user
}
