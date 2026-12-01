import { DomainError } from '@domain/errors/DomainError.ts'
import { Email } from '@domain/values/Email.ts'

export class User {
  private email: Email
  private name: string

  private constructor(
    private userId: string,
    name: string,
    email: string,
    private passwordHash: string,
    private createdAt: Date,
  ) {
    this.name = User.validateName(name)
    this.email = new Email(email)
  }

  static readonly MIN_PASSWORD_LENGTH = 8

  static create({ name, email, passwordHash }: User.CreateParams): User {
    return new User(crypto.randomUUID(), name, email, passwordHash, new Date())
  }

  static restore(params: User.RestoreParams): User {
    return new User(
      params.userId,
      params.name,
      params.email,
      params.passwordHash,
      params.createdAt,
    )
  }

  /** Regra da senha em texto puro, conferida antes de gerar o hash. */
  static validatePassword(password: unknown): string {
    if (
      typeof password !== 'string' ||
      password.length < User.MIN_PASSWORD_LENGTH
    )
      throw new DomainError(
        `A senha deve ter pelo menos ${User.MIN_PASSWORD_LENGTH} caracteres`,
      )
    if (password.length > 200) throw new DomainError('Senha muito longa')
    return password
  }

  private static validateName(name: unknown): string {
    const value = String(name ?? '').trim()
    if (!value || value.length > 120)
      throw new DomainError('Informe o nome (até 120 caracteres)')
    return value
  }

  getUserId() {
    return this.userId
  }

  getName() {
    return this.name
  }

  getEmail() {
    return this.email.getValue()
  }

  getPasswordHash() {
    return this.passwordHash
  }

  getCreatedAt() {
    return this.createdAt
  }
}

export namespace User {
  export type CreateParams = {
    name: string
    email: string
    passwordHash: string
  }
  export type RestoreParams = CreateParams & {
    userId: string
    createdAt: Date
  }
}
