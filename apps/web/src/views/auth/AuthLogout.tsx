import { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Alert, AlertTitle } from '@/components/ui/alert';
import AuthActionButton from '@/components/auth/AuthActionButton';

export default function AuthLogout() {
  const navigate = useNavigate();

  useEffect(() => {
    localStorage.removeItem('token');
  }, []);

  return (
    <div className='flex flex-col gap-8'>
      <h2 className='text-center text-[28px]'>Logout</h2>
      <Alert variant='success'>
        <AlertTitle>Logout efetuado com sucesso!</AlertTitle>
      </Alert>
      <AuthActionButton onClick={() => navigate('/auth/login', { replace: true })}>
        Entrar novamente
      </AuthActionButton>
    </div>
  );
}
