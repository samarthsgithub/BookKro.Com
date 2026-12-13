import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import { MemoryRouter, Route, Routes, useLocation, type InitialEntry } from 'react-router-dom';
import LoginForm from '../../../src/features/auth/LoginForm';
import { AuthProvider, useAuth } from '../../../src/features/auth/AuthContext';
import * as authApi from '../../../src/features/auth/auth.api';

vi.mock('../../../src/features/auth/auth.api');

function AuthProbe() {
  const { accessToken } = useAuth();
  return <p>{accessToken ?? 'none'}</p>;
}

function LocationProbe() {
  const location = useLocation();
  return <p>at: {location.pathname + location.search}</p>;
}

function renderLoginForm(initialEntry: InitialEntry = '/login') {
  return render(
    <AuthProvider>
      <MemoryRouter initialEntries={[initialEntry]}>
        <Routes>
          <Route
            path="/login"
            element={
              <>
                <LoginForm />
                <AuthProbe />
              </>
            }
          />
          <Route
            path="/events"
            element={
              <>
                <p>Events page</p>
                <AuthProbe />
                <LocationProbe />
              </>
            }
          />
        </Routes>
      </MemoryRouter>
    </AuthProvider>,
  );
}

describe('LoginForm', () => {
  it('renders labelled email and password fields and a submit button', () => {
    renderLoginForm();

    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /log in/i })).toBeInTheDocument();
  });

  it('logs in, stores the access token, and navigates to the events page', async () => {
    vi.mocked(authApi.login).mockResolvedValue({ accessToken: 'abc123' });
    const user = userEvent.setup();
    renderLoginForm();

    await user.type(screen.getByLabelText(/email/i), 'user@example.com');
    await user.type(screen.getByLabelText(/password/i), 'Str0ng!Pass');
    await user.click(screen.getByRole('button', { name: /log in/i }));

    expect(authApi.login).toHaveBeenCalledWith({ email: 'user@example.com', password: 'Str0ng!Pass' });
    expect(await screen.findByText('Events page')).toBeInTheDocument();
    expect(screen.getByText('abc123')).toBeInTheDocument();
  });

  it('returns to the page the user was sent from, keeping its query string', async () => {
    vi.mocked(authApi.login).mockResolvedValue({ accessToken: 'abc123' });
    const user = userEvent.setup();
    renderLoginForm({
      pathname: '/login',
      state: { from: { pathname: '/events', search: '?category=Music' } },
    });

    await user.type(screen.getByLabelText(/email/i), 'user@example.com');
    await user.type(screen.getByLabelText(/password/i), 'Str0ng!Pass');
    await user.click(screen.getByRole('button', { name: /log in/i }));

    expect(await screen.findByText('at: /events?category=Music')).toBeInTheDocument();
  });

  it('shows the server error message on wrong credentials', async () => {
    vi.mocked(authApi.login).mockRejectedValue({
      response: { data: { error: { code: 'INVALID_CREDENTIALS', message: 'Invalid email or password.' } } },
    });
    const user = userEvent.setup();
    renderLoginForm();

    await user.type(screen.getByLabelText(/email/i), 'user@example.com');
    await user.type(screen.getByLabelText(/password/i), 'WrongPass1!');
    await user.click(screen.getByRole('button', { name: /log in/i }));

    expect(await screen.findByText(/invalid email or password/i)).toBeInTheDocument();
  });

  it('disables the submit button and shows a loading state while submitting', async () => {
    let resolveLogin!: (value: { accessToken: string }) => void;
    vi.mocked(authApi.login).mockImplementation(
      () => new Promise((resolve) => { resolveLogin = resolve; }),
    );
    const user = userEvent.setup();
    renderLoginForm();

    await user.type(screen.getByLabelText(/email/i), 'user@example.com');
    await user.type(screen.getByLabelText(/password/i), 'Str0ng!Pass');
    await user.click(screen.getByRole('button', { name: /log in/i }));

    expect(screen.getByRole('button', { name: /logging in/i })).toBeDisabled();

    resolveLogin({ accessToken: 'abc123' });
    expect(await screen.findByText('Events page')).toBeInTheDocument();
  });

  it('links to the register page for new users', () => {
    renderLoginForm();

    expect(screen.getByRole('link', { name: /create an account/i })).toHaveAttribute('href', '/register');
  });

  it('can reveal the password being typed', async () => {
    const user = userEvent.setup();
    renderLoginForm();

    expect(screen.getByLabelText(/password/i)).toHaveAttribute('type', 'password');
    await user.click(screen.getByRole('button', { name: /^show$/i }));

    expect(screen.getByLabelText(/password/i)).toHaveAttribute('type', 'text');
    expect(screen.getByRole('button', { name: /^hide$/i })).toHaveAttribute('aria-pressed', 'true');
  });
});
