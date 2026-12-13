import { Loader2 } from 'lucide-react';

function Spinner({ label }: { label: string }) {
  return (
    <p className="flex items-center justify-center gap-2 py-12 text-slate-500">
      <Loader2 className="h-5 w-5 animate-spin text-fuchsia-600" aria-hidden="true" />
      {label}
    </p>
  );
}

export default Spinner;
