import { createContext, useContext, useState, type ReactNode } from 'react';
import { login as loginApi } from './auth.api';
import { setAccessToken as setHttpClientAccessToken } from '../../lib/httpClient';

interface AuthContextValue {
  accessToken: string | null;
  login: (email: string, password: string) => Promise<void>;
}

const AuthContext = createContext<AuthContextValue | undefined>(undefined);

export function AuthProvider({ children }: { children: ReactNode }) {
  const [accessToken, setAccessToken] = useState<string | null>(null);

  async function login(email: string, password: string) {
    const result = await loginApi({ email, password });
    setAccessToken(result.accessToken);
    setHttpClientAccessToken(result.accessToken);
  }

  return <AuthContext.Provider value={{ accessToken, login }}>{children}</AuthContext.Provider>;
}

export function useAuth(): AuthContextValue {
  const context = useContext(AuthContext);
  if (!context) {
    throw new Error('useAuth must be used within an AuthProvider.');
  }

  return context;
}
