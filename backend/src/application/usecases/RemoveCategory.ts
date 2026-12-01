import { ConflictError } from '@application/errors/ConflictError.ts'
import { NotFoundError } from '@application/errors/NotFoundError.ts'
import { CategoryRepository } from '@application/repositories/CategoryRepository.ts'
import { TransactionRepository } from '@application/repositories/TransactionRepository.ts'
import { UseCase } from '@application/usecases/UseCase.ts'

export class RemoveCategory implements UseCase<RemoveCategory.Input, void> {
  constructor(
    private categoryRepository: CategoryRepository,
    private transactionRepository: TransactionRepository,
  ) {}

  async execute(input: RemoveCategory.Input): Promise<void> {
    const category = await this.categoryRepository.findById(
      input.userId,
      input.id,
    )
    if (!category) throw new NotFoundError('Categoria não encontrada')
    if (
      (await this.transactionRepository.countByCategory(
        input.userId,
        input.id,
      )) > 0
    )
      throw new ConflictError(
        'A categoria tem lançamentos. Desative-a ou mova os lançamentos antes de apagar',
      )
    await this.categoryRepository.remove(input.userId, input.id)
  }
}

export namespace RemoveCategory {
  export type Input = {
    userId: string
    id: string
  }
}
