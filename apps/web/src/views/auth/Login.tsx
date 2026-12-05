import { Link, useLocation } from 'react-router-dom';
import { Mail } from 'lucide-react';
import AuthLayout from '@/layouts/AuthLayout';
import GoogleIcon from '@/components/auth/GoogleIcon';
import { startGoogleLogin } from '@/services/authenticate';

const OPTION_CLASS = 'flex h-12 w-full cursor-pointer items-center justify-center gap-3 rounded-lg border border-neutral-800 bg-neutral-950/40 hover:bg-neutral-900 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-600';

export default function LoginPage() {
  const location = useLocation();

  return (
    <AuthLayout>
      <>
        <h1 className='text-4xl font-bold'>Bem-vindo</h1>
        <p className='mt-5 leading-snug text-gray-400'>
          O Dashboard Financeiro é uma plataforma de gestão financeira para acompanhar suas movimentações
          e cartão de crédito, facilitando o controle do seu orçamento.
        </p>
        <button
          type='button'
          className={`mt-8 ${OPTION_CLASS}`}
          onClick={() => startGoogleLogin()}
        >
          <GoogleIcon />
          Entrar com Google
        </button>
        <Link to='/auth/email' state={location.state} className={`mt-3 ${OPTION_CLASS}`}>
          <Mail size={20} aria-hidden='true' />
          Entrar com e-mail
        </Link>
      </>
    </AuthLayout>
  );
}
