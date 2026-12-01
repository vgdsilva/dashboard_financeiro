import { TransactionQueryDAO } from '@application/dao/TransactionQueryDAO.ts'
import { CategoryType } from '@domain/values/CategoryType.ts'

export type TransactionOutput = {
  id: string
  data: string
  valor: number
  descricao: string | null
  categoriaId: string
  categoriaNome: string
  tipo: CategoryType
  categoriaCor: string | null
  recorrenciaId: string | null
  recorrenciaIndice: number | null
  recorrenciaTotal: number | null
}

export function toTransactionOutput(
  item: TransactionQueryDAO.Item,
): TransactionOutput {
  return {
    id: item.id,
    data: item.date,
    valor: item.amountCents / 100,
    descricao: item.description,
    categoriaId: item.categoryId,
    categoriaNome: item.categoryName,
    tipo: item.categoryType,
    categoriaCor: item.categoryColor,
    recorrenciaId: item.recurrenceId,
    recorrenciaIndice: item.recurrenceIndex,
    recorrenciaTotal: item.recurrenceCount,
  }
}

/** Quais lançamentos de uma repetição uma alteração ou exclusão atinge. */
export const RecurrenceScopes = ['unico', 'futuros', 'todos'] as const
export type RecurrenceScope = (typeof RecurrenceScopes)[number]

export function parseScope(value: unknown): RecurrenceScope {
  if (value === undefined || value === null || value === '') return 'unico'
  if ((RecurrenceScopes as readonly string[]).includes(String(value)))
    return value as RecurrenceScope
  return 'unico'
}
