import { createHmac, timingSafeEqual } from 'node:crypto'

import { TokenManager } from '@application/security/TokenManager.ts'

const base64url = (input: Buffer | string) =>
  Buffer.from(input).toString('base64url')

/**
 * JWT HS256 assinado com node:crypto. O payload leva sub (id), email, name, iat e exp.
 */
export class JwtTokenManager implements TokenManager {
  constructor(
    private secret: string,
    private expiresInSeconds = 8 * 60 * 60,
    private now: () => number = () => Date.now(),
  ) {
    if (!secret || Buffer.byteLength(secret) < 32)
      throw new Error('JWT_SECRET precisa ter pelo menos 32 caracteres')
  }

  async generate(payload: TokenManager.Payload): Promise<TokenManager.Token> {
    const iat = Math.floor(this.now() / 1000)
    const exp = iat + this.expiresInSeconds
    const header = base64url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }))
    const body = base64url(
      JSON.stringify({
        sub: payload.userId,
        email: payload.email,
        name: payload.name,
        iat,
        exp,
      }),
    )
    const signature = this.sign(`${header}.${body}`)
    return {
      token: `${header}.${body}.${signature}`,
      expiresAt: new Date(exp * 1000),
    }
  }

  async verify(token: string): Promise<TokenManager.Payload | undefined> {
    const parts = token.split('.')
    if (parts.length !== 3) return undefined
    const [header, body, signature] = parts
    const expected = Buffer.from(this.sign(`${header}.${body}`))
    const actual = Buffer.from(signature)
    if (expected.length !== actual.length || !timingSafeEqual(expected, actual))
      return undefined
    try {
      const { alg } = JSON.parse(Buffer.from(header, 'base64url').toString())
      if (alg !== 'HS256') return undefined
      const claims = JSON.parse(Buffer.from(body, 'base64url').toString())
      if (typeof claims.exp !== 'number' || claims.exp * 1000 <= this.now())
        return undefined
      if (typeof claims.sub !== 'string') return undefined
      return { userId: claims.sub, email: claims.email, name: claims.name }
    } catch {
      return undefined
    }
  }

  private sign(data: string): string {
    return createHmac('sha256', this.secret).update(data).digest('base64url')
  }
}
