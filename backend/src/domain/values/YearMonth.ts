import { DomainError } from '@domain/errors/DomainError.ts'

/** Mês de competência no formato yyyy-MM (as colunas da planilha). */
export class YearMonth {
  private constructor(
    readonly year: number,
    readonly month: number,
  ) {}

  static of(year: number, month: number): YearMonth {
    if (
      !Number.isInteger(year) ||
      year < 1900 ||
      year > 9999 ||
      !Number.isInteger(month) ||
      month < 1 ||
      month > 12
    )
      throw new DomainError('Mês inválido')
    return new YearMonth(year, month)
  }

  static parse(value: unknown): YearMonth {
    const match = /^(\d{4})-(\d{2})$/.exec(String(value ?? '').trim())
    if (!match) throw new DomainError('Mês inválido: use o formato AAAA-MM')
    return YearMonth.of(Number(match[1]), Number(match[2]))
  }

  static fromDate(date: string): YearMonth {
    return YearMonth.parse(date.slice(0, 7))
  }

  addMonths(count: number): YearMonth {
    const index = this.year * 12 + (this.month - 1) + count
    return YearMonth.of(Math.floor(index / 12), (index % 12) + 1)
  }

  /** Quantidade de meses de this até other (0 quando iguais). */
  monthsUntil(other: YearMonth): number {
    return other.year * 12 + other.month - (this.year * 12 + this.month)
  }

  isAfter(other: YearMonth) {
    return this.monthsUntil(other) < 0
  }

  firstDay(): string {
    return `${this.toString()}-01`
  }

  lastDay(): string {
    const days = new Date(Date.UTC(this.year, this.month, 0)).getUTCDate()
    return `${this.toString()}-${String(days).padStart(2, '0')}`
  }

  toString() {
    return `${this.year}-${String(this.month).padStart(2, '0')}`
  }
}
