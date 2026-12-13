import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes } from 'react-router-dom';
import { AuthProvider, useAuth } from '../../../src/features/auth/AuthContext';
import RegisterForm from '../../../src/features/auth/RegisterForm';
import * as authApi from '../../../src/features/auth/auth.api';

vi.mock('../../../src/features/auth/auth.api');

function AuthProbe() {
  const { accessToken } = useAuth();
  return <p>token: {accessToken ?? 'none'}</p>;
}

function renderRegisterForm() {
  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={['/register']}>
        <Routes>
          <Route path="/register" element={<RegisterForm />} />
          <Route
            path="/events"
            element={
              <>
                <p>Events page</p>
                <AuthProbe />
              </>
            }
          />
        </Routes>
      </MemoryRouter>
    </AuthProvider>,
  );
}

async function fillAndSubmit(user: ReturnType<typeof userEvent.setup>, email = 'new@example.com') {
  await user.type(screen.getByLabelText(/email/i), email);
  await user.type(screen.getByLabelText(/password/i), 'Str0ng!Pass');
  await user.click(screen.getByRole('button', { name: /register/i }));
}

describe('RegisterForm', () => {
  it('renders labelled email and password fields and a submit button', () => {
    renderRegisterForm();

    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /register/i })).toBeInTheDocument();
  });

  it('registers, logs in with the same credentials, and goes to the events page', async () => {
    vi.mocked(authApi.register).mockResolvedValue({ id: '1', email: 'new@example.com' });
    vi.mocked(authApi.login).mockResolvedValue({ accessToken: 'fresh-token' });
    const user = userEvent.setup();
    renderRegisterForm();

    await fillAndSubmit(user);

    expect(authApi.register).toHaveBeenCalledWith({ email: 'new@example.com', password: 'Str0ng!Pass' });
    expect(authApi.login).toHaveBeenCalledWith({ email: 'new@example.com', password: 'Str0ng!Pass' });
    expect(await screen.findByText('Events page')).toBeInTheDocument();
    expect(screen.getByText('token: fresh-token')).toBeInTheDocument();
  });

  it('says the account was created and links to login if the automatic login fails', async () => {
    vi.mocked(authApi.register).mockResolvedValue({ id: '1', email: 'new@example.com' });
    vi.mocked(authApi.login).mockRejectedValue(new Error('network down'));
    const user = userEvent.setup();
    renderRegisterForm();

    await fillAndSubmit(user);

    expect(await screen.findByText(/account was created/i)).toBeInTheDocument();
    expect(screen.getByRole('link', { name: /log in/i })).toHaveAttribute('href', '/login');
    expect(screen.queryByText('Events page')).not.toBeInTheDocument();
  });

  it('shows the server error message when registration fails', async () => {
    vi.mocked(authApi.register).mockRejectedValue({
      response: { data: { error: { code: 'EMAIL_ALREADY_REGISTERED', message: 'This email is already registered.' } } },
    });
    const user = userEvent.setup();
    renderRegisterForm();

    await fillAndSubmit(user, 'taken@example.com');

    expect(await screen.findByText(/this email is already registered/i)).toBeInTheDocument();
    expect(authApi.login).not.toHaveBeenCalled();
  });

  it('disables the submit button and shows a loading state while submitting', async () => {
    let resolveRegister!: (value: authApi.RegisteredUser) => void;
    vi.mocked(authApi.register).mockImplementation(
      () => new Promise((resolve) => { resolveRegister = resolve; }),
    );
    vi.mocked(authApi.login).mockResolvedValue({ accessToken: 'fresh-token' });
    const user = userEvent.setup();
    renderRegisterForm();

    await fillAndSubmit(user);

    expect(screen.getByRole('button', { name: /registering/i })).toBeDisabled();

    resolveRegister({ id: '1', email: 'new@example.com' });
    expect(await screen.findByText('Events page')).toBeInTheDocument();
  });

  it('shows the password requirements and ticks them off while typing', async () => {
    const user = userEvent.setup();
    renderRegisterForm();

    expect(screen.getByLabelText('At least 8 characters: not yet')).toBeInTheDocument();
    await user.type(screen.getByLabelText(/password/i), 'abcD');

    expect(screen.getByLabelText('A lowercase letter: done')).toBeInTheDocument();
    expect(screen.getByLabelText('An uppercase letter: done')).toBeInTheDocument();
    expect(screen.getByLabelText('A number: not yet')).toBeInTheDocument();
    expect(screen.getByLabelText('A symbol: not yet')).toBeInTheDocument();
  });

  it('does not submit until the password meets every requirement', async () => {
    const user = userEvent.setup();
    renderRegisterForm();

    await user.type(screen.getByLabelText(/email/i), 'new@example.com');
    await user.type(screen.getByLabelText(/password/i), 'weakpass');
    await user.click(screen.getByRole('button', { name: /register/i }));

    expect(screen.getByText(/password doesn't meet all the requirements yet/i)).toBeInTheDocument();
    expect(authApi.register).not.toHaveBeenCalled();
  });

  it('links to the login page for existing users', () => {
    renderRegisterForm();

    expect(screen.getByRole('link', { name: /log in/i })).toHaveAttribute('href', '/login');
  });
});
