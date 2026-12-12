import { render, screen } from '@testing-library/react';
import LoginForm from '../../../src/features/auth/LoginForm';

describe('LoginForm', () => {
  it('renders labelled email and password fields and a submit button', () => {
    render(<LoginForm />);

    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /log in/i })).toBeInTheDocument();
  });
});
