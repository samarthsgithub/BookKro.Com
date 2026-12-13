import { LogIn } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link, useLocation, useNavigate, type Location } from 'react-router-dom';
import ErrorMessage from '../../components/ErrorMessage';
import PasswordInput from '../../components/PasswordInput';
import { getErrorMessage } from '../../lib/errors';
import AuthCard, { authButtonClasses, authInputClasses, authLabelClasses } from './AuthCard';
import { useAuth } from './AuthContext';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';

function LoginForm() {
  useDocumentTitle('Log in');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  // Set by RequireAuth when it redirects a logged-out visitor here.
  const from = (location.state as { from?: Location } | null)?.from;

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setIsSubmitting(true);
    try {
      await login(email.trim(), password);
      navigate(from ? from.pathname + from.search : '/events', { replace: true });
    } catch (err) {
      setError(getErrorMessage(err));
      setIsSubmitting(false);
    }
  }

  return (
    <AuthCard
      icon={<LogIn className="h-6 w-6" aria-hidden="true" />}
      title="Welcome back"
      subtitle="Log in to book tickets and manage your bookings."
      footer={
        <>
          New to Ticketly?{' '}
          <Link to="/register" className="font-semibold text-brand-600 hover:text-brand-700">
            Create an account
          </Link>
        </>
      }
    >
      {from && (
        <p className="mb-4 rounded-lg bg-brand-50 px-4 py-3 text-center text-sm text-brand-700">
          Log in to continue. We'll take you straight back.
        </p>
      )}
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="login-email" className={authLabelClasses}>
            Email
          </label>
          <input
            id="login-email"
            type="email"
            autoComplete="email"
            required
            autoFocus
            placeholder="you@example.com"
            value={email}
            onChange={(event) => setEmail(event.target.value)}
            className={authInputClasses}
          />
        </div>

        <div className="flex flex-col gap-1.5">
          <label htmlFor="login-password" className={authLabelClasses}>
            Password
          </label>
          <PasswordInput
            id="login-password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            className={authInputClasses}
          />
        </div>

        <button type="submit" disabled={isSubmitting} className={authButtonClasses}>
          {isSubmitting ? 'Logging in...' : 'Log in'}
        </button>

        {error && <ErrorMessage>{error}</ErrorMessage>}
      </form>
    </AuthCard>
  );
}

export default LoginForm;
