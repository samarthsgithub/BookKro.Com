import { createContext, useContext, useState, type ReactNode } from 'react';
import { login as loginApi, logout as logoutApi } from './auth.api';
import { setAccessToken as setHttpClientAccessToken } from '../../lib/httpClient';

interface AuthContextValue {
  accessToken: string | null;
  isAdmin: boolean;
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

  async function login(email: string, password: string) {
    const result = await loginApi({ email, password });
    setAccessToken(result.accessToken);
    setHttpClientAccessToken(result.accessToken);
    setIsAdmin(decodeRole(result.accessToken) === 'ADMIN');
  }

  async function logout() {
    await logoutApi();
    setAccessToken(null);
    setHttpClientAccessToken(null);
    setIsAdmin(false);
  }

  return (
    <AuthContext.Provider value={{ accessToken, isAdmin, login, logout }}>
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
