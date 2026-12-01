import { DomainError } from '@domain/errors/DomainError.ts'

/** Valida uma data de calendário no formato yyyy-MM-dd e a devolve normalizada. */
export function parseIsoDate(value: unknown, field = 'Data'): string {
  const text = String(value ?? '').trim()
  const match = /^(\d{4})-(\d{2})-(\d{2})$/.exec(text)
  if (!match)
    throw new DomainError(`${field} inválida: use o formato AAAA-MM-DD`)
  const [year, month, day] = [
    Number(match[1]),
    Number(match[2]),
    Number(match[3]),
  ]
  const date = new Date(Date.UTC(year, month - 1, day))
  if (
    date.getUTCFullYear() !== year ||
    date.getUTCMonth() !== month - 1 ||
    date.getUTCDate() !== day
  )
    throw new DomainError(`${field} inválida`)
  return text
}
