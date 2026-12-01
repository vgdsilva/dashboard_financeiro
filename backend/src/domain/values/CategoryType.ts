import { DomainError } from '@domain/errors/DomainError.ts'

/** Natureza da categoria: dinheiro que entra (renda) ou que sai (despesa). */
export const CategoryTypes = ['entrada', 'saida'] as const
export type CategoryType = (typeof CategoryTypes)[number]

export function parseCategoryType(value: unknown): CategoryType {
  const normalized = String(value ?? '')
    .trim()
    .toLowerCase()
    .normalize('NFD')
    .replace(/[̀-ͯ]/g, '')
  if ((CategoryTypes as readonly string[]).includes(normalized))
    return normalized as CategoryType
  throw new DomainError('Tipo de categoria inválido: use "entrada" ou "saida"')
}
