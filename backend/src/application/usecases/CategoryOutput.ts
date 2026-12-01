import { Category } from '@domain/entities/Category.ts'
import { CategoryType } from '@domain/values/CategoryType.ts'

export type CategoryOutput = {
  id: string
  nome: string
  tipo: CategoryType
  cor: string | null
  ordem: number
  ativa: boolean
}

export function toCategoryOutput(category: Category): CategoryOutput {
  return {
    id: category.getCategoryId(),
    nome: category.getName(),
    tipo: category.getType(),
    cor: category.getColor(),
    ordem: category.getSortOrder(),
    ativa: category.isActive(),
  }
}
