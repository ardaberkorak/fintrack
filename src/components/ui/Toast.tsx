import { CheckCircle2, Info, AlertCircle, X } from 'lucide-react';

export interface ToastMessage {
  id: number;
  text: string;
  tone: 'success' | 'danger' | 'info';
}

interface ToastProps {
  toast: ToastMessage | null;
  onDismiss: () => void;
}

export function Toast({ toast, onDismiss }: ToastProps) {
  return (
    <div
      aria-live="polite"
      aria-atomic="true"
      className="no-print pointer-events-none fixed right-3 bottom-[126px] z-50 flex max-w-sm flex-col gap-2 sm:right-5 lg:bottom-20"
    >
      {toast && (
        <div
          key={toast.id}
          className={`pointer-events-auto flex items-center gap-3 rounded-xl border px-4 py-3 text-sm font-medium shadow-2xl backdrop-blur-md animate-reveal ${
            toast.tone === 'success'
              ? 'border-emerald-500/35 bg-slate-900/95 text-emerald-200'
              : toast.tone === 'danger'
                ? 'border-rose-500/35 bg-slate-900/95 text-rose-200'
                : 'border-sky-500/35 bg-slate-900/95 text-sky-200'
          }`}
        >
          {toast.tone === 'success' ? (
            <CheckCircle2 className="h-4.5 w-4.5 shrink-0 text-emerald-400" aria-hidden="true" />
          ) : toast.tone === 'danger' ? (
            <AlertCircle className="h-4.5 w-4.5 shrink-0 text-rose-400" aria-hidden="true" />
          ) : (
            <Info className="h-4.5 w-4.5 shrink-0 text-sky-400" aria-hidden="true" />
          )}
          <span className="flex-1 leading-snug">{toast.text}</span>
          <button
            type="button"
            onClick={onDismiss}
            aria-label="Bildirimi kapat"
            className="rounded-md p-0.5 text-slate-400 transition-colors hover:bg-slate-800 hover:text-slate-100"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      )}
    </div>
  );
}
