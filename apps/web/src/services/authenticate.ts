const GENERIC_ERROR = 'Não foi possível entrar. Tente novamente.';

export async function authenticateWithPassword(login: string, password: string): Promise<string> {
  let response: Response;
  let body: { token?: unknown };

  try
  {
    response = await fetch('/api/auth/login', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ login, password }),
    });

    if (response.status === 401)
      body = {};
    else
      body = await response.json();
  }
  catch (e)
  {
    console.debug(e);
    throw new Error(GENERIC_ERROR, { cause: e });
  }

  if (response.status === 401)
    throw new Error('E-mail ou senha inválidos.');

  if (!response.ok || typeof body.token !== 'string')
    throw new Error(GENERIC_ERROR);

  return body.token;
}

export type LoginMethod = 'google' | 'password';

export async function getLoginMethod(email: string): Promise<LoginMethod> {
  const response = await fetch('/api/auth/method', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ email }),
  });

  const { method } = await response.json();

  if (!response.ok || (method !== 'google' && method !== 'password'))
    throw new Error(GENERIC_ERROR);

  return method;
}

// Redireciona a página inteira: ao contrário de um popup, não é bloqueado pelo navegador
export function startGoogleLogin(email?: string) {
  const query = email ? `?${new URLSearchParams({ email })}` : '';
  window.location.assign(`/api/auth/google/start${query}`);
}

const GOOGLE_ERRORS: Record<string, string> = {
  ADMIN_PASSWORD_ONLY: 'Administradores devem entrar com e-mail e senha.',
  NOT_REGISTERED: 'Este e-mail não tem acesso ao sistema.',
};

async function requestGoogleSession(errorCode: string | null): Promise<string> {
  if (errorCode)
    throw new Error(GOOGLE_ERRORS[errorCode] ?? GENERIC_ERROR);

  // A API entrega o token a partir do cookie httpOnly criado no retorno do Google
  const response = await fetch('/api/auth/google/session', { method: 'POST' });
  const body = await response.json().catch(() => ({}));

  if (!response.ok || typeof body.token !== 'string')
    throw new Error(GENERIC_ERROR);

  return body.token;
}

let pendingSession: Promise<string> | null = null;

// Reaproveita a chamada em andamento: o StrictMode executa a inicialização duas vezes
export function authenticateWithGoogle(errorCode: string | null): Promise<string> {
  pendingSession ??= requestGoogleSession(errorCode);
  pendingSession.catch(() => {}).finally(() => { pendingSession = null; });
  return pendingSession;
}
