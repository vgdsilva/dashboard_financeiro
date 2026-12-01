import { Transaction } from '@domain/entities/Transaction.ts'

export interface TransactionRepository {
  saveAll(transactions: Transaction[]): Promise<void>
  updateAll(transactions: Transaction[]): Promise<void>
  removeAll(userId: string, transactionIds: string[]): Promise<void>
  findById(
    userId: string,
    transactionId: string,
  ): Promise<Transaction | undefined>
  /** Lançamentos da mesma repetição, opcionalmente só a partir de uma data. */
  findByRecurrence(
    userId: string,
    recurrenceId: string,
    fromDate?: string,
  ): Promise<Transaction[]>
  countByCategory(userId: string, categoryId: string): Promise<number>
}
