import { TokenManager } from '@application/security/TokenManager.ts'
import { User } from '@domain/entities/User.ts'

export type UserOutput = {
  id: string
  nome: string
  email: string
}

export type AuthOutput = {
  token: string
  expiraEm: string
  usuario: UserOutput
}

export function toUserOutput(user: User): UserOutput {
  return { id: user.getUserId(), nome: user.getName(), email: user.getEmail() }
}

export function toAuthOutput(
  user: User,
  token: TokenManager.Token,
): AuthOutput {
  return {
    token: token.token,
    expiraEm: token.expiresAt.toISOString(),
    usuario: toUserOutput(user),
  }
}
