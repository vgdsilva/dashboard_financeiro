import { useEffect, useState } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import AuthError from './AuthError';

// Temporário: tempo mínimo em "Validando sessão". Use 0 para desativar
const LOADING_DELAY_MS = 3000;
const REDIRECT_DELAY_MS = 8000;

interface AuthSessionProps {
  // Resolve com o token. Serve para qualquer forma de login (senha hoje, Google depois)
  request: Promise<string>;
  onRetry: () => void;
}

type Status =
  | { type: 'loading' }
  | { type: 'success' }
  | { type: 'error', message: string };

export default function AuthSession({ request, onRetry } : AuthSessionProps) {
  const navigate = useNavigate();
  const location = useLocation();
  const [status, setStatus] = useState<Status>({ type: 'loading' });
  

  useEffect(() => {
    let active = true;

    const minimumDelay = new Promise(resolve => setTimeout(resolve, LOADING_DELAY_MS));

    // finally espera o delay e mantém o resultado, seja sucesso ou erro
    request.finally(() => minimumDelay).then(
      token => {
        if (!active) return;
        localStorage.setItem('token', token);
        setStatus({ type: 'success' });
      },
      (e: Error) => {
        if (active) setStatus({ type: 'error', message: e.message });
      },
    );

    return () => { active = false; };
  }, [request]);

  useEffect(() => {
    if (status.type !== 'success') return;

    const timer = setTimeout(
      () => navigate(location.state?.from ?? '/', { replace: true }),
      REDIRECT_DELAY_MS,
    );

    return () => clearTimeout(timer);
  }, [status, navigate, location]);

  if (status.type === 'error')
    return <AuthError title='Falha na autenticação' message={status.message} onRetry={onRetry} />

  return (
    <div className='flex flex-col gap-8'>
      <Alert variant={status.type === 'success' ? 'success' : 'info'}>
        <AlertTitle>{status.type === 'success' ? 'Usuário autenticado com sucesso' : 'Aguarde...'}</AlertTitle>
        <AlertDescription>{status.type === 'success' ? 'Redirecionando...' : 'Validando sessão'}</AlertDescription>
      </Alert>

      <div className='fixed inset-0 z-10 flex flex-col items-center justify-center gap-3 bg-black/50 text-white [text-shadow:0_1px_3px_rgb(0_0_0/60%)]' aria-hidden='true'>
        <span className='size-10 animate-spin rounded-full border-4 border-green-200 border-t-green-500' />
        <strong>Validando sessão...</strong>
      </div>
    </div>
  );
}
