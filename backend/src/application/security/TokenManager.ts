export interface TokenManager {
  generate(payload: TokenManager.Payload): Promise<TokenManager.Token>
  /** Retorna o payload, ou undefined se o token for inválido ou estiver expirado. */
  verify(token: string): Promise<TokenManager.Payload | undefined>
}

export namespace TokenManager {
  export type Payload = {
    userId: string
    email: string
    name: string
  }
  export type Token = {
    token: string
    expiresAt: Date
  }
}
