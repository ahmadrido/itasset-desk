import { createContext, useCallback, useContext, useState, type ReactNode } from 'react';
import { AlertCircle, CheckCircle2, X } from 'lucide-react';

interface ToastItem { id: number; kind: 'success' | 'error'; message: string }
interface ToastApi { success: (m: string) => void; error: (m: string) => void }

const ToastContext = createContext<ToastApi | null>(null);
let counter = 0;

export function ToastProvider({ children }: { children: ReactNode }) {
  const [items, setItems] = useState<ToastItem[]>([]);

  const dismiss = useCallback((id: number) => setItems((xs) => xs.filter((x) => x.id !== id)), []);
  const push = useCallback((kind: ToastItem['kind'], message: string) => {
    const id = ++counter;
    setItems((xs) => [...xs, { id, kind, message }]);
    setTimeout(() => dismiss(id), 5000);
  }, [dismiss]);

  const api: ToastApi = {
    success: useCallback((m) => push('success', m), [push]),
    error: useCallback((m) => push('error', m), [push]),
  };

  return (
    <ToastContext.Provider value={api}>
      {children}
      <div className="pointer-events-none fixed right-4 top-4 z-[60] flex w-80 flex-col gap-2" aria-live="polite">
        {items.map((t) => (
          <div key={t.id} role={t.kind === 'error' ? 'alert' : 'status'}
            className="pointer-events-auto flex items-start gap-2 rounded-md border border-slate-200 bg-white p-3 text-sm shadow-sm">
            {t.kind === 'error'
              ? <AlertCircle size={16} className="mt-0.5 shrink-0 text-red-600" />
              : <CheckCircle2 size={16} className="mt-0.5 shrink-0 text-emerald-600" />}
            <p className="flex-1 text-slate-800">{t.message}</p>
            <button className="text-slate-400 hover:text-slate-700" onClick={() => dismiss(t.id)} aria-label="Tutup notifikasi">
              <X size={14} />
            </button>
          </div>
        ))}
      </div>
    </ToastContext.Provider>
  );
}

export function useToast() {
  const ctx = useContext(ToastContext);
  if (!ctx) throw new Error('useToast harus dipakai di dalam ToastProvider');
  return ctx;
}
