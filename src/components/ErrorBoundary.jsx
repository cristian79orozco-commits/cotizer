import React from 'react';
import { AlertTriangle, RotateCcw, RefreshCw } from 'lucide-react';

export default class ErrorBoundary extends React.Component {
  constructor(props) {
    super(props);
    this.state = { hasError: false, errorMessage: '' };
  }

  static getDerivedStateFromError(error) {
    return {
      hasError: true,
      errorMessage: error?.message || 'Error inesperado en la interfaz del CRM.',
    };
  }

  componentDidCatch(error, info) {
    console.error('[MechFlow ErrorBoundary]', error, info);
  }

  render() {
    if (this.state.hasError) {
      return (
        <div className="min-h-screen bg-slate-50 flex items-center justify-center p-6">
          <div className="bg-white border border-slate-200 rounded-2xl max-w-md w-full p-6 shadow-sm space-y-4 text-center">
            <span className="h-12 w-12 rounded-2xl bg-rose-50 border border-rose-200 text-rose-600 flex items-center justify-center mx-auto">
              <AlertTriangle className="h-6 w-6" />
            </span>
            <div>
              <h1 className="text-base font-semibold text-slate-900">
                Se detectó un fallo en la vista del CRM
              </h1>
              <p className="text-xs text-slate-500 mt-1">
                Tus datos locales están protegidos. Puedes recargar la ventana o restablecer si algún registro quedó corrupto.
              </p>
              {this.state.errorMessage && (
                <p className="mt-2 p-2 rounded-lg bg-slate-100 text-[11px] font-mono text-slate-700 break-words">
                  {this.state.errorMessage}
                </p>
              )}
            </div>
            <div className="flex items-center justify-center gap-2 pt-2">
              <button
                onClick={() => window.location.reload()}
                className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-indigo-600 hover:bg-indigo-700 text-white text-xs font-semibold"
              >
                <RefreshCw className="h-3.5 w-3.5" /> Recargar CRM
              </button>
              <button
                onClick={() => {
                  try {
                    localStorage.removeItem('mechflow_cnc_crm_state_v1');
                  } catch {
                    // ignore
                  }
                  window.location.reload();
                }}
                className="inline-flex items-center gap-1.5 px-3 py-2 rounded-xl border border-rose-200 hover:bg-rose-50 text-rose-700 text-xs font-medium"
              >
                <RotateCcw className="h-3.5 w-3.5" /> Restaurar Fábrica
              </button>
            </div>
          </div>
        </div>
      );
    }

    return this.props.children;
  }
}
