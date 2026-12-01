import { Category } from '@domain/entities/Category.ts'
import { CategoryType } from '@domain/values/CategoryType.ts'

export interface CategoryRepository {
  saveAll(categories: Category[]): Promise<void>
  update(category: Category): Promise<void>
  remove(userId: string, categoryId: string): Promise<void>
  findById(userId: string, categoryId: string): Promise<Category | undefined>
  findByName(
    userId: string,
    type: CategoryType,
    name: string,
  ): Promise<Category | undefined>
  list(userId: string, filter?: CategoryRepository.Filter): Promise<Category[]>
}

export namespace CategoryRepository {
  export type Filter = {
    type?: CategoryType
    active?: boolean
  }
}
