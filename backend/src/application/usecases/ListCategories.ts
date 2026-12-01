import { CategoryRepository } from '@application/repositories/CategoryRepository.ts'
import { UseCase } from '@application/usecases/UseCase.ts'
import { parseCategoryType } from '@domain/values/CategoryType.ts'

import { CategoryOutput, toCategoryOutput } from './CategoryOutput.ts'

export class ListCategories implements UseCase<
  ListCategories.Input,
  CategoryOutput[]
> {
  constructor(private categoryRepository: CategoryRepository) {}

  async execute(input: ListCategories.Input): Promise<CategoryOutput[]> {
    const filter: CategoryRepository.Filter = {}
    if (input.tipo) filter.type = parseCategoryType(input.tipo)
    if (input.ativa !== undefined && input.ativa !== '')
      filter.active = String(input.ativa) === 'true'
    const categories = await this.categoryRepository.list(input.userId, filter)
    return categories.map(toCategoryOutput)
  }
}

export namespace ListCategories {
  export type Input = {
    userId: string
    tipo?: string
    ativa?: string | boolean
  }
}
