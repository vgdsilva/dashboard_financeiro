import { DomainError } from '@domain/errors/DomainError.ts'

export class Email {
  private value: string
  constructor(value: string) {
    const normalized = String(value ?? '')
      .trim()
      .toLowerCase()
    if (
      normalized.length > 254 ||
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(normalized)
    )
      throw new DomainError('E-mail inválido')
    this.value = normalized
  }

  getValue() {
    return this.value
  }
}
