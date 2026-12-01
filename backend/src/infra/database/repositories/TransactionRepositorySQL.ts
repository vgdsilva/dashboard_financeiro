import { TransactionRepository } from '@application/repositories/TransactionRepository.ts'
import { Transaction } from '@domain/entities/Transaction.ts'
import { DatabaseConnection } from '@infra/database/DatabaseConnection.ts'

export const toCents = (value: string | number) =>
  Math.round(Number(value) * 100)
export const fromCents = (cents: number) => (cents / 100).toFixed(2)

export class TransactionRepositorySQL implements TransactionRepository {
  constructor(private connection: DatabaseConnection) {}

  async saveAll(transactions: Transaction[]): Promise<void> {
    await this.connection.transaction(async (tx) => {
      for (const t of transactions) {
        await tx.query(
          `INSERT INTO lancamento (lancamento_id, usuario_id, categoria_id, data, valor, descricao, recorrencia_id, recorrencia_indice)
           VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
          [
            t.getTransactionId(),
            t.getUserId(),
            t.getCategoryId(),
            t.getDate(),
            fromCents(t.getAmount().getCents()),
            t.getDescription(),
            t.getRecurrenceId(),
            t.getRecurrenceIndex(),
          ],
        )
      }
    })
  }

  async updateAll(transactions: Transaction[]): Promise<void> {
    await this.connection.transaction(async (tx) => {
      for (const t of transactions) {
        await tx.query(
          `UPDATE lancamento SET categoria_id = ?, data = ?, valor = ?, descricao = ?, atualizado_em = now()
           WHERE lancamento_id = ? AND usuario_id = ?`,
          [
            t.getCategoryId(),
            t.getDate(),
            fromCents(t.getAmount().getCents()),
            t.getDescription(),
            t.getTransactionId(),
            t.getUserId(),
          ],
        )
      }
    })
  }

  async removeAll(userId: string, transactionIds: string[]): Promise<void> {
    if (transactionIds.length === 0) return
    await this.connection.query(
      `DELETE FROM lancamento WHERE usuario_id = ? AND lancamento_id = ANY(?::uuid[])`,
      [userId, transactionIds],
    )
  }

  async findById(
    userId: string,
    transactionId: string,
  ): Promise<Transaction | undefined> {
    if (!isUuid(transactionId)) return undefined
    const [row] = await this.connection.query(
      `SELECT * FROM lancamento WHERE lancamento_id = ? AND usuario_id = ?`,
      [transactionId, userId],
    )
    return row ? this.restore(row) : undefined
  }

  async findByRecurrence(
    userId: string,
    recurrenceId: string,
    fromDate?: string,
  ): Promise<Transaction[]> {
    const params: any[] = [userId, recurrenceId]
    let sql = `SELECT * FROM lancamento WHERE usuario_id = ? AND recorrencia_id = ?`
    if (fromDate) {
      sql += ` AND data >= ?`
      params.push(fromDate)
    }
    const rows = await this.connection.query(`${sql} ORDER BY data`, params)
    return rows.map((row) => this.restore(row))
  }

  async countByCategory(userId: string, categoryId: string): Promise<number> {
    const [row] = await this.connection.query(
      `SELECT count(*)::int AS total FROM lancamento WHERE usuario_id = ? AND categoria_id = ?`,
      [userId, categoryId],
    )
    return row.total
  }

  private restore(row: any): Transaction {
    return Transaction.restore({
      transactionId: row.lancamento_id,
      userId: row.usuario_id,
      categoryId: row.categoria_id,
      date: row.data,
      amountCents: toCents(row.valor),
      description: row.descricao,
      recurrenceId: row.recorrencia_id,
      recurrenceIndex: row.recorrencia_indice,
    })
  }
}

export function isUuid(value: unknown): boolean {
  return (
    typeof value === 'string' &&
    /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$/i.test(
      value,
    )
  )
}
