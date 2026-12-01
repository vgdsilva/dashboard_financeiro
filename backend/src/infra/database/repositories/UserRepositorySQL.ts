import { ConflictError } from '@application/errors/ConflictError.ts'
import { UserRepository } from '@application/repositories/UserRepository.ts'
import { User } from '@domain/entities/User.ts'
import {
  DatabaseConnection,
  UNIQUE_VIOLATION,
} from '@infra/database/DatabaseConnection.ts'
import { isUuid } from '@infra/database/repositories/TransactionRepositorySQL.ts'

export class UserRepositorySQL implements UserRepository {
  constructor(private connection: DatabaseConnection) {}

  async save(user: User): Promise<void> {
    try {
      await this.connection.query(
        `INSERT INTO usuario (usuario_id, nome, email, senha_hash, criado_em) VALUES (?, ?, ?, ?, ?)`,
        [
          user.getUserId(),
          user.getName(),
          user.getEmail(),
          user.getPasswordHash(),
          user.getCreatedAt(),
        ],
      )
    } catch (error: any) {
      if (error?.code === UNIQUE_VIOLATION)
        throw new ConflictError('Este e-mail já está cadastrado')
      throw error
    }
  }

  async findById(userId: string): Promise<User | undefined> {
    if (!isUuid(userId)) return undefined
    const [row] = await this.connection.query(
      `SELECT * FROM usuario WHERE usuario_id = ?`,
      [userId],
    )
    return row ? this.restore(row) : undefined
  }

  async findByEmail(email: string): Promise<User | undefined> {
    const [row] = await this.connection.query(
      `SELECT * FROM usuario WHERE email = ?`,
      [email.toLowerCase()],
    )
    return row ? this.restore(row) : undefined
  }

  private restore(row: any): User {
    return User.restore({
      userId: row.usuario_id,
      name: row.nome,
      email: row.email,
      passwordHash: row.senha_hash,
      createdAt: new Date(row.criado_em),
    })
  }
}
