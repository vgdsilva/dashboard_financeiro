import { ApplicationError } from '@application/errors/ApplicationError.ts'
import { NotFoundError } from '@application/errors/NotFoundError.ts'
import { CategoryRepository } from '@application/repositories/CategoryRepository.ts'
import { TransactionRepository } from '@application/repositories/TransactionRepository.ts'
import { UseCase } from '@application/usecases/UseCase.ts'
import { Transaction } from '@domain/entities/Transaction.ts'
import { Money } from '@domain/values/Money.ts'

import { parseScope } from './TransactionOutput.ts'

/**
 * Altera um lançamento. Numa repetição, o escopo "futuros" ou "todos" aplica valor, categoria e descrição
 * aos outros meses; a data só muda no lançamento informado.
 */
export class UpdateTransaction implements UseCase<
  UpdateTransaction.Input,
  UpdateTransaction.Output
> {
  constructor(
    private categoryRepository: CategoryRepository,
    private transactionRepository: TransactionRepository,
  ) {}

  async execute(
    input: UpdateTransaction.Input,
  ): Promise<UpdateTransaction.Output> {
    const current = await this.transactionRepository.findById(
      input.userId,
      input.id,
    )
    if (!current) throw new NotFoundError('Lançamento não encontrado')

    const amount = Money.fromReais(input.valor)
    if (!input.categoriaId) throw new ApplicationError('Informe a categoria')
    const category = await this.categoryRepository.findById(
      input.userId,
      input.categoriaId,
    )
    if (!category) throw new ApplicationError('Categoria não encontrada')
    if (
      !category.isActive() &&
      category.getCategoryId() !== current.getCategoryId()
    )
      throw new ApplicationError('A categoria está inativa')

    const scope = parseScope(input.escopo)
    const recurrenceId = current.getRecurrenceId()
    let targets: Transaction[] = [current]
    if (recurrenceId && scope !== 'unico') {
      targets = await this.transactionRepository.findByRecurrence(
        input.userId,
        recurrenceId,
        scope === 'futuros' ? current.getDate() : undefined,
      )
    }

    for (const transaction of targets) {
      transaction.changeAmount(amount)
      transaction.changeCategory(category.getCategoryId())
      transaction.changeDescription(input.descricao)
      if (transaction.getTransactionId() === current.getTransactionId())
        transaction.changeDate(input.data)
    }
    await this.transactionRepository.updateAll(targets)
    return { atualizados: targets.length }
  }
}

export namespace UpdateTransaction {
  export type Input = {
    userId: string
    id: string
    data: string
    valor: number | string
    categoriaId: string
    descricao?: string | null
    escopo?: string
  }
  export type Output = { atualizados: number }
}
