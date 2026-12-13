import { createContext, useCallback, useContext, useEffect, useState, type ReactNode } from 'react';
import { login as loginApi, logout as logoutApi, refresh as refreshApi } from './auth.api';
import {
  refreshAccessToken,
  setAccessToken as setHttpClientAccessToken,
  setRefreshHandler,
} from '../../lib/httpClient';

interface AuthContextValue {
  accessToken: string | null;
  isAdmin: boolean;
  /** True while the initial session restore (from the refresh cookie) is in flight. */
  isRestoring: boolean;
  login: (email: string, password: string) => Promise<void>;
  logout: () => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

function decodeRole(token: string): string | null {
  try {
    const payload = JSON.parse(atob(token.split('.')[1]));
    return payload.role ?? null;
  } catch {
    return null;
  }
}

export function AuthProvider({ children }: { children: ReactNode }) {
  const [accessToken, setAccessToken] = useState<string | null>(null);
  const [isAdmin, setIsAdmin] = useState(false);
  const [isRestoring, setIsRestoring] = useState(true);

  const applyToken = useCallback((token: string | null) => {
    setAccessToken(token);
    setHttpClientAccessToken(token);
    setIsAdmin(token !== null && decodeRole(token) === 'ADMIN');
  }, []);

  // Used both on page load and by httpClient when a request gets a 401 (expired access token).
  const refreshSession = useCallback(async (): Promise<string | null> => {
    try {
      const result = await refreshApi();
      const token = result?.accessToken ?? null;
      applyToken(token);
      return token;
    } catch {
      applyToken(null);
      return null;
    }
  }, [applyToken]);

  useEffect(() => {
    setRefreshHandler(refreshSession);
    refreshAccessToken().finally(() => setIsRestoring(false));
    return () => setRefreshHandler(null);
  }, [refreshSession]);

  async function login(email: string, password: string) {
    const result = await loginApi({ email, password });
    applyToken(result.accessToken);
  }

  async function logout() {
    try {
      await logoutApi();
    } finally {
      applyToken(null);
    }
  }

  return (
    <AuthContext.Provider value={{ accessToken, isAdmin, isRestoring, login, logout }}>
      {children}
    </AuthContext.Provider>
  );
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider.');
  }

  return context;
}
