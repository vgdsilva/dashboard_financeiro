import { Navigate, useLocation } from "react-router-dom";

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: string[];
}

// Apenas lê o payload do JWT; a assinatura deve ser validada pela API
function readToken(token: string): { expired: boolean; role?: string } | null {
  try
  {
    const base64 = token.split('.')[1].replace(/-/g, '+').replace(/_/g, '/');
    const payload = JSON.parse(atob(base64));

    if (typeof payload.exp !== 'number')
      return null;

    return {
      expired: payload.exp <= Math.floor(Date.now() / 1000),
      role: payload.role,
    };
  }
  catch (e)
  {
    console.debug(e)
    return null;
  }
}

export const ProtectedRoute = ({ children, allowedRoles } : ProtectedRouteProps) => {

  const location = useLocation();
  const token = localStorage.getItem('token');
  const session = token ? readToken(token) : null;

  if (!session || session.expired)
  {
    localStorage.removeItem('token');
    return <Navigate to='/auth/login' state={{ from: location }} replace />
  }

  // Não redireciona para '/', que também é protegida e causaria loop
  if (allowedRoles && (!session.role || !allowedRoles.includes(session.role)))
    return <Navigate to='/auth/error' replace />

  return <>{children}</>;
}
