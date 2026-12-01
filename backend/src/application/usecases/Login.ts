import { UnauthorizedError } from '@application/errors/UnauthorizedError.ts'
import { UserRepository } from '@application/repositories/UserRepository.ts'
import { PasswordHasher } from '@application/security/PasswordHasher.ts'
import { TokenManager } from '@application/security/TokenManager.ts'
import { UseCase } from '@application/usecases/UseCase.ts'

import { AuthOutput, toAuthOutput } from './AuthOutput.ts'

export class Login implements UseCase<Login.Input, AuthOutput> {
  constructor(
    private userRepository: UserRepository,
    private passwordHasher: PasswordHasher,
    private tokenManager: TokenManager,
  ) {}

  async execute(input: Login.Input): Promise<AuthOutput> {
    const email = String(input.email ?? '')
      .trim()
      .toLowerCase()
    const password = String(input.senha ?? '')
    const invalid = new UnauthorizedError('E-mail ou senha inválidos')
    if (!email || !password) throw invalid
    const user = await this.userRepository.findByEmail(email)
    if (!user) throw invalid
    if (!(await this.passwordHasher.verify(password, user.getPasswordHash())))
      throw invalid
    const token = await this.tokenManager.generate({
      userId: user.getUserId(),
      email: user.getEmail(),
      name: user.getName(),
    })
    return toAuthOutput(user, token)
  }
}

export namespace Login {
  export type Input = {
    email: string
    senha: string
  }
}
