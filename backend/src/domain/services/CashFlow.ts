import { DomainError } from '@domain/errors/DomainError.ts'
import { CategoryType } from '@domain/values/CategoryType.ts'
import { YearMonth } from '@domain/values/YearMonth.ts'

/**
 * Monta o fluxo de caixa mensal, a mesma conta da planilha:
 * linhas por categoria x colunas por mês, mais Entradas, Saídas, Saldo do mês,
 * Saldo acumulado no ano (zera em janeiro) e Saldo acumulado total.
 *
 * Diferente da planilha, o acumulado total parte do saldo de tudo o que foi lançado antes
 * do período, e o acumulado do ano considera os meses do ano que ficaram antes de "from".
 */
export class CashFlow {
  static readonly MAX_MONTHS = 60

  static calculate(input: CashFlow.Input): CashFlow.Output {
    const { from, to } = input
    if (from.isAfter(to))
      throw new DomainError('O mês inicial deve ser anterior ao final')
    const length = from.monthsUntil(to) + 1
    if (length > CashFlow.MAX_MONTHS)
      throw new DomainError(
        `O período pode ter no máximo ${CashFlow.MAX_MONTHS} meses`,
      )

    // A conta começa em janeiro do ano de "from" para o acumulado do ano sair certo.
    const start = YearMonth.of(from.year, 1)
    const offset = start.monthsUntil(from)
    const totalLength = offset + length

    const typeByCategory = new Map(
      input.categories.map((c) => [c.categoryId, c.type]),
    )
    const cents = new Map<string, number[]>()
    const incomeCents = new Array<number>(totalLength).fill(0)
    const expenseCents = new Array<number>(totalLength).fill(0)

    for (const item of input.monthlyTotals) {
      const index = start.monthsUntil(YearMonth.parse(item.month))
      if (index < 0 || index >= totalLength) continue
      const type = typeByCategory.get(item.categoryId)
      if (!type) continue
      if (type === 'entrada') incomeCents[index] += item.amountCents
      else expenseCents[index] += item.amountCents
      if (index >= offset) {
        const row =
          cents.get(item.categoryId) ?? new Array<number>(length).fill(0)
        row[index - offset] += item.amountCents
        cents.set(item.categoryId, row)
      }
    }

    const months: string[] = []
    const balance: number[] = []
    const yearBalance: number[] = []
    const totalBalance: number[] = []
    let runningYear = 0
    let runningTotal = input.balanceBeforeCents
    for (let i = 0; i < totalLength; i++) {
      const month = start.addMonths(i)
      if (month.month === 1) runningYear = 0
      const monthBalance = incomeCents[i] - expenseCents[i]
      runningYear += monthBalance
      runningTotal += monthBalance
      if (i < offset) continue
      months.push(month.toString())
      balance.push(monthBalance)
      yearBalance.push(runningYear)
      totalBalance.push(runningTotal)
    }

    const toReais = (values: number[]) => values.map((v) => v / 100)
    const sum = (values: number[]) => values.reduce((acc, v) => acc + v, 0)

    const rows = input.categories
      .filter((c) => c.active || cents.has(c.categoryId))
      .sort((a, b) =>
        a.type === b.type
          ? a.sortOrder - b.sortOrder || a.name.localeCompare(b.name)
          : a.type === 'entrada'
            ? -1
            : 1,
      )
      .map((c) => {
        const values =
          cents.get(c.categoryId) ?? new Array<number>(length).fill(0)
        return {
          categoriaId: c.categoryId,
          nome: c.name,
          tipo: c.type,
          cor: c.color,
          valores: toReais(values),
          total: sum(values) / 100,
        }
      })

    const income = incomeCents.slice(offset)
    const expense = expenseCents.slice(offset)
    return {
      meses: months,
      saldoInicial: (totalBalance[0] - balance[0]) / 100,
      linhas: rows,
      entradas: toReais(income),
      saidas: toReais(expense),
      saldoMes: toReais(balance),
      saldoAcumuladoAno: toReais(yearBalance),
      saldoAcumuladoTotal: toReais(totalBalance),
      totalEntradas: sum(income) / 100,
      totalSaidas: sum(expense) / 100,
      saldoPeriodo: (sum(income) - sum(expense)) / 100,
    }
  }
}

export namespace CashFlow {
  export type CategoryInfo = {
    categoryId: string
    name: string
    type: CategoryType
    color: string | null
    sortOrder: number
    active: boolean
  }
  export type MonthlyTotal = {
    categoryId: string
    /** yyyy-MM */
    month: string
    amountCents: number
  }
  export type Input = {
    from: YearMonth
    to: YearMonth
    categories: CategoryInfo[]
    /** Totais por categoria e mês, de janeiro do ano de "from" até "to". */
    monthlyTotals: MonthlyTotal[]
    /** Entradas menos saídas de tudo o que veio antes de janeiro do ano de "from". */
    balanceBeforeCents: number
  }
  export type Row = {
    categoriaId: string
    nome: string
    tipo: CategoryType
    cor: string | null
    valores: number[]
    total: number
  }
  export type Output = {
    meses: string[]
    saldoInicial: number
    linhas: Row[]
    entradas: number[]
    saidas: number[]
    saldoMes: number[]
    saldoAcumuladoAno: number[]
    saldoAcumuladoTotal: number[]
    totalEntradas: number
    totalSaidas: number
    saldoPeriodo: number
  }
}
