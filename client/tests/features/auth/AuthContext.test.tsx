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
});
