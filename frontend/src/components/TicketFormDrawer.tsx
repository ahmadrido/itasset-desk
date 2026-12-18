import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Drawer, Field } from './ui';
import { assetService } from '../services/assets';
import { ticketService } from '../services/tickets';
import { toApiError } from '../services/api';
import { useToast } from '../context/ToastContext';
import { LABELS, PRIORITIES, type Asset, type TicketPriority } from '../types';

interface Props { open: boolean; presetAssetId?: number | null; onClose: () => void; onCreated: () => void }

export default function TicketFormDrawer({ open, presetAssetId, onClose, onCreated }: Props) {
  const toast = useToast();
  const [assets, setAssets] = useState<Asset[]>([]);
  const [assetId, setAssetId] = useState('');
  const [title, setTitle] = useState('');
  const [description, setDescription] = useState('');
  const [priority, setPriority] = useState<TicketPriority | ''>('Medium');
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    setAssetId(presetAssetId ? String(presetAssetId) : '');
    setTitle(''); setDescription(''); setPriority('Medium'); setErrors({}); setFormError('');
    assetService.list().then(setAssets).catch((e) => toast.error(toApiError(e).message));
  }, [open, presetAssetId]); // eslint-disable-line react-hooks/exhaustive-deps

  const submit = async () => {
    setBusy(true); setErrors({}); setFormError('');
    try {
      await ticketService.create({ assetId: Number(assetId) || 0, title, description, priority });
      toast.success('Tiket berhasil dibuat.');
      onCreated(); onClose();
    } catch (e) {
      const err = toApiError(e);
      setErrors(err.fieldErrors);
      if (Object.keys(err.fieldErrors).length) setFormError('Periksa kembali isian yang ditandai.');
      else toast.error(err.message);
    } finally { setBusy(false); }
  };

  return (
    <Drawer open={open} title="Laporkan kendala" onClose={onClose}
      footer={<>
        <button className="btn-secondary" onClick={onClose}>Batal</button>
        <button className="btn-primary" onClick={submit} disabled={busy}>{busy && <Loader2 size={14} className="animate-spin" />}Kirim laporan</button>
      </>}>
      <div className="space-y-3">
        {formError && <p role="alert" className="rounded-md border border-red-200 bg-red-50 p-2.5 text-sm text-red-700">{formError}</p>}
        <Field label="Aset" htmlFor="t-asset" error={errors.assetId}>
          <select id="t-asset" className="input" value={assetId} onChange={(e) => setAssetId(e.target.value)} aria-invalid={!!errors.assetId}>
            <option value="">Pilih aset…</option>
            {assets.map((a) => <option key={a.id} value={a.id}>{a.code} — {a.name} ({a.location})</option>)}
          </select>
        </Field>
        <Field label="Judul kendala" htmlFor="t-title" error={errors.title}>
          <input id="t-title" className="input" value={title} onChange={(e) => setTitle(e.target.value)} aria-invalid={!!errors.title} placeholder="Contoh: Layar berkedip" />
        </Field>
        <Field label="Deskripsi" htmlFor="t-desc" error={errors.description}>
          <textarea id="t-desc" rows={5} className="input" value={description} onChange={(e) => setDescription(e.target.value)} aria-invalid={!!errors.description} placeholder="Jelaskan apa yang terjadi dan sejak kapan." />
        </Field>
        <Field label="Prioritas" htmlFor="t-prio" error={errors.priority}>
          <select id="t-prio" className="input" value={priority} onChange={(e) => setPriority(e.target.value as TicketPriority)} aria-invalid={!!errors.priority}>
            {PRIORITIES.map((p) => <option key={p} value={p}>{LABELS.priority[p]}</option>)}
          </select>
        </Field>
      </div>
    </Drawer>
  );
}
