import type { ReactNode } from 'react';
import { Navigate, useLocation, type Location } from 'react-router-dom';
import Spinner from '../../components/Spinner';
import { useAuth } from './AuthContext';

/**
 * Login and register are for guests: someone signed in is sent on to the page they were heading
 * for (set by RequireAuth), or the events page. This also runs the instant a login succeeds.
 */
function RedirectIfAuthenticated({ children }: { children: ReactNode }) {
  const { accessToken, isRestoring } = useAuth();
  const from = (useLocation().state as { from?: Location } | null)?.from;

  if (isRestoring) {
    return <Spinner label="Checking your session..." />;
  }

  if (accessToken) {
    return <Navigate to={from ? from.pathname + from.search : '/events'} replace />;
  }

  return children;
}

export default RedirectIfAuthenticated;
