import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import type { ToastItem } from '../types';

interface ToastStackProps {
  toasts: ToastItem[];
  onDismiss: (id: string) => void;
}

export function ToastStack({ toasts, onDismiss }: ToastStackProps) {
  if (toasts.length === 0) return null;

  return (
    <div
      className="fixed bottom-24 md:bottom-6 left-1/2 -translate-x-1/2 z-50 flex flex-col gap-2 w-[calc(100%-2rem)] max-w-md pointer-events-none"
      role="status"
      aria-live="polite"
    >
      {toasts.map((toast) => {
        const Icon =
          toast.variant === 'success'
            ? CheckCircle2
            : toast.variant === 'error'
              ? AlertCircle
              : Info;
        const accent =
          toast.variant === 'success'
            ? 'text-[#5fbf8a] border-[#5fbf8a]/30'
            : toast.variant === 'error'
              ? 'text-[#e5575f] border-[#e5575f]/35'
              : 'text-[#f0d79a] border-[#d8b46a]/30';

        return (
          <div
            key={toast.id}
            className={`pointer-events-auto flex items-center gap-3 px-4 py-3 rounded-xl bg-[#111e18]/95 backdrop-blur-md border ${accent} shadow-2xl`}
          >
            <Icon className="w-4 h-4 shrink-0" />
            <p className="text-sm font-medium text-[#f3ecdc] flex-1 leading-snug">
              {toast.message}
            </p>
            <button
              type="button"
              onClick={() => onDismiss(toast.id)}
              aria-label="Chiudi avviso"
              className="p-1 text-[#98ab9f] hover:text-[#f3ecdc] transition-colors cursor-pointer"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
