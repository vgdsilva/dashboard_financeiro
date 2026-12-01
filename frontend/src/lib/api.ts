import axios, { type InternalAxiosRequestConfig } from 'axios'
import { clearToken, getToken } from './auth'

const api = axios.create({
  baseURL: import.meta.env.VITE_API_URL || '',
})

// Injeta o token JWT em toda requisição.
api.interceptors.request.use((config: InternalAxiosRequestConfig) => {
  const token = getToken()
  if (token) config.headers.Authorization = `Bearer ${token}`
  return config
})

// Token expirado ou inválido: volta para o login.
api.interceptors.response.use(
  (response) => response,
  (error) => {
    const status = error.response?.status
    const isAuthCall = String(error.config?.url ?? '').includes('/api/auth/')
    if (status === 401 && !isAuthCall) {
      clearToken()
      if (window.location.pathname !== '/entrar') window.location.assign('/entrar')
    }
    return Promise.reject(error)
  },
)

export default api

type ApiErrorPayload = {
  message?: string
  detail?: string
  title?: string
  errors?: Record<string, string[]>
}

/**
 * Extrai a mensagem de erro da API: erros de validação (ValidationProblem), `detail` (ProblemDetails)
 * ou `message`.
 */
export function getApiErrorMessage(error: unknown, fallbackMessage: string): string {
  const err = error as { response?: { data?: ApiErrorPayload | string }; message?: string }
  const payload = err?.response?.data

  if (typeof payload === 'string' && payload.trim().length > 0) return payload
  if (payload && typeof payload === 'object') {
    if (payload.errors) {
      const messages = Object.values(payload.errors).flat()
      if (messages.length > 0) return messages.join(' ')
    }
    if (payload.detail) return payload.detail
    if (payload.message) return payload.message
  }
  if (!err?.response && err?.message) return err.message
  return fallbackMessage
}
