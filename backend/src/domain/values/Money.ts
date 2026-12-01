import { DomainError } from '@domain/errors/DomainError.ts'

/**
 * Valor monetário guardado em centavos (inteiro), para não acumular erro de ponto flutuante.
 */
export class Money {
  static readonly MAX_CENTS = 99_999_999_999_99

  private constructor(private cents: number) {}

  /** Valor em reais vindo da API (ex.: 1234.56). Deve ser positivo e ter no máximo 2 casas. */
  static fromReais(value: unknown): Money {
    const number = typeof value === 'string' ? Number(value) : value
    if (typeof number !== 'number' || !Number.isFinite(number))
      throw new DomainError('Informe um valor numérico')
    const cents = Math.round(number * 100)
    if (Math.abs(cents - number * 100) > 1e-6)
      throw new DomainError('Use no máximo 2 casas decimais')
    if (cents <= 0) throw new DomainError('O valor deve ser maior que zero')
    if (cents > Money.MAX_CENTS) throw new DomainError('Valor muito alto')
    return new Money(cents)
  }

  static fromCents(cents: number): Money {
    if (!Number.isInteger(cents))
      throw new DomainError('Valor em centavos inválido')
    return new Money(cents)
  }

  getCents() {
    return this.cents
  }

  toReais() {
    return this.cents / 100
  }
}
