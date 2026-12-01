import { DatabaseConnection } from '@infra/database/DatabaseConnection.ts'
import pgPromise from 'pg-promise'

const pgp = pgPromise()
// DATE (1082) como texto "yyyy-MM-dd": evita o deslocamento de fuso de converter para Date.
pgp.pg.types.setTypeParser(1082, (value: string) => value)

/** Troca os parâmetros "?" pelos "$1, $2..." do PostgreSQL. */
export function normalizeStatement(statement: string): string {
  let index = 0
  return statement.replace(/\?/g, () => `$${++index}`)
}

class PgPromiseTransaction implements DatabaseConnection {
  constructor(private tx: any) {}

  async query(statement: string, params: any[]): Promise<any[]> {
    return this.tx.query(normalizeStatement(statement), params)
  }

  async transaction<T>(
    callback: (connection: DatabaseConnection) => Promise<T>,
  ): Promise<T> {
    return callback(this)
  }

  async close(): Promise<void> {}
}

export class PgPromiseAdapter implements DatabaseConnection {
  private connection: any

  constructor(databaseUrl: string) {
    this.connection = pgp(databaseUrl)
  }

  async query(statement: string, params: any[]): Promise<any[]> {
    return this.connection.query(normalizeStatement(statement), params)
  }

  async transaction<T>(
    callback: (connection: DatabaseConnection) => Promise<T>,
  ): Promise<T> {
    return this.connection.tx((tx: any) =>
      callback(new PgPromiseTransaction(tx)),
    )
  }

  async close(): Promise<void> {
    await this.connection.$pool.end()
  }
}
