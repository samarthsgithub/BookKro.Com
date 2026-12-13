import { Eye, EyeOff } from 'lucide-react';
import { useState, type InputHTMLAttributes } from 'react';

type PasswordInputProps = Omit<InputHTMLAttributes<HTMLInputElement>, 'type'> & { id: string };

/** Password field with a Show/Hide toggle. The toggle is a pressed-state button, not part of the field's label. */
function PasswordInput({ className = '', ...inputProps }: PasswordInputProps) {
  const [isVisible, setIsVisible] = useState(false);

  return (
    <div className="relative">
      <input {...inputProps} type={isVisible ? 'text' : 'password'} className={`${className} pr-16`} />
      <button
        type="button"
        aria-pressed={isVisible}
        aria-controls={inputProps.id}
        onClick={() => setIsVisible((visible) => !visible)}
        className="absolute inset-y-0 right-0 flex items-center gap-1 rounded-r-lg px-3 text-xs font-semibold text-slate-500 transition hover:text-ink-900"
      >
        {isVisible ? <EyeOff className="h-4 w-4" aria-hidden="true" /> : <Eye className="h-4 w-4" aria-hidden="true" />}
        {isVisible ? 'Hide' : 'Show'}
      </button>
    </div>
  );
}

export default PasswordInput;
