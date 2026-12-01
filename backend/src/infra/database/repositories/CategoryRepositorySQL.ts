import { ApplicationError } from '@application/errors/ApplicationError.ts'
import { CategoryRepository } from '@application/repositories/CategoryRepository.ts'
import { Category } from '@domain/entities/Category.ts'
import { CategoryType } from '@domain/values/CategoryType.ts'
import {
  DatabaseConnection,
  UNIQUE_VIOLATION,
} from '@infra/database/DatabaseConnection.ts'
import { isUuid } from '@infra/database/repositories/TransactionRepositorySQL.ts'

export class CategoryRepositorySQL implements CategoryRepository {
  constructor(private connection: DatabaseConnection) {}

  async saveAll(categories: Category[]): Promise<void> {
    await this.withUniqueCheck(() =>
      this.connection.transaction(async (tx) => {
        for (const c of categories) {
          await tx.query(
            `INSERT INTO categoria (categoria_id, usuario_id, nome, tipo, cor, ordem, ativa) VALUES (?, ?, ?, ?, ?, ?, ?)`,
            [
              c.getCategoryId(),
              c.getUserId(),
              c.getName(),
              c.getType(),
              c.getColor(),
              c.getSortOrder(),
              c.isActive(),
            ],
          )
        }
      }),
    )
  }

  async update(c: Category): Promise<void> {
    await this.withUniqueCheck(() =>
      this.connection.query(
        `UPDATE categoria SET nome = ?, tipo = ?, cor = ?, ordem = ?, ativa = ?, atualizado_em = now()
         WHERE categoria_id = ? AND usuario_id = ?`,
        [
          c.getName(),
          c.getType(),
          c.getColor(),
          c.getSortOrder(),
          c.isActive(),
          c.getCategoryId(),
          c.getUserId(),
        ],
      ),
    )
  }

  async remove(userId: string, categoryId: string): Promise<void> {
    await this.connection.query(
      `DELETE FROM categoria WHERE categoria_id = ? AND usuario_id = ?`,
      [categoryId, userId],
    )
  }

  async findById(
    userId: string,
    categoryId: string,
  ): Promise<Category | undefined> {
    if (!isUuid(categoryId)) return undefined
    const [row] = await this.connection.query(
      `SELECT * FROM categoria WHERE categoria_id = ? AND usuario_id = ?`,
      [categoryId, userId],
    )
    return row ? this.restore(row) : undefined
  }

  async findByName(
    userId: string,
    type: CategoryType,
    name: string,
  ): Promise<Category | undefined> {
    const [row] = await this.connection.query(
      `SELECT * FROM categoria WHERE usuario_id = ? AND tipo = ? AND lower(nome) = lower(?) LIMIT 1`,
      [userId, type, name],
    )
    return row ? this.restore(row) : undefined
  }

  async list(
    userId: string,
    filter: CategoryRepository.Filter = {},
  ): Promise<Category[]> {
    const where = ['usuario_id = ?']
    const params: any[] = [userId]
    if (filter.type) {
      where.push('tipo = ?')
      params.push(filter.type)
    }
    if (filter.active !== undefined) {
      where.push('ativa = ?')
      params.push(filter.active)
    }
    const rows = await this.connection.query(
      `SELECT * FROM categoria WHERE ${where.join(' AND ')} ORDER BY tipo, ordem, nome`,
      params,
    )
    return rows.map((row) => this.restore(row))
  }

  private async withUniqueCheck<T>(action: () => Promise<T>): Promise<T> {
    try {
      return await action()
    } catch (error: any) {
      if (error?.code === UNIQUE_VIOLATION)
        throw new ApplicationError(
          'Já existe uma categoria com esse nome nesse tipo',
        )
      throw error
    }
  }

  private restore(row: any): Category {
    return Category.restore({
      categoryId: row.categoria_id,
      userId: row.usuario_id,
      name: row.nome,
      type: row.tipo,
      color: row.cor,
      sortOrder: row.ordem,
      active: row.ativa,
    })
  }
}
