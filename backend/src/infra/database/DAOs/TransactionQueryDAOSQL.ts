import { TransactionQueryDAO } from '@application/dao/TransactionQueryDAO.ts'
import { DatabaseConnection } from '@infra/database/DatabaseConnection.ts'
import {
  isUuid,
  toCents,
} from '@infra/database/repositories/TransactionRepositorySQL.ts'

export class TransactionQueryDAOSQL implements TransactionQueryDAO {
  constructor(private connection: DatabaseConnection) {}

  async search(
    filter: TransactionQueryDAO.Filter,
  ): Promise<TransactionQueryDAO.Page> {
    const where = ['l.usuario_id = ?']
    const params: any[] = [filter.userId]
    if (filter.fromDate) {
      where.push('l.data >= ?')
      params.push(filter.fromDate)
    }
    if (filter.toDate) {
      where.push('l.data <= ?')
      params.push(filter.toDate)
    }
    if (filter.categoryId) {
      if (!isUuid(filter.categoryId))
        return { items: [], total: 0, incomeCents: 0, expenseCents: 0 }
      where.push('l.categoria_id = ?')
      params.push(filter.categoryId)
    }
    if (filter.type) {
      where.push('c.tipo = ?')
      params.push(filter.type)
    }
    if (filter.search) {
      where.push(`(l.descricao ILIKE ? OR c.nome ILIKE ?)`)
      const term = `%${filter.search.replace(/[\\%_]/g, (m) => `\\${m}`)}%`
      params.push(term, term)
    }
    const from = `FROM lancamento l JOIN categoria c ON c.categoria_id = l.categoria_id WHERE ${where.join(' AND ')}`

    const totals = await this.connection.query(
      `SELECT c.tipo, count(*)::int AS quantidade, coalesce(sum(l.valor), 0) AS soma ${from} GROUP BY c.tipo`,
      params,
    )
    const rows = await this.connection.query(
      `SELECT l.*, c.nome AS categoria_nome, c.tipo AS categoria_tipo, c.cor AS categoria_cor,
              CASE WHEN l.recorrencia_id IS NULL THEN NULL
                   ELSE (SELECT count(*)::int FROM lancamento r WHERE r.recorrencia_id = l.recorrencia_id) END AS recorrencia_total
       ${from}
       ORDER BY l.data DESC, l.criado_em DESC, l.lancamento_id
       LIMIT ? OFFSET ?`,
      [...params, filter.pageSize, (filter.page - 1) * filter.pageSize],
    )

    const sumOf = (type: string) =>
      toCents(totals.find((t) => t.tipo === type)?.soma ?? 0)
    return {
      items: rows.map((row) => ({
        id: row.lancamento_id,
        date: row.data,
        amountCents: toCents(row.valor),
        description: row.descricao,
        categoryId: row.categoria_id,
        categoryName: row.categoria_nome,
        categoryType: row.categoria_tipo,
        categoryColor: row.categoria_cor,
        recurrenceId: row.recorrencia_id,
        recurrenceIndex: row.recorrencia_indice,
        recurrenceCount: row.recorrencia_total,
      })),
      total: totals.reduce((acc, t) => acc + t.quantidade, 0),
      incomeCents: sumOf('entrada'),
      expenseCents: sumOf('saida'),
    }
  }

  async monthlyTotals(
    userId: string,
    fromDate: string,
    toDate: string,
  ): Promise<TransactionQueryDAO.MonthlyTotal[]> {
    const rows = await this.connection.query(
      `SELECT categoria_id, to_char(data, 'YYYY-MM') AS mes, sum(valor) AS soma
       FROM lancamento
       WHERE usuario_id = ? AND data BETWEEN ? AND ?
       GROUP BY categoria_id, mes`,
      [userId, fromDate, toDate],
    )
    return rows.map((row) => ({
      categoryId: row.categoria_id,
      month: row.mes,
      amountCents: toCents(row.soma),
    }))
  }

  async balanceBefore(userId: string, beforeDate: string): Promise<number> {
    const [row] = await this.connection.query(
      `SELECT coalesce(sum(CASE WHEN c.tipo = 'entrada' THEN l.valor ELSE -l.valor END), 0) AS saldo
       FROM lancamento l JOIN categoria c ON c.categoria_id = l.categoria_id
       WHERE l.usuario_id = ? AND l.data < ?`,
      [userId, beforeDate],
    )
    return toCents(row.saldo)
  }
}
