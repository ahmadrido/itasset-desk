import { useCallback, useEffect, useState } from 'react';
import { Flag, Pencil, Plus, Search, Trash2 } from 'lucide-react';
import { assetService } from '../services/assets';
import { toApiError } from '../services/api';
import { useAuth } from '../context/AuthContext';
import { useToast } from '../context/ToastContext';
import AssetFormDrawer from '../components/AssetFormDrawer';
import TicketFormDrawer from '../components/TicketFormDrawer';
import { AssetStatusBadge, ConditionBadge, ConfirmDialog, EmptyState, ErrorState, TableSkeleton } from '../components/ui';
import { ASSET_STATUSES, CATEGORIES, LABELS, type Asset, type AssetCategory, type AssetStatus } from '../types';

export default function AssetsPage() {
  const { isAdmin } = useAuth();
  const toast = useToast();

  const [assets, setAssets] = useState<Asset[] | null>(null);
  const [error, setError] = useState('');
  const [search, setSearch] = useState('');
  const [debounced, setDebounced] = useState('');
  const [status, setStatus] = useState<AssetStatus | ''>('');
  const [category, setCategory] = useState<AssetCategory | ''>('');

  const [formOpen, setFormOpen] = useState(false);
  const [editing, setEditing] = useState<Asset | null>(null);
  const [deleting, setDeleting] = useState<Asset | null>(null);
  const [deleteBusy, setDeleteBusy] = useState(false);
  const [reporting, setReporting] = useState<Asset | null>(null);

  useEffect(() => {
    const t = setTimeout(() => setDebounced(search.trim()), 300);
    return () => clearTimeout(t);
  }, [search]);

  const load = useCallback(async () => {
    setError('');
    try { setAssets(await assetService.list({ search: debounced, status, category })); }
    catch (e) { setError(toApiError(e).message); }
  }, [debounced, status, category]);
  useEffect(() => { load(); }, [load]);

  const confirmDelete = async () => {
    if (!deleting) return;
    setDeleteBusy(true);
    try {
      await assetService.remove(deleting.id);
      toast.success(`Aset ${deleting.code} dihapus.`);
      setDeleting(null); load();
    } catch (e) { toast.error(toApiError(e).message); setDeleting(null); }
    finally { setDeleteBusy(false); }
  };

  const filtered = !!(debounced || status || category);

  return (
    <div className="space-y-3">
      <div className="flex flex-wrap items-center gap-2">
        <div className="relative min-w-52 flex-1 sm:max-w-xs">
          <Search size={14} className="pointer-events-none absolute left-2.5 top-1/2 -translate-y-1/2 text-slate-400" />
          <input className="input !h-8 pl-8" placeholder="Cari kode, nama, lokasi, pengguna…" value={search} onChange={(e) => setSearch(e.target.value)} aria-label="Cari aset" />
        </div>
        <select className="input !h-8 !w-auto" value={category} onChange={(e) => setCategory(e.target.value as AssetCategory | '')} aria-label="Filter kategori">
          <option value="">Semua kategori</option>
          {CATEGORIES.map((c) => <option key={c} value={c}>{LABELS.category[c]}</option>)}
        </select>
        <select className="input !h-8 !w-auto" value={status} onChange={(e) => setStatus(e.target.value as AssetStatus | '')} aria-label="Filter status">
          <option value="">Semua status</option>
          {ASSET_STATUSES.map((s) => <option key={s} value={s}>{LABELS.assetStatus[s]}</option>)}
        </select>
        {isAdmin && (
          <button className="btn-primary ml-auto" onClick={() => { setEditing(null); setFormOpen(true); }}>
            <Plus size={14} />Tambah aset
          </button>
        )}
      </div>

      <div className="overflow-x-auto rounded-lg border border-slate-200 bg-white">
        {error ? <ErrorState message={error} onRetry={load} />
          : assets === null ? <TableSkeleton />
          : assets.length === 0 ? (
            <EmptyState
              title={filtered ? 'Tidak ada aset yang cocok' : 'Belum ada aset'}
              hint={filtered ? 'Ubah kata kunci atau filter untuk melihat hasil lain.' : isAdmin ? 'Tambahkan aset IT pertama untuk mulai mencatat.' : 'Admin belum menambahkan aset.'}
              action={filtered ? <button className="btn-secondary" onClick={() => { setSearch(''); setStatus(''); setCategory(''); }}>Reset filter</button> : undefined} />
          ) : (
            <table className="w-full min-w-[860px] border-collapse">
              <thead className="border-b border-slate-200 bg-slate-50/70">
                <tr>
                  <th className="th">Kode</th><th className="th">Aset</th><th className="th">Kategori</th>
                  <th className="th">Lokasi</th><th className="th">Pengguna</th><th className="th">Kondisi</th>
                  <th className="th">Status</th><th className="th text-right">Aksi</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-100">
                {assets.map((a) => (
                  <tr key={a.id} className="hover:bg-slate-50/60">
                    <td className="td font-medium tabular-nums text-slate-900">{a.code}</td>
                    <td className="td">
                      <p className="font-medium text-slate-900">{a.name}</p>
                      {a.brand && <p className="text-xs text-slate-500">{a.brand}</p>}
                    </td>
                    <td className="td">{LABELS.category[a.category]}</td>
                    <td className="td">{a.location}</td>
                    <td className="td">{a.assignedTo ?? <span className="text-slate-400">—</span>}</td>
                    <td className="td"><ConditionBadge value={a.condition} /></td>
                    <td className="td">
                      <div className="flex items-center gap-1.5">
                        <AssetStatusBadge status={a.status} />
                        {a.openTicketCount > 0 && <span className="text-xs tabular-nums text-slate-500" title="Tiket aktif">{a.openTicketCount} tiket</span>}
                      </div>
                    </td>
                    <td className="td">
                      <div className="flex justify-end gap-0.5">
                        <button className="btn-icon" title="Laporkan kendala" aria-label={`Laporkan kendala ${a.code}`} onClick={() => setReporting(a)}><Flag size={15} /></button>
                        {isAdmin && <>
                          <button className="btn-icon" title="Ubah" aria-label={`Ubah ${a.code}`} onClick={() => { setEditing(a); setFormOpen(true); }}><Pencil size={15} /></button>
                          <button className="btn-icon hover:!text-red-600" title="Hapus" aria-label={`Hapus ${a.code}`} onClick={() => setDeleting(a)}><Trash2 size={15} /></button>
                        </>}
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          )}
      </div>
      {assets && assets.length > 0 && <p className="text-xs tabular-nums text-slate-500">{assets.length} aset</p>}

      <AssetFormDrawer open={formOpen} asset={editing} onClose={() => setFormOpen(false)} onSaved={load} />
      <TicketFormDrawer open={!!reporting} presetAssetId={reporting?.id} onClose={() => setReporting(null)} onCreated={load} />
      <ConfirmDialog open={!!deleting} title={`Hapus aset ${deleting?.code ?? ''}?`}
        message="Aset beserta seluruh tiket maintenance terkait akan dihapus permanen." confirmLabel="Hapus aset"
        busy={deleteBusy} onConfirm={confirmDelete} onCancel={() => setDeleting(null)} />
    </div>
  );
}
