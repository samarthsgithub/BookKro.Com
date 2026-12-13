import { AlertCircle } from 'lucide-react';

function ErrorMessage({ children }: { children: string }) {
  return (
    <p
      role="alert"
      className="flex items-center gap-2 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700"
    >
      <AlertCircle className="h-4 w-4 flex-shrink-0" aria-hidden="true" />
      {children}
    </p>
  );
}

export default ErrorMessage;
