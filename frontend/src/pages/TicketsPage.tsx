import { useCallback, useEffect, useState } from 'react';
import { Plus } from 'lucide-react';
import { ticketService } from '../services/tickets';
import { toApiError } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import TicketFormDrawer from '../components/TicketFormDrawer';
import { EmptyState, ErrorState, PriorityBadge, TableSkeleton, TicketStatusBadge, fmtDate, ticketCode } from '../components/ui';
import { LABELS, TICKET_STATUSES, type Ticket, type TicketStatus } from '../types';

export default function TicketsPage() {
  const { isAdmin } = useAuth();
  const toast = useToast();
  const [tickets, setTickets] = useState<Ticket[] | null>(null);
  const [error, setError] = useState('');
  const [filter, setFilter] = useState<TicketStatus | ''>('');
  const [formOpen, setFormOpen] = useState(false);
  const [updatingId, setUpdatingId] = useState<number | null>(null);

  const load = useCallback(async () => {
    setError('');
    try { setTickets(await ticketService.list()); }
    catch (e) { setError(toApiError(e).message); }
  }, []);
  useEffect(() => { load(); }, [load]);

  const changeStatus = async (t: Ticket, status: TicketStatus) => {
    if (status === t.status) return;
    setUpdatingId(t.id);
    try {
      const updated = await ticketService.updateStatus(t.id, status);
      setTickets((xs) => xs?.map((x) => (x.id === updated.id ? updated : x)) ?? null);
      toast.success(`${ticketCode(t.id)} diubah ke ${LABELS.ticketStatus[status]}.`);
    } catch (e) { toast.error(toApiError(e).message); }
    finally { setUpdatingId(null); }
  };

  const visible = tickets?.filter((t) => !filter || t.status === filter) ?? [];
  const count = (s: TicketStatus) => tickets?.filter((t) => t.status === s).length ?? 0;

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <div className="inline-flex rounded-md border border-slate-200 bg-white p-0.5" role="group" aria-label="Filter status tiket">
          {(['', ...TICKET_STATUSES] as (TicketStatus | '')[]).map((s) => (
            <button key={s || 'all'} onClick={() => setFilter(s)}
              className={`h-7 rounded px-2.5 text-xs font-medium transition-colors ${filter === s ? 'bg-slate-900 text-white' : 'text-slate-600 hover:bg-slate-100'}`}>
              {s ? LABELS.ticketStatus[s] : 'Semua'}
              {tickets && <span className="ml-1.5 tabular-nums opacity-70">{s ? count(s) : tickets.length}</span>}
            </button>
          ))}
        </div>
        <button className="btn-primary ml-auto" onClick={() => setFormOpen(true)}><Plus size={14} />Laporkan kendala</button>
      </div>

      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
        {error ? <ErrorState message={error} onRetry={load} />
          : tickets === null ? <TableSkeleton />
          : visible.length === 0 ? (
            <EmptyState
              title={tickets.length === 0 ? 'Belum ada tiket' : 'Tidak ada tiket dengan status ini'}
              hint={tickets.length === 0 ? 'Laporkan kendala pada aset IT agar tim support dapat menindaklanjuti.' : undefined}
              action={tickets.length === 0 ? <button className="btn-primary" onClick={() => setFormOpen(true)}><Plus size={14} />Laporkan kendala</button> : undefined} />
          ) : (
            <table className="w-full min-w-[860px] border-collapse">
              <thead className="border-b border-slate-200 bg-slate-50/70">
                <tr>
                  <th className="th">Tiket</th><th className="th">Kendala</th><th className="th">Aset</th>
                  <th className="th">Pelapor</th><th className="th">Prioritas</th><th className="th">Status</th><th className="th">Dibuat</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {visible.map((t) => (
                  <tr key={t.id} className="hover:bg-slate-50/60">
                    <td className="td whitespace-nowrap font-medium tabular-nums text-slate-900">{ticketCode(t.id)}</td>
                    <td className="td max-w-xs">
                      <p className="font-medium text-slate-900">{t.title}</p>
                      <p className="line-clamp-1 text-xs text-slate-500">{t.description}</p>
                    </td>
                    <td className="td whitespace-nowrap"><span className="font-medium tabular-nums">{t.assetCode}</span><p className="text-xs text-slate-500">{t.assetName}</p></td>
                    <td className="td whitespace-nowrap">{t.reportedByName}</td>
                    <td className="td"><PriorityBadge value={t.priority} /></td>
                    <td className="td">
                      {isAdmin ? (
                        <select className="input !h-7 !w-auto !py-0 text-xs" value={t.status} disabled={updatingId === t.id}
                          onChange={(e) => changeStatus(t, e.target.value as TicketStatus)} aria-label={`Status ${ticketCode(t.id)}`}>
                          {TICKET_STATUSES.map((s) => <option key={s} value={s}>{LABELS.ticketStatus[s]}</option>)}
                        </select>
                      ) : <TicketStatusBadge status={t.status} />}
                    </td>
                    <td className="td whitespace-nowrap tabular-nums text-slate-500">{fmtDate(t.createdAt)}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
      </div>

      <TicketFormDrawer open={formOpen} onClose={() => setFormOpen(false)} onCreated={load} />
    </div>
  );
}
