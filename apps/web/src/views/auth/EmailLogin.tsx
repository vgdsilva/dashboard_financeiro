import { Link, useLocation } from 'react-router-dom';
import { useState, type SubmitEvent } from 'react';
import AuthLayout from '@/layouts/AuthLayout';
import AuthSession from './AuthSession';
import { Alert, AlertDescription, AlertTitle } from '@/components/ui/alert';
import AuthError from './AuthError';
import { authenticateWithPassword, getLoginMethod, startGoogleLogin } from '@/services/authenticate';

const LABEL_CLASS = 'mt-5 mb-2 text-sm text-gray-300';
const FOCUS_CLASS = 'focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-green-600';
const INPUT_CLASS = `h-12.5 w-full rounded-lg border border-neutral-800 bg-neutral-950 px-4 text-base text-white ${FOCUS_CLASS}`;

type Step = 'email' | 'checking' | 'google' | 'password' | 'error';

export default function EmailLoginPage() {
  const location = useLocation();
  const [login, setLogin] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [request, setRequest] = useState<Promise<string> | null>(null);
  const [step, setStep] = useState<Step>('email');

  async function handleSubmit(event: SubmitEvent<HTMLFormElement>) {
    event.preventDefault();

    if (step === 'password')
    {
      setRequest(authenticateWithPassword(login, password));
      return;
    }

    setStep('checking');

    try
    {
      const method = await getLoginMethod(login);
      setStep(method);

      if (method === 'google')
        startGoogleLogin(login);
    }
    catch (e)
    {
      console.debug(e);
      setStep('error');
    }
  }

  function handleRetry() {
    setPassword('');
    setShowPassword(false);
    setRequest(null);
    setStep('email');
  }

  return (
    <AuthLayout>
      {request ? <AuthSession request={request} onRetry={handleRetry} />
      : step === 'error' ? <AuthError title='Falha na autenticação' message='Não foi possível verificar o e-mail. Tente novamente.' onRetry={handleRetry} />
      : step === 'google' ? (
        <Alert variant='info'>
          <AlertTitle>Aguarde...</AlertTitle>
          <AlertDescription>Abrindo o login do Google</AlertDescription>
        </Alert>
      ) : (
        <form className='flex w-full flex-col' onSubmit={handleSubmit}>
          <h1 className='text-3xl font-bold'>Entrar com e-mail</h1>

          <label htmlFor='login' className={LABEL_CLASS}>E-mail</label>
          <input
            id='login'
            className={INPUT_CLASS}
            type='email'
            autoComplete='username'
            readOnly={step !== 'email'}
            value={login}
            onChange={e => setLogin(e.target.value)}
            required
          />

          {step === 'password' && (
            <>
              <label htmlFor='password' className={LABEL_CLASS}>Senha</label>
              <div className='relative'>
                <input
                  id='password'
                  className={`${INPUT_CLASS} pr-12`}
                  type={showPassword ? 'text' : 'password'}
                  autoComplete='current-password'
                  value={password}
                  onChange={e => setPassword(e.target.value)}
                  required
                />
                <button
                  type='button'
                  className={`absolute top-1/2 right-2 flex -translate-y-1/2 cursor-pointer p-1.5 text-gray-400 ${FOCUS_CLASS}`}
                  aria-label={showPassword ? 'Ocultar senha' : 'Mostrar senha'}
                  aria-pressed={showPassword}
                  onClick={() => setShowPassword(value => !value)}
                >
                  <svg viewBox='0 0 24 24' width='18' height='18' fill='none' stroke='currentColor' strokeWidth='2' aria-hidden='true'>
                    <path d='M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7Z' />
                    <circle cx='12' cy='12' r='3' />
                    {showPassword && <path d='M4 4l16 16' />}
                  </svg>
                </button>
              </div>
            </>
          )}

          <button type='submit' disabled={step === 'checking'} className={`mt-6 h-13 cursor-pointer rounded-lg bg-green-600 text-base font-bold text-white hover:bg-green-700 disabled:cursor-wait disabled:opacity-60 ${FOCUS_CLASS}`}>
            {step === 'password' ? 'Entrar' : step === 'checking' ? 'Verificando...' : 'Continuar'}
          </button>

          {step === 'password' && (
            <button type='button' onClick={handleRetry} className={`mt-4 cursor-pointer self-center text-sm text-gray-400 hover:text-white ${FOCUS_CLASS}`}>
              Trocar e-mail
            </button>
          )}

          <Link to='/auth/login' state={location.state} className={`mt-6 self-center text-sm text-gray-400 hover:text-white ${FOCUS_CLASS}`}>
            Voltar
          </Link>
        </form>
      )}
    </AuthLayout>
  );
}
