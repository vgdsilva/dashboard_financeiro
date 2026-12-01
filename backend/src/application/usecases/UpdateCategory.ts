import { ApplicationError } from '@application/errors/ApplicationError.ts'
import { NotFoundError } from '@application/errors/NotFoundError.ts'
import { CategoryRepository } from '@application/repositories/CategoryRepository.ts'
import { TransactionRepository } from '@application/repositories/TransactionRepository.ts'
import { UseCase } from '@application/usecases/UseCase.ts'
import { parseCategoryType } from '@domain/values/CategoryType.ts'

import { CategoryOutput, toCategoryOutput } from './CategoryOutput.ts'

export class UpdateCategory implements UseCase<
  UpdateCategory.Input,
  CategoryOutput
> {
  constructor(
    private categoryRepository: CategoryRepository,
    private transactionRepository: TransactionRepository,
  ) {}

  async execute(input: UpdateCategory.Input): Promise<CategoryOutput> {
    const category = await this.categoryRepository.findById(
      input.userId,
      input.id,
    )
    if (!category) throw new NotFoundError('Categoria não encontrada')

    if (input.tipo !== undefined) {
      const type = parseCategoryType(input.tipo)
      if (type !== category.getType()) {
        if (
          (await this.transactionRepository.countByCategory(
            input.userId,
            input.id,
          )) > 0
        )
          throw new ApplicationError(
            'Não é possível mudar o tipo de uma categoria que já tem lançamentos',
          )
        category.changeType(type)
      }
    }
    if (input.nome !== undefined) category.rename(input.nome)
    if (input.cor !== undefined) category.changeColor(input.cor)
    if (input.ordem !== undefined && input.ordem !== null)
      category.changeSortOrder(input.ordem)
    if (input.ativa === true) category.activate()
    if (input.ativa === false) category.deactivate()

    const sameName = await this.categoryRepository.findByName(
      input.userId,
      category.getType(),
      category.getName(),
    )
    if (sameName && sameName.getCategoryId() !== category.getCategoryId())
      throw new ApplicationError(
        'Já existe uma categoria com esse nome nesse tipo',
      )

    await this.categoryRepository.update(category)
    return toCategoryOutput(category)
  }
}

export namespace UpdateCategory {
  export type Input = {
    userId: string
    id: string
    nome?: string
    tipo?: string
    cor?: string | null
    ordem?: number | null
    ativa?: boolean
  }
}
