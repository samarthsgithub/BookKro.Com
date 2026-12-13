import { Check, CheckCircle2, Circle, UserPlus } from 'lucide-react';
import { useState, type FormEvent } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import ErrorMessage from '../../components/ErrorMessage';
import PasswordInput from '../../components/PasswordInput';
import { getErrorMessage } from '../../lib/errors';
import { register } from './auth.api';
import AuthCard, { authButtonClasses, authInputClasses, authLabelClasses } from './AuthCard';
import { useAuth } from './AuthContext';
import { meetsAllPasswordRules, PASSWORD_RULES } from './passwordRules';
import { useDocumentTitle } from '../../hooks/useDocumentTitle';

function RegisterForm() {
  useDocumentTitle('Create account');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [autoLoginFailed, setAutoLoginFailed] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const { login } = useAuth();
  const navigate = useNavigate();

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAutoLoginFailed(false);

    if (!meetsAllPasswordRules(password)) {
      setError("Your password doesn't meet all the requirements yet.");
      return;
    }

    setError(null);
    setIsSubmitting(true);
    const trimmedEmail = email.trim();

    try {
      await register({ email: trimmedEmail, password });
    } catch (err) {
      setError(getErrorMessage(err));
      setIsSubmitting(false);
      return;
    }

    // Decision T: sign the new user straight in with the credentials they just chose.
    try {
      await login(trimmedEmail, password);
      navigate('/events', { replace: true });
    } catch {
      // The account exists even though this login failed, so don't show it as a registration error.
      setAutoLoginFailed(true);
      setIsSubmitting(false);
    }
  }

  return (
    <AuthCard
      icon={<UserPlus className="h-6 w-6" aria-hidden="true" />}
      title="Create your account"
      subtitle="Sign up to start booking tickets in seconds."
      footer={
        autoLoginFailed ? null : (
          <>
            Already have an account?{' '}
            <Link to="/login" className="font-semibold text-brand-600 hover:text-brand-700">
              Log in
            </Link>
          </>
        )
      }
    >
      <form onSubmit={handleSubmit} className="flex flex-col gap-4">
        <div className="flex flex-col gap-1.5">
          <label htmlFor="register-email" className={authLabelClasses}>
            Email
          </label>
          <input
            id="register-email"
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
          <label htmlFor="register-password" className={authLabelClasses}>
            Password
          </label>
          <PasswordInput
            id="register-password"
            autoComplete="new-password"
            required
            aria-describedby="password-rules"
            value={password}
            onChange={(event) => {
              setError(null);
              setPassword(event.target.value);
            }}
            className={authInputClasses}
          />
          <ul id="password-rules" className="mt-1 grid grid-cols-1 gap-1 sm:grid-cols-2">
            {PASSWORD_RULES.map((rule) => {
              const isMet = rule.test(password);
              return (
                <li
                  key={rule.label}
                  aria-label={`${rule.label}: ${isMet ? 'done' : 'not yet'}`}
                  className={`flex items-center gap-1.5 text-xs transition ${isMet ? 'text-emerald-600' : 'text-slate-400'}`}
                >
                  {isMet ? (
                    <Check className="h-3.5 w-3.5" aria-hidden="true" />
                  ) : (
                    <Circle className="h-3.5 w-3.5" aria-hidden="true" />
                  )}
                  {rule.label}
                </li>
              );
            })}
          </ul>
        </div>

        <button type="submit" disabled={isSubmitting} className={authButtonClasses}>
          {isSubmitting ? 'Registering...' : 'Register'}
        </button>

        {autoLoginFailed && (
          <p className="flex items-start gap-2 rounded-lg border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-800">
            <CheckCircle2 className="mt-0.5 h-4 w-4 flex-shrink-0" aria-hidden="true" />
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
    </AuthCard>
  );
}

export default RegisterForm;
