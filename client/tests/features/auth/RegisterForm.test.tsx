import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';
import RegisterForm from '../../../src/features/auth/RegisterForm';
import * as authApi from '../../../src/features/auth/auth.api';

vi.mock('../../../src/features/auth/auth.api');

describe('RegisterForm', () => {
  it('renders labelled email and password fields and a submit button', () => {
    render(<RegisterForm />);

    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /register/i })).toBeInTheDocument();
  });

  it('calls the register API and shows a success message on valid submit', async () => {
    vi.mocked(authApi.register).mockResolvedValue({ id: '1', email: 'new@example.com' });
    const user = userEvent.setup();
    render(<RegisterForm />);

    await user.type(screen.getByLabelText(/email/i), 'new@example.com');
    await user.type(screen.getByLabelText(/password/i), 'Str0ng!Pass');
    await user.click(screen.getByRole('button', { name: /register/i }));

    expect(authApi.register).toHaveBeenCalledWith({ email: 'new@example.com', password: 'Str0ng!Pass' });
    expect(await screen.findByText(/registration successful/i)).toBeInTheDocument();
  });

  it('shows the server error message when registration fails', async () => {
    vi.mocked(authApi.register).mockRejectedValue({
      response: { data: { error: { code: 'EMAIL_ALREADY_REGISTERED', message: 'This email is already registered.' } } },
    });
    const user = userEvent.setup();
    render(<RegisterForm />);

    await user.type(screen.getByLabelText(/email/i), 'taken@example.com');
    await user.type(screen.getByLabelText(/password/i), 'Str0ng!Pass');
    await user.click(screen.getByRole('button', { name: /register/i }));

    expect(await screen.findByText(/this email is already registered/i)).toBeInTheDocument();
  });

  it('disables the submit button and shows a loading state while submitting', async () => {
    let resolveRegister!: (value: authApi.RegisteredUser) => void;
    vi.mocked(authApi.register).mockImplementation(
      () => new Promise((resolve) => { resolveRegister = resolve; }),
    );
    const user = userEvent.setup();
    render(<RegisterForm />);

    await user.type(screen.getByLabelText(/email/i), 'new@example.com');
    await user.type(screen.getByLabelText(/password/i), 'Str0ng!Pass');
    await user.click(screen.getByRole('button', { name: /register/i }));

    expect(screen.getByRole('button', { name: /registering/i })).toBeDisabled();

    resolveRegister({ id: '1', email: 'new@example.com' });
    expect(await screen.findByText(/registration successful/i)).toBeInTheDocument();
  });
});
