import { render, screen } from '@testing-library/react';
import RegisterForm from '../../../src/features/auth/RegisterForm';

describe('RegisterForm', () => {
  it('renders labelled email and password fields and a submit button', () => {
    render(<RegisterForm />);

    expect(screen.getByLabelText(/email/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/password/i)).toBeInTheDocument();
    expect(screen.getByRole('button', { name: /register/i })).toBeInTheDocument();
  });
});
