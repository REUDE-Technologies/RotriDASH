import { useState, useEffect } from 'react';
import { AlertTriangle, X, Terminal } from 'lucide-react';

export default function ErrorModal() {
  const [error, setError] = useState(null);

  useEffect(() => {
    const handler = (e) => {
      // Don't override if there's already an error, unless forced
      setError(e.detail);
    };
    
    // Also catch unhandled promise rejections
    const promiseHandler = (e) => {
      if (e.reason?.isApiError) return; // Handled by our fetch interceptor
      setError({
        title: 'Unhandled Exception',
        message: e.reason?.message || 'An unexpected error occurred in the application.',
        details: e.reason?.stack || String(e.reason)
      });
    };

    window.addEventListener('app_error', handler);
    window.addEventListener('unhandledrejection', promiseHandler);
    
    return () => {
      window.removeEventListener('app_error', handler);
      window.removeEventListener('unhandledrejection', promiseHandler);
    };
  }, []);

  if (!error) return null;

  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center bg-slate-900/60 backdrop-blur-sm p-4 animate-in fade-in duration-200">
      <div className="bg-white border-l-[5px] border-red-500 shadow-2xl max-w-2xl w-full p-8 relative flex flex-col max-h-[90vh]">
        <button 
          onClick={() => setError(null)} 
          className="absolute top-6 right-6 text-slate-400 hover:text-slate-900 transition-colors"
        >
          <X className="w-5 h-5" />
        </button>
        
        <div className="flex items-start gap-5">
          <div className="w-12 h-12 bg-red-50 text-red-600 flex items-center justify-center shrink-0 shadow-sm border border-red-100">
            <AlertTriangle className="w-6 h-6" />
          </div>
          <div className="flex-1 min-w-0">
            <h3 className="text-xl font-semibold text-slate-900 tracking-tight">
              {error.title || 'System Error'}
            </h3>
            <p className="mt-2 text-sm text-slate-600 leading-relaxed font-mono">
              {error.message || 'The application encountered an unexpected condition.'}
            </p>
          </div>
        </div>

        {error.details && (
          <div className="mt-6 flex-1 min-h-0 overflow-hidden flex flex-col border border-slate-200 bg-slate-50 relative">
            <div className="px-4 py-2 bg-slate-100 border-b border-slate-200 flex items-center gap-2">
              <Terminal className="w-4 h-4 text-slate-500" />
              <span className="font-mono text-[10px] uppercase tracking-widest font-semibold text-slate-500">Error Details / Stack Trace</span>
            </div>
            <div className="p-4 overflow-auto text-xs font-mono text-red-700 whitespace-pre-wrap break-all">
              {typeof error.details === 'object' ? JSON.stringify(error.details, null, 2) : error.details}
            </div>
          </div>
        )}

        {error.endpoint && (
           <div className="mt-4 px-4 py-3 bg-slate-50 border border-slate-200 flex flex-wrap gap-2 text-xs font-mono text-slate-600">
             <span className="font-bold text-slate-900">Endpoint:</span> {error.endpoint}
             {error.status && <><span className="ml-4 font-bold text-slate-900">Status:</span> {error.status}</>}
           </div>
        )}

        <div className="mt-8 flex justify-end shrink-0">
          <button
            onClick={() => setError(null)}
            className="px-6 py-3 bg-slate-900 text-white font-mono text-xs uppercase tracking-widest font-semibold hover:bg-slate-800 transition-colors shadow-sm"
          >
            Acknowledge & Dismiss
          </button>
        </div>
      </div>
    </div>
  );
}
