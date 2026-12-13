import { Compass } from 'lucide-react';
import { Link } from 'react-router-dom';
import { useDocumentTitle } from '../hooks/useDocumentTitle';

function NotFound() {
  useDocumentTitle('Page not found');

  return (
    <div className="flex min-h-[calc(100vh-14rem)] flex-col items-center justify-center gap-3 px-4 py-16 text-center">
      <Compass className="h-12 w-12 text-brand-500" aria-hidden="true" />
      <p className="text-sm font-semibold uppercase tracking-widest text-slate-400">404</p>
      <h1 className="text-3xl font-extrabold text-ink-900">Page not found</h1>
      <p className="max-w-md text-slate-500">The page you're looking for doesn't exist or has moved.</p>
      <div className="mt-4 flex gap-3">
        <Link to="/" className="rounded-lg bg-brand-500 px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-brand-600">
          Back to home
        </Link>
        <Link to="/events" className="rounded-lg px-5 py-2.5 text-sm font-semibold text-ink-900 ring-1 ring-slate-200 transition hover:bg-white">
          Browse events
        </Link>
      </div>
    </div>
  );
}

export default NotFound;
