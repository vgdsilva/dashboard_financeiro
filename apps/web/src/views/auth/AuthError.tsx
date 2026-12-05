import { useNavigate } from 'react-router-dom';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import AuthActionButton from '@/components/auth/AuthActionButton';

interface AuthErrorProps {
  title?: string;
  message?: string;
  onRetry?: () => void;
}

export default function AuthError({ title = 'Acesso negado', message = 'Você não tem acesso a esta página.', onRetry } : AuthErrorProps) {
  const navigate = useNavigate();

  return (
    <div className='flex flex-col gap-8'>
      <Alert variant='error'>
        <AlertTitle>{title}</AlertTitle>
        <AlertDescription>{message}</AlertDescription>
      </Alert>
      <AuthActionButton onClick={onRetry ?? (() => navigate('/auth/login', { replace: true }))}>
        Entrar novamente
      </AuthActionButton>
    </div>
  );
}
