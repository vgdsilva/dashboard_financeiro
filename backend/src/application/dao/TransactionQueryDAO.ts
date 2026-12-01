import { CategoryType } from '@domain/values/CategoryType.ts'

/**
 * Consultas de leitura (listagem e somatórios) que não precisam reconstruir entidades.
 */
export interface TransactionQueryDAO {
  search(filter: TransactionQueryDAO.Filter): Promise<TransactionQueryDAO.Page>
  monthlyTotals(
    userId: string,
    fromDate: string,
    toDate: string,
  ): Promise<TransactionQueryDAO.MonthlyTotal[]>
  /** Entradas menos saídas, em centavos, de tudo o que veio antes de beforeDate. */
  balanceBefore(userId: string, beforeDate: string): Promise<number>
}

export namespace TransactionQueryDAO {
  export type Filter = {
    userId: string
    fromDate?: string
    toDate?: string
    categoryId?: string
    type?: CategoryType
    search?: string
    page: number
    pageSize: number
  }
  export type Item = {
    id: string
    date: string
    amountCents: number
    description: string | null
    categoryId: string
    categoryName: string
    categoryType: CategoryType
    categoryColor: string | null
    recurrenceId: string | null
    recurrenceIndex: number | null
    recurrenceCount: number | null
  }
  export type Page = {
    items: Item[]
    total: number
    incomeCents: number
    expenseCents: number
  }
  export type MonthlyTotal = {
    categoryId: string
    month: string
    amountCents: number
  }
}
