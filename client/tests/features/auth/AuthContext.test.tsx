import { StrictMode } from 'react';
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

function LogoutProbe() {
  const { login, logout, accessToken } = useAuth();
  return (
    <div>
      <button onClick={() => login('user@example.com', 'Str0ng!Pass')}>Log in</button>
      <button onClick={() => logout()}>Log out</button>
      <p>accessToken: {String(accessToken)}</p>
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

function SessionProbe() {
  const { accessToken, isRestoring } = useAuth();
  return (
    <p>
      restoring: {String(isRestoring)}, accessToken: {String(accessToken)}
    </p>
  );
}

describe('AuthProvider', () => {
  it('restores the session on load using the refresh cookie', async () => {
    vi.mocked(authApi.refresh).mockResolvedValue({ accessToken: 'restored-token' });
    const setAccessTokenSpy = vi.spyOn(httpClient, 'setAccessToken');

    render(
      <AuthProvider>
        <SessionProbe />
      </AuthProvider>,
    );

    expect(screen.getByText('restoring: true, accessToken: null')).toBeInTheDocument();
    expect(await screen.findByText('restoring: false, accessToken: restored-token')).toBeInTheDocument();
    expect(setAccessTokenSpy).toHaveBeenCalledWith('restored-token');
  });

  it('restores with a single refresh call under StrictMode (refresh tokens rotate, so a second call would fail)', async () => {
    vi.mocked(authApi.refresh).mockResolvedValue({ accessToken: 'restored-token' });

    render(
      <StrictMode>
        <AuthProvider>
          <SessionProbe />
        </AuthProvider>
      </StrictMode>,
    );

    expect(await screen.findByText('restoring: false, accessToken: restored-token')).toBeInTheDocument();
    expect(authApi.refresh).toHaveBeenCalledTimes(1);
  });

  it('finishes restoring logged out when there is no valid refresh cookie', async () => {
    vi.mocked(authApi.refresh).mockRejectedValue(new Error('401'));

    render(
      <AuthProvider>
        <SessionProbe />
      </AuthProvider>,
    );

    expect(await screen.findByText('restoring: false, accessToken: null')).toBeInTheDocument();
  });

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

  it('calls the logout API and clears the access token and httpClient mirror', async () => {
    vi.mocked(authApi.login).mockResolvedValue({ accessToken: 'abc123' });
    vi.mocked(authApi.logout).mockResolvedValue(undefined);
    const setAccessTokenSpy = vi.spyOn(httpClient, 'setAccessToken');
    const user = userEvent.setup();

    render(
      <AuthProvider>
        <LogoutProbe />
      </AuthProvider>,
    );
    await user.click(screen.getByRole('button', { name: /log in/i }));
    await screen.findByText('accessToken: abc123');
    await user.click(screen.getByRole('button', { name: /log out/i }));

    expect(authApi.logout).toHaveBeenCalled();
    expect(await screen.findByText('accessToken: null')).toBeInTheDocument();
    expect(setAccessTokenSpy).toHaveBeenCalledWith(null);
  });
});
