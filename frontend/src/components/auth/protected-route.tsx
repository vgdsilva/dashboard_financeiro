import { Navigate, useLocation } from 'react-router-dom'
import { clearToken, hasValidToken } from '@/lib/auth'

export function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const location = useLocation()
  if (!hasValidToken()) {
    clearToken()
    return <Navigate to="/entrar" state={{ from: location }} replace />
  }
  return <>{children}</>
}
