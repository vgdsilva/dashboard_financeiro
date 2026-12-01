import { TransactionQueryDAO } from '@application/dao/TransactionQueryDAO.ts'
import { CategoryRepository } from '@application/repositories/CategoryRepository.ts'
import { TransactionRepository } from '@application/repositories/TransactionRepository.ts'
import { UserRepository } from '@application/repositories/UserRepository.ts'
import { PasswordHasher } from '@application/security/PasswordHasher.ts'
import { TokenManager } from '@application/security/TokenManager.ts'
import { Category } from '@domain/entities/Category.ts'
import { Transaction } from '@domain/entities/Transaction.ts'
import { User } from '@domain/entities/User.ts'
import { CategoryType } from '@domain/values/CategoryType.ts'

export class UserRepositoryFake implements UserRepository {
  users: User[] = []
  async save(user: User) {
    this.users.push(user)
  }

  async findById(userId: string) {
    return this.users.find((u) => u.getUserId() === userId)
  }

  async findByEmail(email: string) {
    return this.users.find((u) => u.getEmail() === email.toLowerCase())
  }
}

export class CategoryRepositoryFake implements CategoryRepository {
  categories: Category[] = []
  async saveAll(categories: Category[]) {
    this.categories.push(...categories)
  }

  async update(category: Category) {
    this.categories = this.categories.map((c) =>
      c.getCategoryId() === category.getCategoryId() ? category : c,
    )
  }

  async remove(userId: string, categoryId: string) {
    this.categories = this.categories.filter(
      (c) => !(c.getUserId() === userId && c.getCategoryId() === categoryId),
    )
  }

  async findById(userId: string, categoryId: string) {
    return this.categories.find(
      (c) => c.getUserId() === userId && c.getCategoryId() === categoryId,
    )
  }

  async findByName(userId: string, type: CategoryType, name: string) {
    return this.categories.find(
      (c) =>
        c.getUserId() === userId &&
        c.getType() === type &&
        c.getName().toLowerCase() === name.toLowerCase(),
    )
  }

  async list(userId: string, filter: CategoryRepository.Filter = {}) {
    return this.categories.filter(
      (c) =>
        c.getUserId() === userId &&
        (!filter.type || c.getType() === filter.type) &&
        (filter.active === undefined || c.isActive() === filter.active),
    )
  }
}

export class TransactionRepositoryFake
  implements TransactionRepository, TransactionQueryDAO
{
  transactions: Transaction[] = []
  constructor(private categories: CategoryRepositoryFake) {}

  async saveAll(transactions: Transaction[]) {
    this.transactions.push(...transactions)
  }

  async updateAll(transactions: Transaction[]) {
    const ids = new Set(transactions.map((t) => t.getTransactionId()))
    this.transactions = this.transactions
      .filter((t) => !ids.has(t.getTransactionId()))
      .concat(transactions)
  }

  async removeAll(userId: string, ids: string[]) {
    this.transactions = this.transactions.filter(
      (t) => !(t.getUserId() === userId && ids.includes(t.getTransactionId())),
    )
  }

  async findById(userId: string, id: string) {
    return this.transactions.find(
      (t) => t.getUserId() === userId && t.getTransactionId() === id,
    )
  }

  async findByRecurrence(
    userId: string,
    recurrenceId: string,
    fromDate?: string,
  ) {
    return this.transactions
      .filter(
        (t) =>
          t.getUserId() === userId &&
          t.getRecurrenceId() === recurrenceId &&
          (!fromDate || t.getDate() >= fromDate),
      )
      .sort((a, b) => a.getDate().localeCompare(b.getDate()))
  }

  async countByCategory(userId: string, categoryId: string) {
    return this.transactions.filter(
      (t) => t.getUserId() === userId && t.getCategoryId() === categoryId,
    ).length
  }

  private typeOf(t: Transaction): CategoryType | undefined {
    return this.categories.categories
      .find((c) => c.getCategoryId() === t.getCategoryId())
      ?.getType()
  }

  async search(
    filter: TransactionQueryDAO.Filter,
  ): Promise<TransactionQueryDAO.Page> {
    const items = this.transactions.filter(
      (t) =>
        t.getUserId() === filter.userId &&
        (!filter.fromDate || t.getDate() >= filter.fromDate) &&
        (!filter.toDate || t.getDate() <= filter.toDate) &&
        (!filter.categoryId || t.getCategoryId() === filter.categoryId) &&
        (!filter.type || this.typeOf(t) === filter.type),
    )
    const sum = (type: CategoryType) =>
      items
        .filter((t) => this.typeOf(t) === type)
        .reduce((acc, t) => acc + t.getAmount().getCents(), 0)
    return {
      items: items.map((t) => {
        const c = this.categories.categories.find(
          (c) => c.getCategoryId() === t.getCategoryId(),
        )!
        return {
          id: t.getTransactionId(),
          date: t.getDate(),
          amountCents: t.getAmount().getCents(),
          description: t.getDescription(),
          categoryId: c.getCategoryId(),
          categoryName: c.getName(),
          categoryType: c.getType(),
          categoryColor: c.getColor(),
          recurrenceId: t.getRecurrenceId(),
          recurrenceIndex: t.getRecurrenceIndex(),
          recurrenceCount: null,
        }
      }),
      total: items.length,
      incomeCents: sum('entrada'),
      expenseCents: sum('saida'),
    }
  }

  async monthlyTotals(userId: string, fromDate: string, toDate: string) {
    const totals = new Map<string, TransactionQueryDAO.MonthlyTotal>()
    for (const t of this.transactions) {
      if (
        t.getUserId() !== userId ||
        t.getDate() < fromDate ||
        t.getDate() > toDate
      )
        continue
      const month = t.getDate().slice(0, 7)
      const key = `${t.getCategoryId()}|${month}`
      const current = totals.get(key) ?? {
        categoryId: t.getCategoryId(),
        month,
        amountCents: 0,
      }
      current.amountCents += t.getAmount().getCents()
      totals.set(key, current)
    }
    return [...totals.values()]
  }

  async balanceBefore(userId: string, beforeDate: string) {
    return this.transactions
      .filter((t) => t.getUserId() === userId && t.getDate() < beforeDate)
      .reduce(
        (acc, t) =>
          acc +
          (this.typeOf(t) === 'entrada' ? 1 : -1) * t.getAmount().getCents(),
        0,
      )
  }
}

export class PasswordHasherFake implements PasswordHasher {
  async hash(password: string) {
    return `hash:${password}`
  }

  async verify(password: string, hash: string) {
    return hash === `hash:${password}`
  }
}

export class TokenManagerFake implements TokenManager {
  async generate(payload: TokenManager.Payload) {
    return { token: `token:${payload.userId}`, expiresAt: new Date(0) }
  }

  async verify(token: string) {
    const userId = token.replace('token:', '')
    return { userId, email: '', name: '' }
  }
}
