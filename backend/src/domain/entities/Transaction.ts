import { DomainError } from '@domain/errors/DomainError.ts'
import { parseIsoDate } from '@domain/values/IsoDate.ts'
import { Money } from '@domain/values/Money.ts'

/**
 * Lançamento financeiro (uma célula da planilha). O valor é sempre positivo: o sinal vem do tipo da categoria.
 */
export class Transaction {
  private date!: string
  private amount!: Money
  private description!: string | null

  private constructor(
    private transactionId: string,
    private userId: string,
    private categoryId: string,
    date: string,
    amount: Money,
    description: string | null | undefined,
    private recurrenceId: string | null,
    private recurrenceIndex: number | null,
  ) {
    this.changeDate(date)
    this.amount = amount
    this.changeDescription(description)
  }

  static create(params: Transaction.CreateParams): Transaction {
    return new Transaction(
      crypto.randomUUID(),
      params.userId,
      params.categoryId,
      params.date,
      params.amount,
      params.description,
      params.recurrenceId ?? null,
      params.recurrenceIndex ?? null,
    )
  }

  static restore(params: Transaction.RestoreParams): Transaction {
    return new Transaction(
      params.transactionId,
      params.userId,
      params.categoryId,
      params.date,
      Money.fromCents(params.amountCents),
      params.description,
      params.recurrenceId,
      params.recurrenceIndex,
    )
  }

  changeDate(date: unknown) {
    this.date = parseIsoDate(date)
  }

  changeAmount(amount: Money) {
    this.amount = amount
  }

  changeCategory(categoryId: string) {
    this.categoryId = categoryId
  }

  changeDescription(description: unknown) {
    if (description === null || description === undefined) {
      this.description = null
      return
    }
    const value = String(description).trim()
    if (value.length > 200)
      throw new DomainError('A descrição pode ter até 200 caracteres')
    this.description = value || null
  }

  getTransactionId() {
    return this.transactionId
  }

  getUserId() {
    return this.userId
  }

  getCategoryId() {
    return this.categoryId
  }

  getDate() {
    return this.date
  }

  getAmount() {
    return this.amount
  }

  getDescription() {
    return this.description
  }

  getRecurrenceId() {
    return this.recurrenceId
  }

  getRecurrenceIndex() {
    return this.recurrenceIndex
  }
}

export namespace Transaction {
  export type CreateParams = {
    userId: string
    categoryId: string
    date: string
    amount: Money
    description?: string | null
    recurrenceId?: string | null
    recurrenceIndex?: number | null
  }
  export type RestoreParams = {
    transactionId: string
    userId: string
    categoryId: string
    date: string
    amountCents: number
    description: string | null
    recurrenceId: string | null
    recurrenceIndex: number | null
  }
}
