import { defaultCategoriesFor } from '@application/defaults/DefaultCategories.ts'
import { ConflictError } from '@application/errors/ConflictError.ts'
import { CategoryRepository } from '@application/repositories/CategoryRepository.ts'
import { UserRepository } from '@application/repositories/UserRepository.ts'
import { PasswordHasher } from '@application/security/PasswordHasher.ts'
import { TokenManager } from '@application/security/TokenManager.ts'
import { UseCase } from '@application/usecases/UseCase.ts'
import { User } from '@domain/entities/User.ts'
import { Email } from '@domain/values/Email.ts'

import { AuthOutput, toAuthOutput } from './AuthOutput.ts'

/** Cria a conta, já com as categorias padrão da planilha, e devolve o token de acesso. */
export class RegisterUser implements UseCase<RegisterUser.Input, AuthOutput> {
  constructor(
    private userRepository: UserRepository,
    private categoryRepository: CategoryRepository,
    private passwordHasher: PasswordHasher,
    private tokenManager: TokenManager,
  ) {}

  async execute(input: RegisterUser.Input): Promise<AuthOutput> {
    const password = User.validatePassword(input.senha)
    const email = new Email(input.email).getValue()
    const user = User.create({
      name: input.nome,
      email,
      passwordHash: await this.passwordHasher.hash(password),
    })
    if (await this.userRepository.findByEmail(email))
      throw new ConflictError('Este e-mail já está cadastrado')
    await this.userRepository.save(user)
    await this.categoryRepository.saveAll(
      defaultCategoriesFor(user.getUserId()),
    )
    const token = await this.tokenManager.generate({
      userId: user.getUserId(),
      email: user.getEmail(),
      name: user.getName(),
    })
    return toAuthOutput(user, token)
  }
}

export namespace RegisterUser {
  export type Input = {
    nome: string
    email: string
    senha: string
  }
}
