import { TransactionQueryDAO } from '@application/dao/TransactionQueryDAO.ts'
import { UseCase } from '@application/usecases/UseCase.ts'
import { parseCategoryType } from '@domain/values/CategoryType.ts'
import { parseIsoDate } from '@domain/values/IsoDate.ts'

import { toTransactionOutput, TransactionOutput } from './TransactionOutput.ts'

export class ListTransactions implements UseCase<
  ListTransactions.Input,
  ListTransactions.Output
> {
  static readonly MAX_PAGE_SIZE = 500

  constructor(private transactionQuery: TransactionQueryDAO) {}

  async execute(
    input: ListTransactions.Input,
  ): Promise<ListTransactions.Output> {
    const page = Math.max(1, Math.trunc(Number(input.pagina)) || 1)
    const pageSize = Math.min(
      ListTransactions.MAX_PAGE_SIZE,
      Math.max(1, Math.trunc(Number(input.tamanhoPagina)) || 50),
    )
    const result = await this.transactionQuery.search({
      userId: input.userId,
      fromDate: input.de ? parseIsoDate(input.de, 'Data inicial') : undefined,
      toDate: input.ate ? parseIsoDate(input.ate, 'Data final') : undefined,
      categoryId: input.categoriaId || undefined,
      type: input.tipo ? parseCategoryType(input.tipo) : undefined,
      search: input.busca?.trim() || undefined,
      page,
      pageSize,
    })
    return {
      itens: result.items.map(toTransactionOutput),
      total: result.total,
      pagina: page,
      tamanhoPagina: pageSize,
      totalEntradas: result.incomeCents / 100,
      totalSaidas: result.expenseCents / 100,
    }
  }
}

export namespace ListTransactions {
  export type Input = {
    userId: string
    de?: string
    ate?: string
    categoriaId?: string
    tipo?: string
    busca?: string
    pagina?: string | number
    tamanhoPagina?: string | number
  }
  export type Output = {
    itens: TransactionOutput[]
    total: number
    pagina: number
    tamanhoPagina: number
    totalEntradas: number
    totalSaidas: number
  }
}
