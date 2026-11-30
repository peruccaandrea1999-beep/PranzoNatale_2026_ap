import React from 'react';
import { RefreshCw } from 'lucide-react';

interface State {
  hasError: boolean;
  errorMessage: string;
}

export class ErrorBoundary extends React.Component<
  { children: React.ReactNode },
  State
> {
  constructor(props: { children: React.ReactNode }) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error: Error): State {
    return {
      hasError: true,
      errorMessage: error.message || 'Errore imprevisto dell’applicazione.',
    };
  }

  componentDidCatch(error: Error, info: React.ErrorInfo): void {
    console.error('App ErrorBoundary caught:', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-[#0b1410] text-[#f3ecdc] flex items-center justify-center p-6">
          <div className="max-w-md w-full rounded-2xl bg-[#111e18] border border-white/10 p-8 text-center">
            <p className="text-xs font-semibold tracking-widest text-[#d8b46a] mb-3">
              Pranzo del 6 dicembre
            </p>
            <h1 className="text-2xl font-medium mb-3">
              Qualcosa è andato storto
            </h1>
            <p className="text-sm text-[#98ab9f] mb-6 leading-relaxed">
              Si è verificato un errore durante il caricamento dei dati. Ricarica la pagina per riprovare.
            </p>
            <button
              type="button"
              onClick={() => window.location.reload()}
              className="inline-flex items-center justify-center gap-2 min-h-[44px] px-6 py-2.5 rounded-xl bg-[#d8b46a] text-[#1c1406] font-semibold text-sm hover:bg-[#f0d79a] transition-colors cursor-pointer"
            >
              <RefreshCw className="w-4 h-4" />
              Ricarica pagina
            </button>
          </div>
        </div>
      );
    }
    return this.props.children;
  }
}
