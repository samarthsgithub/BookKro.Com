import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { AuthProvider, useAuth } from '../../../src/features/auth/AuthContext';
import * as authApi from '../../../src/features/auth/auth.api';
import * as httpClient from '../../../src/lib/httpClient';

vi.mock('../../../src/features/auth/auth.api');

function LoginProbe() {
  const { login } = useAuth();
  return <button onClick={() => login('user@example.com', 'Str0ng!Pass')}>Log in</button>;
}

function IsAdminProbe() {
  const { login, isAdmin } = useAuth();
  return (
    <div>
      <button onClick={() => login('user@example.com', 'Str0ng!Pass')}>Log in</button>
      <p>isAdmin: {String(isAdmin)}</p>
    </div>
  );
}

function makeToken(payload: object): string {
  const base64url = (value: string) =>
    btoa(value).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
  const header = base64url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const body = base64url(JSON.stringify(payload));
  return `${header}.${body}.signature`;
}

describe('AuthProvider', () => {
  it('mirrors the access token into httpClient on successful login', async () => {
    vi.mocked(authApi.login).mockResolvedValue({ accessToken: 'abc123' });
    const setAccessTokenSpy = vi.spyOn(httpClient, 'setAccessToken');
    const user = userEvent.setup();

    render(
      <AuthProvider>
        <LoginProbe />
      </AuthProvider>,
    );
    await user.click(screen.getByRole('button', { name: /log in/i }));

    expect(setAccessTokenSpy).toHaveBeenCalledWith('abc123');
  });

  it('exposes isAdmin as true when the access token payload has role ADMIN', async () => {
    const token = makeToken({ sub: 'user-1', role: 'ADMIN' });
    vi.mocked(authApi.login).mockResolvedValue({ accessToken: token });
    const user = userEvent.setup();

    render(
      <AuthProvider>
        <IsAdminProbe />
      </AuthProvider>,
    );
    await user.click(screen.getByRole('button', { name: /log in/i }));

    expect(await screen.findByText('isAdmin: true')).toBeInTheDocument();
  });
});
