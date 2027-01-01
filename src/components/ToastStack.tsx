import { X, CheckCircle2, AlertTriangle, Info, XCircle } from 'lucide-react';
import { useAquaPulse } from '../context/AquaPulseContext';

export function ToastStack() {
  const { toasts, dismissToast } = useAquaPulse();
  if (toasts.length === 0) return null;

  return (
    <div className="fixed bottom-4 right-4 z-[9999] flex flex-col gap-2 max-w-sm w-full pointer-events-none px-4 sm:px-0">
      {toasts.map((t) => {
        const cls =
          t.tone === 'critical'
            ? 'bg-red-950 border-red-700 text-white'
            : t.tone === 'warning'
            ? 'bg-amber-950 border-amber-700 text-white'
            : t.tone === 'success'
            ? 'bg-emerald-950 border-emerald-700 text-white'
            : 'bg-[#0b1628] border-slate-700 text-white';
        const Icon =
          t.tone === 'critical' ? XCircle : t.tone === 'warning' ? AlertTriangle : t.tone === 'success' ? CheckCircle2 : Info;

        return (
          <div
            key={t.id}
            className={`pointer-events-auto flex items-start gap-2.5 p-3 rounded-lg border shadow-lg text-xs transition-all ${cls}`}
          >
            <Icon className="w-4 h-4 shrink-0 mt-0.5 text-teal-300" />
            <div className="flex-1 min-w-0">
              <div className="font-semibold">{t.title}</div>
              {t.detail && <div className="text-slate-300 mt-0.5">{t.detail}</div>}
            </div>
            <button
              onClick={() => dismissToast(t.id)}
              className="text-slate-400 hover:text-white cursor-pointer"
              aria-label="Dismiss notification"
            >
              <X className="w-3.5 h-3.5" />
            </button>
          </div>
        );
      })}
    </div>
  );
}
