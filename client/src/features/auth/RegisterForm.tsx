import { CheckCircle2, UserPlus } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import ErrorMessage from '../../components/ErrorMessage';
import PageContainer from '../../components/PageContainer';
import { getErrorMessage } from '../../lib/errors';
import { register } from './auth.api';
import { useAuth } from './AuthContext';

const inputClasses =
  'w-full rounded-xl border border-slate-200 px-4 py-2.5 text-slate-900 shadow-sm transition focus:border-brand-500 focus:ring-2 focus:ring-brand-500/30';

function RegisterForm() {
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [autoLoginFailed, setAutoLoginFailed] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setError(null);
    setAutoLoginFailed(false);
    setIsSubmitting(true);

    try {
      await register({ email, password });
    } catch (err) {
      setError(getErrorMessage(err));
      setIsSubmitting(false);
      return;
    }

    // Decision T: sign the new user straight in with the credentials they just chose.
    try {
      await login(email, password);
      navigate('/events', { replace: true });
    } catch {
      // The account exists even though this login failed, so don't show it as a registration error.
      setAutoLoginFailed(true);
      setIsSubmitting(false);
    }
  }

  return (
    <PageContainer>
      <div className="mx-auto max-w-md rounded-2xl border border-slate-100 bg-white p-8 shadow-xl">
        <div className="mb-6 flex flex-col items-center gap-2 text-center">
          <span className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-500 text-white">
            <UserPlus className="h-6 w-6" aria-hidden="true" />
          </span>
          <h1 className="text-2xl font-bold text-slate-900">Create your account</h1>
          <p className="text-sm text-slate-500">Sign up to start booking event tickets.</p>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label htmlFor="register-email" className="text-sm font-medium text-slate-700">
              Email
            </label>
            <input
              id="register-email"
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className={inputClasses}
            />
          </div>

          <div className="flex flex-col gap-1.5">
            <label htmlFor="register-password" className="text-sm font-medium text-slate-700">
              Password
            </label>
            <input
              id="register-password"
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className={inputClasses}
            />
          </div>

          <button
            type="submit"
            disabled={isSubmitting}
            className="mt-2 rounded-xl bg-brand-500 px-4 py-2.5 font-semibold text-white shadow-md transition hover:bg-brand-600 disabled:cursor-not-allowed disabled:opacity-60"
          >
            {isSubmitting ? 'Registering...' : 'Register'}
          </button>

          {autoLoginFailed && (
            <p className="flex items-center gap-2 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
              <CheckCircle2 className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
              <span>
                Your account was created, but we couldn't sign you in automatically. Please{' '}
                <Link to="/login" className="font-semibold underline">
                  log in
                </Link>
                .
              </span>
            </p>
          )}
          {error && <ErrorMessage>{error}</ErrorMessage>}
        </form>
      </div>
    </PageContainer>
  );
}

export default RegisterForm;
