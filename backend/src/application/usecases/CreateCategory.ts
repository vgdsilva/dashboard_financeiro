import { ApplicationError } from '@application/errors/ApplicationError.ts'
import { CategoryRepository } from '@application/repositories/CategoryRepository.ts'
import { UseCase } from '@application/usecases/UseCase.ts'
import { Category } from '@domain/entities/Category.ts'

import { CategoryOutput, toCategoryOutput } from './CategoryOutput.ts'

export class CreateCategory implements UseCase<
  CreateCategory.Input,
  CategoryOutput
> {
  constructor(private categoryRepository: CategoryRepository) {}

  async execute(input: CreateCategory.Input): Promise<CategoryOutput> {
    const category = Category.create({
      userId: input.userId,
      name: input.nome,
      type: input.tipo,
      color: input.cor,
      active: input.ativa ?? true,
    })
    if (
      await this.categoryRepository.findByName(
        input.userId,
        category.getType(),
        category.getName(),
      )
    )
      throw new ApplicationError(
        'Já existe uma categoria com esse nome nesse tipo',
      )
    if (input.ordem !== undefined && input.ordem !== null)
      category.changeSortOrder(input.ordem)
    else {
      const siblings = await this.categoryRepository.list(input.userId, {
        type: category.getType(),
      })
      category.changeSortOrder(
        Math.max(-1, ...siblings.map((c) => c.getSortOrder())) + 1,
      )
    }
    await this.categoryRepository.saveAll([category])
    return toCategoryOutput(category)
  }
}

export namespace CreateCategory {
  export type Input = {
    userId: string
    nome: string
    tipo: string
    cor?: string | null
    ordem?: number | null
    ativa?: boolean
  }
}
