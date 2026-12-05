import { Routes, Route, Navigate } from 'react-router-dom';
import { ErrorBoundary } from "./components/error-boundary"
import HomePage from './views/Home';
import { ProtectedRoute } from './components/auth/ProtectedRoute';
import LoginPage from './views/auth/Login';
import EmailLoginPage from './views/auth/EmailLogin';
import AuthError from './views/auth/AuthError';
import AuthCallbackPage from './views/auth/AuthCallback';
import AuthLogout from './views/auth/AuthLogout';
import AuthLayout from '@/layouts/AuthLayout';

function App() {

  return (
    <ErrorBoundary>
      <Routes>
        <Route path='/auth/login' element={<LoginPage />}/>
        <Route path='/auth/email' element={<EmailLoginPage />}/>
        <Route path='/auth/callback' element={<AuthCallbackPage />}/>
        <Route path='/auth/error' element={<AuthLayout><AuthError /></AuthLayout>}/>
        <Route path='/auth/logout' element={<AuthLayout><AuthLogout /></AuthLayout>}/>
        <Route path='/' element={<ProtectedRoute allowedRoles={['User']}><HomePage /></ProtectedRoute>} />
        <Route path='*' element={<Navigate to='/' replace />} />
      </Routes>
    </ErrorBoundary>
  )
}

export default App
