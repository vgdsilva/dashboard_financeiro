import { UnauthorizedError } from '@application/errors/UnauthorizedError.ts'
import { UserRepository } from '@application/repositories/UserRepository.ts'
import { UseCase } from '@application/usecases/UseCase.ts'

import { toUserOutput, UserOutput } from './AuthOutput.ts'

export class GetCurrentUser implements UseCase<
  GetCurrentUser.Input,
  UserOutput
> {
  constructor(private userRepository: UserRepository) {}

  async execute(input: GetCurrentUser.Input): Promise<UserOutput> {
    const user = await this.userRepository.findById(input.userId)
    if (!user) throw new UnauthorizedError('Usuário não encontrado')
    return toUserOutput(user)
  }
}

export namespace GetCurrentUser {
  export type Input = { userId: string }
}
