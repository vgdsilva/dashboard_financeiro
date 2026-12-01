import { TransactionQueryDAO } from '@application/dao/TransactionQueryDAO.ts'
import { CategoryRepository } from '@application/repositories/CategoryRepository.ts'
import { UseCase } from '@application/usecases/UseCase.ts'
import { CashFlow } from '@domain/services/CashFlow.ts'
import { YearMonth } from '@domain/values/YearMonth.ts'

/**
 * Fluxo de caixa mensal do período (padrão: o ano corrente), no formato da planilha.
 */
export class GetCashFlow implements UseCase<
  GetCashFlow.Input,
  CashFlow.Output
> {
  constructor(
    private categoryRepository: CategoryRepository,
    private transactionQuery: TransactionQueryDAO,
    private today: () => Date = () => new Date(),
  ) {}

  async execute(input: GetCashFlow.Input): Promise<CashFlow.Output> {
    const year = this.today().getFullYear()
    const from = input.de ? YearMonth.parse(input.de) : YearMonth.of(year, 1)
    const to = input.ate
      ? YearMonth.parse(input.ate)
      : YearMonth.of(from.year, 12)
    const start = YearMonth.of(from.year, 1)

    const [categories, monthlyTotals, balanceBeforeCents] = await Promise.all([
      this.categoryRepository.list(input.userId),
      this.transactionQuery.monthlyTotals(
        input.userId,
        start.firstDay(),
        to.lastDay(),
      ),
      this.transactionQuery.balanceBefore(input.userId, start.firstDay()),
    ])

    return CashFlow.calculate({
      from,
      to,
      categories: categories.map((c) => ({
        categoryId: c.getCategoryId(),
        name: c.getName(),
        type: c.getType(),
        color: c.getColor(),
        sortOrder: c.getSortOrder(),
        active: c.isActive(),
      })),
      monthlyTotals,
      balanceBeforeCents,
    })
  }
}

export namespace GetCashFlow {
  export type Input = {
    userId: string
    de?: string
    ate?: string
  }
}
