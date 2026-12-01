import { clsx, type ClassValue } from 'clsx'
import { twMerge } from 'tailwind-merge'

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs))
}

/**
 * Decodifica o payload de um token JWT (Base64Url), sem validar a assinatura.
 */
export function decodeJwtPayload(token: string): Record<string, unknown> {
  const base64Url = token.split('.')[1]
  if (!base64Url) throw new Error('Token JWT inválido: formato incorreto.')

  let base64 = base64Url.replace(/-/g, '+').replace(/_/g, '/')
  const pad = base64.length % 4
  if (pad === 1) throw new Error('Token JWT inválido: padding incorreto.')
  if (pad) base64 += '='.repeat(4 - pad)

  const json = decodeURIComponent(
    atob(base64)
      .split('')
      .map((c) => '%' + ('00' + c.charCodeAt(0).toString(16)).slice(-2))
      .join(''),
  )
  return JSON.parse(json)
}
