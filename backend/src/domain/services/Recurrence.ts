import { DomainError } from '@domain/errors/DomainError.ts'
import { parseIsoDate } from '@domain/values/IsoDate.ts'

export class Recurrence {
  static readonly MAX_MONTHS = 120

  static validateMonths(months: unknown): number {
    const value =
      months === undefined || months === null || months === ''
        ? 1
        : Number(months)
    if (!Number.isInteger(value) || value < 1 || value > Recurrence.MAX_MONTHS)
      throw new DomainError(`Repetir de 1 a ${Recurrence.MAX_MONTHS} meses`)
    return value
  }

  /**
   * Datas mensais a partir de start, mantendo o dia original quando o mês permite
   * (31/01 → 28/02 → 31/03).
   */
  static monthlyDates(start: string, count: number): string[] {
    const [year, month, day] = parseIsoDate(start).split('-').map(Number)
    const dates: string[] = []
    for (let i = 0; i < count; i++) {
      const index = year * 12 + (month - 1) + i
      const y = Math.floor(index / 12)
      const m = (index % 12) + 1
      const daysInMonth = new Date(Date.UTC(y, m, 0)).getUTCDate()
      const d = Math.min(day, daysInMonth)
      dates.push(
        `${y}-${String(m).padStart(2, '0')}-${String(d).padStart(2, '0')}`,
      )
    }
    return dates
  }
}
