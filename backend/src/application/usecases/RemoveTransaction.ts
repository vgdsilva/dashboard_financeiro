import { NotFoundError } from '@application/errors/NotFoundError.ts'
import { TransactionRepository } from '@application/repositories/TransactionRepository.ts'
import { UseCase } from '@application/usecases/UseCase.ts'
import { Transaction } from '@domain/entities/Transaction.ts'

import { parseScope } from './TransactionOutput.ts'

export class RemoveTransaction implements UseCase<
  RemoveTransaction.Input,
  RemoveTransaction.Output
> {
  constructor(private transactionRepository: TransactionRepository) {}

  async execute(
    input: RemoveTransaction.Input,
  ): Promise<RemoveTransaction.Output> {
    const current = await this.transactionRepository.findById(
      input.userId,
      input.id,
    )
    if (!current) throw new NotFoundError('Lançamento não encontrado')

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
    await this.transactionRepository.removeAll(
      input.userId,
      targets.map((t) => t.getTransactionId()),
    )
    return { removidos: targets.length }
  }
}

export namespace RemoveTransaction {
  export type Input = {
    userId: string
    id: string
    escopo?: string
  }
  export type Output = { removidos: number }
}
