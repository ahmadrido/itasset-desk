import { useCallback, useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { AlertTriangle, Boxes, CircleDot, Wrench } from 'lucide-react';
import { assetService } from '../services/assets';
import { ticketService } from '../services/tickets';
import { toApiError } from '../services/api';
import { ASSET_STATUSES, LABELS, type Asset, type AssetStatus, type Ticket } from '../types';
import { ErrorState, PriorityBadge, TableSkeleton, TicketStatusBadge, fmtDate, ticketCode } from '../components/ui';
import { useAuth } from '../context/AuthContext';

const STATUS_BAR: Record<AssetStatus, string> = {
  Available: 'bg-emerald-500 group-hover:bg-emerald-400',
  InUse: 'bg-sky-500 group-hover:bg-sky-400',
  UnderMaintenance: 'bg-amber-500 group-hover:bg-amber-400',
  Retired: 'bg-slate-400 group-hover:bg-slate-500',
};

export default function DashboardPage() {
  const { user } = useAuth();
  const [assets, setAssets] = useState<Asset[] | null>(null);
  const [tickets, setTickets] = useState<Ticket[] | null>(null);
  const [error, setError] = useState('');

  const load = useCallback(async () => {
    setError('');
    try {
      const [a, t] = await Promise.all([assetService.list(), ticketService.list()]);
      setAssets(a); setTickets(t);
    } catch (e) { setError(toApiError(e).message); }
  }, []);
  useEffect(() => { load(); }, [load]);

  if (error) return <div className="rounded-lg border border-slate-200 bg-white"><ErrorState message={error} onRetry={load} /></div>;
  if (!assets || !tickets) return <div className="rounded-lg border border-slate-200 bg-white"><TableSkeleton rows={5} cols={4} /></div>;

  const openTickets = tickets.filter((t) => t.status !== 'Resolved');
  const highOpen = openTickets.filter((t) => t.priority === 'High').length;
  const tiles = [
    { label: 'Total aset', value: assets.length, icon: Boxes },
    { label: 'Dalam perbaikan', value: assets.filter((a) => a.status === 'UnderMaintenance').length, icon: Wrench },
    { label: 'Tiket aktif', value: openTickets.length, icon: CircleDot },
    { label: 'Prioritas tinggi aktif', value: highOpen, icon: AlertTriangle },
  ];

  return (
    <div className="space-y-4">
      <p className="text-sm text-slate-500">
        Halo, {user?.fullName}. {user?.role === 'Admin' ? 'Berikut kondisi seluruh aset dan tiket.' : 'Berikut aset dan tiket yang Anda laporkan.'}
      </p>

      <div className="grid grid-cols-2 gap-3 lg:grid-cols-4">
        {tiles.map(({ label, value, icon: Icon }) => (
          <div key={label} className="rounded-lg border border-slate-200 bg-white p-3.5">
            <div className="flex items-center justify-between text-slate-500">
              <span className="text-xs font-medium">{label}</span><Icon size={14} />
            </div>
            <p className="mt-1.5 text-2xl font-semibold tabular-nums">{value}</p>
          </div>
        ))}
      </div>

      <div className="grid gap-4 lg:grid-cols-5">
        <section className="rounded-lg border border-slate-200 bg-white lg:col-span-2">
          <div className="border-b border-slate-200 px-4 py-2.5 text-sm font-semibold">Aset berdasarkan status</div>
          <ul className="space-y-3 p-4">
            {ASSET_STATUSES.map((s) => {
              const n = assets.filter((a) => a.status === s).length;
              const pct = assets.length ? (n / assets.length) * 100 : 0;
              return (
                <li key={s} className="group">
                  <div className="mb-1 flex justify-between text-xs">
                    <span className="text-slate-600">{LABELS.assetStatus[s]}</span>
                    <span className="font-medium tabular-nums">{n}</span>
                  </div>
                  <div
                    className="h-1.5 overflow-hidden rounded-full bg-slate-100 transition-all duration-200 group-hover:h-2.5 group-hover:bg-slate-200"
                    role="meter"
                    aria-label={LABELS.assetStatus[s]}
                    aria-valuenow={n}
                    aria-valuemin={0}
                    aria-valuemax={assets.length}
                    title={`${LABELS.assetStatus[s]}: ${n} (${Math.round(pct)}%)`}
                  >
                    <div className={`h-full rounded-full transition-colors duration-200 ${STATUS_BAR[s]}`} style={{ width: `${pct}%` }} />
                  </div>
                </li>
              );
            })}
          </ul>
        </section>

        <section className="rounded-lg border border-slate-200 bg-white lg:col-span-3">
          <div className="flex items-center justify-between border-b border-slate-200 px-4 py-2.5">
            <span className="text-sm font-semibold">Tiket terbaru</span>
            <Link to="/tickets" className="text-xs font-medium text-slate-600 underline underline-offset-2 hover:text-slate-900">Lihat semua</Link>
          </div>
          {tickets.length === 0 ? (
            <p className="p-4 text-sm text-slate-500">Belum ada tiket.</p>
          ) : (
            <ul className="divide-y divide-slate-100">
              {tickets.slice(0, 5).map((t) => (
                <li key={t.id} className="flex items-center justify-between gap-3 px-4 py-2.5">
                  <div className="min-w-0">
                    <p className="truncate text-sm font-medium">{t.title}</p>
                    <p className="truncate text-xs text-slate-500">
                      <span className="tabular-nums">{ticketCode(t.id)}</span> • {t.assetCode} • {fmtDate(t.createdAt)}
                    </p>
                  </div>
                  <div className="flex shrink-0 items-center gap-1.5"><PriorityBadge value={t.priority} /><TicketStatusBadge status={t.status} /></div>
                </li>
              ))}
            </ul>
          )}
        </section>
      </div>
    </div>
  );
}
