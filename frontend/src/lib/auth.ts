import { decodeJwtPayload } from './utils'

const TOKEN_KEY = 'token'

export function getToken(): string | null {
  try {
    return localStorage.getItem(TOKEN_KEY)
  } catch {
    return null
  }
}

export function setToken(token: string) {
  localStorage.setItem(TOKEN_KEY, token)
}

export function clearToken() {
  try {
    localStorage.removeItem(TOKEN_KEY)
  } catch {
    // sem storage disponível: nada a limpar
  }
}

/** true quando existe um token ainda não expirado. */
export function hasValidToken(now = Date.now()): boolean {
  const token = getToken()
  if (!token) return false
  try {
    const exp = decodeJwtPayload(token).exp as number | undefined
    return !exp || exp * 1000 > now
  } catch {
    return false
  }
}
