export interface DatabaseConnection {
  /** Executa o SQL com parâmetros posicionais "?". */
  query(statement: string, params: any[]): Promise<any[]>
  /** Executa o callback numa transação; as queries feitas pela conexão recebida entram nela. */
  transaction<T>(
    callback: (connection: DatabaseConnection) => Promise<T>,
  ): Promise<T>
  close(): Promise<void>
}

/** Código do PostgreSQL para violação de índice único. */
export const UNIQUE_VIOLATION = '23505'
