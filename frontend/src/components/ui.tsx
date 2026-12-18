import { useEffect, type ReactNode } from 'react';
import { AlertCircle, Inbox, Loader2, X } from 'lucide-react';
import { LABELS, type AssetCondition, type AssetStatus, type TicketPriority, type TicketStatus } from '../types';

type Tone = 'green' | 'blue' | 'amber' | 'red' | 'slate';
const DOT: Record<Tone, string> = { green: 'bg-emerald-500', blue: 'bg-sky-500', amber: 'bg-amber-500', red: 'bg-red-500', slate: 'bg-slate-400' };

function Badge({ tone, children }: { tone: Tone; children: ReactNode }) {
  return (
    <span className="inline-flex items-center gap-1.5 rounded border border-slate-200 bg-white px-1.5 py-0.5 text-xs font-medium text-slate-700">
      <span className={`h-1.5 w-1.5 rounded-full ${DOT[tone]}`} />
      {children}
    </span>
  );
}

const ASSET_TONE: Record<AssetStatus, Tone> = { Available: 'green', InUse: 'blue', UnderMaintenance: 'amber', Retired: 'slate' };
const TICKET_TONE: Record<TicketStatus, Tone> = { Open: 'red', InProgress: 'amber', Resolved: 'green' };
const COND_TONE: Record<AssetCondition, Tone> = { Good: 'green', Fair: 'amber', Poor: 'red' };
const PRIO_TONE: Record<TicketPriority, Tone> = { Low: 'slate', Medium: 'amber', High: 'red' };

export const AssetStatusBadge = ({ status }: { status: AssetStatus }) => <Badge tone={ASSET_TONE[status]}>{LABELS.assetStatus[status]}</Badge>;
export const TicketStatusBadge = ({ status }: { status: TicketStatus }) => <Badge tone={TICKET_TONE[status]}>{LABELS.ticketStatus[status]}</Badge>;
export const ConditionBadge = ({ value }: { value: AssetCondition }) => <Badge tone={COND_TONE[value]}>{LABELS.condition[value]}</Badge>;
export const PriorityBadge = ({ value }: { value: TicketPriority }) => <Badge tone={PRIO_TONE[value]}>{LABELS.priority[value]}</Badge>;

export function Field({ label, error, htmlFor, children }: { label: string; error?: string; htmlFor: string; children: ReactNode }) {
  return (
    <div>
      <label className="label" htmlFor={htmlFor}>{label}</label>
      {children}
      {error && <p className="field-error" id={`${htmlFor}-error`}><AlertCircle size={12} />{error}</p>}
    </div>
  );
}

export function Drawer({ open, title, onClose, children, footer }: { open: boolean; title: string; onClose: () => void; children: ReactNode; footer: ReactNode }) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-40 flex justify-end">
      <div className="absolute inset-0 bg-slate-900/30" onClick={onClose} />
      <aside role="dialog" aria-modal="true" aria-label={title}
        className="relative flex h-full w-full max-w-md flex-col border-l border-slate-200 bg-white">
        <div className="flex h-12 shrink-0 items-center justify-between border-b border-slate-200 px-4">
          <h2 className="text-sm font-semibold">{title}</h2>
          <button className="btn-icon" onClick={onClose} aria-label="Tutup"><X size={16} /></button>
        </div>
        <div className="flex-1 overflow-y-auto p-4">{children}</div>
        <div className="flex shrink-0 justify-end gap-2 border-t border-slate-200 p-3">{footer}</div>
      </aside>
    </div>
  );
}

export function ConfirmDialog({ open, title, message, confirmLabel, busy, onConfirm, onCancel }:
  { open: boolean; title: string; message: string; confirmLabel: string; busy?: boolean; onConfirm: () => void; onCancel: () => void }) {
  if (!open) return null;
  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      <div className="absolute inset-0 bg-slate-900/30" onClick={onCancel} />
      <div role="alertdialog" aria-modal="true" aria-label={title} className="relative w-full max-w-sm rounded-lg border border-slate-200 bg-white p-4">
        <h2 className="text-sm font-semibold">{title}</h2>
        <p className="mt-1.5 text-sm text-slate-600">{message}</p>
        <div className="mt-4 flex justify-end gap-2">
          <button className="btn-secondary" onClick={onCancel}>Batal</button>
          <button className="btn-danger" onClick={onConfirm} disabled={busy}>
            {busy && <Loader2 size={14} className="animate-spin" />}{confirmLabel}
          </button>
        </div>
      </div>
    </div>
  );
}

export function EmptyState({ title, hint, action }: { title: string; hint?: string; action?: ReactNode }) {
  return (
    <div className="flex flex-col items-center px-4 py-14 text-center">
      <Inbox size={20} className="text-slate-400" />
      <p className="mt-2 text-sm font-medium text-slate-900">{title}</p>
      {hint && <p className="mt-0.5 max-w-xs text-sm text-slate-500">{hint}</p>}
      {action && <div className="mt-3">{action}</div>}
    </div>
  );
}

export function ErrorState({ message, onRetry }: { message: string; onRetry: () => void }) {
  return (
    <div className="flex flex-col items-center px-4 py-14 text-center">
      <AlertCircle size={20} className="text-red-500" />
      <p className="mt-2 text-sm font-medium">Data gagal dimuat</p>
      <p className="mt-0.5 max-w-sm text-sm text-slate-500">{message}</p>
      <button className="btn-secondary mt-3" onClick={onRetry}>Coba lagi</button>
    </div>
  );
}

export function TableSkeleton({ rows = 6, cols = 6 }: { rows?: number; cols?: number }) {
  return (
    <div aria-busy="true" aria-label="Memuat data">
      {Array.from({ length: rows }).map((_, r) => (
        <div key={r} className="flex gap-4 border-t border-slate-100 px-3 py-3.5 first:border-t-0">
          {Array.from({ length: cols }).map((_, c) => (
            <div key={c} className="h-3 flex-1 animate-pulse rounded bg-slate-100" />
          ))}
        </div>
      ))}
    </div>
  );
}

export const fmtDate = (s: string | null) =>
  s ? new Date(s).toLocaleDateString('id-ID', { day: '2-digit', month: 'short', year: 'numeric' }) : '—';

export const ticketCode = (id: number) => `TKT-${String(id).padStart(4, '0')}`;
