import { ApplicationError } from '@application/errors/ApplicationError.ts'
import { CategoryRepository } from '@application/repositories/CategoryRepository.ts'
import { TransactionRepository } from '@application/repositories/TransactionRepository.ts'
import { UseCase } from '@application/usecases/UseCase.ts'
import { Transaction } from '@domain/entities/Transaction.ts'
import { Recurrence } from '@domain/services/Recurrence.ts'
import { parseIsoDate } from '@domain/values/IsoDate.ts'
import { Money } from '@domain/values/Money.ts'

import { TransactionOutput } from './TransactionOutput.ts'

/**
 * Cria um lançamento ou, com repetirMeses > 1, uma série mensal (salário, parcela do carro...).
 */
export class CreateTransaction implements UseCase<
  CreateTransaction.Input,
  TransactionOutput[]
> {
  constructor(
    private categoryRepository: CategoryRepository,
    private transactionRepository: TransactionRepository,
  ) {}

  async execute(input: CreateTransaction.Input): Promise<TransactionOutput[]> {
    const date = parseIsoDate(input.data)
    const amount = Money.fromReais(input.valor)
    const months = Recurrence.validateMonths(input.repetirMeses)
    if (!input.categoriaId) throw new ApplicationError('Informe a categoria')
    const category = await this.categoryRepository.findById(
      input.userId,
      input.categoriaId,
    )
    if (!category) throw new ApplicationError('Categoria não encontrada')
    if (!category.isActive())
      throw new ApplicationError('A categoria está inativa')

    const recurrenceId = months > 1 ? crypto.randomUUID() : null
    const transactions = Recurrence.monthlyDates(date, months).map(
      (day, index) =>
        Transaction.create({
          userId: input.userId,
          categoryId: category.getCategoryId(),
          date: day,
          amount,
          description: input.descricao,
          recurrenceId,
          recurrenceIndex: recurrenceId ? index + 1 : null,
        }),
    )
    await this.transactionRepository.saveAll(transactions)

    return transactions.map((t) => ({
      id: t.getTransactionId(),
      data: t.getDate(),
      valor: t.getAmount().toReais(),
      descricao: t.getDescription(),
      categoriaId: category.getCategoryId(),
      categoriaNome: category.getName(),
      tipo: category.getType(),
      categoriaCor: category.getColor(),
      recorrenciaId: t.getRecurrenceId(),
      recorrenciaIndice: t.getRecurrenceIndex(),
      recorrenciaTotal: recurrenceId ? months : null,
    }))
  }
}

export namespace CreateTransaction {
  export type Input = {
    userId: string
    data: string
    valor: number | string
    categoriaId: string
    descricao?: string | null
    repetirMeses?: number
  }
}
