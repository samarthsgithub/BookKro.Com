import type { ReactNode } from 'react';

/** Shared frame for the login and register pages. */
function AuthCard({
  icon,
  title,
  subtitle,
  footer,
  children,
}: {
  icon: ReactNode;
  title: string;
  subtitle: string;
  footer: ReactNode;
  children: ReactNode;
}) {
  return (
    <div className="flex min-h-[calc(100vh-14rem)] items-center justify-center px-4 py-12">
      <div className="w-full max-w-md">
        <div className="rounded-2xl bg-white p-6 shadow-xl ring-1 ring-black/5 sm:p-8">
          <div className="mb-6 flex flex-col items-center gap-2 text-center">
            <span className="flex h-12 w-12 items-center justify-center rounded-full bg-brand-500 text-white shadow-lg shadow-brand-500/30">
              {icon}
            </span>
            <h1 className="text-2xl font-bold text-ink-900">{title}</h1>
            <p className="text-sm text-slate-500">{subtitle}</p>
          </div>
          {children}
        </div>
        <p className="mt-6 text-center text-sm text-slate-600">{footer}</p>
      </div>
    </div>
  );
}

export const authInputClasses =
  'w-full rounded-lg border border-slate-200 bg-white px-4 py-2.5 text-ink-900 shadow-sm transition placeholder:text-slate-400 focus:border-brand-500 focus:ring-2 focus:ring-brand-500/30';
export const authLabelClasses = 'text-sm font-medium text-slate-700';
export const authButtonClasses =
  'mt-2 rounded-lg bg-brand-500 px-4 py-2.5 font-semibold text-white shadow-md shadow-brand-500/20 transition hover:bg-brand-600 disabled:cursor-wait disabled:opacity-60';

export default AuthCard;
