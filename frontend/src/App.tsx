import { lazy, Suspense } from 'react'
import { Navigate, Route, Routes } from 'react-router-dom'
import { ProtectedRoute } from '@/components/auth/protected-route'
import { AppLayout } from '@/components/layout/app-layout'
import { ErrorBoundary } from '@/components/error-boundary'
import { NotFoundPage } from '@/components/not-found'
import LoginPage from '@/pages/login/page'
import RegisterPage from '@/pages/cadastro/page'
import { Skeleton } from '@/components/ui/skeleton'
import { hasValidToken } from '@/lib/auth'

// Páginas internas carregadas sob demanda: o dashboard traz o Recharts, que é o maior pacote.
const DashboardPage = lazy(() => import('@/pages/dashboard/page'))
const TransactionsPage = lazy(() => import('@/pages/lancamentos/page'))
const CategoriesPage = lazy(() => import('@/pages/categorias/page'))
const CashFlowPage = lazy(() => import('@/pages/fluxo-de-caixa/page'))

const pageFallback = <Skeleton className="h-96 w-full" />

function App() {
  return (
    <ErrorBoundary>
      <Routes>
        <Route path="/entrar" element={hasValidToken() ? <Navigate to="/" replace /> : <LoginPage />} />
        <Route path="/cadastro" element={hasValidToken() ? <Navigate to="/" replace /> : <RegisterPage />} />
        <Route
          element={
            <ProtectedRoute>
              <AppLayout />
            </ProtectedRoute>
          }
        >
          <Route
            index
            element={
              <Suspense fallback={pageFallback}>
                <DashboardPage />
              </Suspense>
            }
          />
          <Route
            path="lancamentos"
            element={
              <Suspense fallback={pageFallback}>
                <TransactionsPage />
              </Suspense>
            }
          />
          <Route
            path="fluxo-de-caixa"
            element={
              <Suspense fallback={pageFallback}>
                <CashFlowPage />
              </Suspense>
            }
          />
          <Route
            path="categorias"
            element={
              <Suspense fallback={pageFallback}>
                <CategoriesPage />
              </Suspense>
            }
          />
        </Route>
        <Route path="*" element={<NotFoundPage />} />
      </Routes>
    </ErrorBoundary>
  )
}

export default App
