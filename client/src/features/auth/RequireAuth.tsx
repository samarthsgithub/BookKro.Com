import type { ReactNode } from 'react';
import { Navigate, useLocation } from 'react-router-dom';
import Spinner from '../../components/Spinner';
import { useAuth } from './AuthContext';

/**
 * Sends logged-out visitors to /login, remembering where they were going so
 * LoginForm can bring them back. Convenience only: the API enforces auth.
 */
function RequireAuth({ children }: { children: ReactNode }) {
  const { accessToken, isRestoring } = useAuth();
  const location = useLocation();

  if (isRestoring) {
    return <Spinner label="Checking your session..." />;
  }

  if (!accessToken) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return children;
}

export default RequireAuth;
