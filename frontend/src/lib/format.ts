const currency = new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' })
const compact = new Intl.NumberFormat('pt-BR', { notation: 'compact', maximumFractionDigits: 1 })

export function formatCurrency(value: number): string {
  return currency.format(value)
}

/** Valor curto para eixos de gráfico: 1,2 mil, 3,4 mi. */
export function formatCompact(value: number): string {
  return compact.format(value)
}

const MONTHS = ['Jan', 'Fev', 'Mar', 'Abr', 'Mai', 'Jun', 'Jul', 'Ago', 'Set', 'Out', 'Nov', 'Dez']

/** "2025-03" → "Mar/2025" (mesmo formato das colunas da planilha). */
export function formatMonth(month: string, short = false): string {
  const [year, m] = month.split('-').map(Number)
  const name = MONTHS[m - 1] ?? month
  return short ? `${name}/${String(year).slice(2)}` : `${name}/${year}`
}

/** "2025-03-15" → "15/03/2025". */
export function formatDate(date: string): string {
  const [y, m, d] = date.split('-')
  return `${d}/${m}/${y}`
}

/**
 * Converte o que o usuário digitou ("1.234,56", "1234.56", "R$ 10") em número.
 * Retorna NaN quando não é um valor válido.
 */
export function parseMoney(input: string): number {
  let s = input.replace(/[R$\s]/g, '')
  if (!s) return NaN
  if (s.includes(',')) s = s.replace(/\./g, '').replace(',', '.')
  if (!/^-?\d+(\.\d{1,2})?$/.test(s)) return NaN
  return Number(s)
}

/** Data local de hoje em yyyy-MM-dd. */
export function todayIso(): string {
  const now = new Date()
  const m = String(now.getMonth() + 1).padStart(2, '0')
  const d = String(now.getDate()).padStart(2, '0')
  return `${now.getFullYear()}-${m}-${d}`
}
