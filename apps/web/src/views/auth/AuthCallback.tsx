import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router-dom';
import AuthLayout from '@/layouts/AuthLayout';
import AuthSession from './AuthSession';
import { authenticateWithGoogle } from '@/services/authenticate';

// Tela de retorno do Google
export default function AuthCallbackPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [request] = useState(() => authenticateWithGoogle(searchParams.get('error')));

  return (
    <AuthLayout>
      <AuthSession request={request} onRetry={() => navigate('/auth/login', { replace: true })} />
    </AuthLayout>
  );
}
