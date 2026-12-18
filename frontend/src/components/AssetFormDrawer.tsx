import { useEffect, useState } from 'react';
import { Loader2 } from 'lucide-react';
import { Drawer, Field } from './ui';
import { assetService } from '../services/assets';
import { toApiError } from '../services/api';
import { useToast } from '../context/ToastContext';
import { ASSET_STATUSES, CATEGORIES, CONDITIONS, LABELS, type Asset, type AssetPayload } from '../types';

const EMPTY: AssetPayload = {
  code: '', name: '', category: '', brand: '', location: '', status: 'Available',
  condition: 'Good', assignedTo: '', purchaseDate: '', notes: '',
};

interface Props { open: boolean; asset: Asset | null; onClose: () => void; onSaved: () => void }

export default function AssetFormDrawer({ open, asset, onClose, onSaved }: Props) {
  const toast = useToast();
  const [form, setForm] = useState<AssetPayload>(EMPTY);
  const [errors, setErrors] = useState<Record<string, string>>({});
  const [formError, setFormError] = useState('');
  const [busy, setBusy] = useState(false);

  useEffect(() => {
    if (!open) return;
    setErrors({}); setFormError('');
    setForm(asset ? {
      code: asset.code, name: asset.name, category: asset.category, brand: asset.brand ?? '',
      location: asset.location, status: asset.status, condition: asset.condition,
      assignedTo: asset.assignedTo ?? '', purchaseDate: asset.purchaseDate ?? '', notes: asset.notes ?? '',
    } : EMPTY);
  }, [open, asset]);

  const set = <K extends keyof AssetPayload>(k: K, v: AssetPayload[K]) => setForm((f) => ({ ...f, [k]: v }));

  const submit = async () => {
    setBusy(true); setErrors({}); setFormError('');
    const payload: AssetPayload = {
      ...form,
      brand: form.brand || null, assignedTo: form.assignedTo || null,
      purchaseDate: form.purchaseDate || null, notes: form.notes || null,
    };
    try {
      if (asset) await assetService.update(asset.id, payload); else await assetService.create(payload);
      toast.success(asset ? 'Aset berhasil diperbarui.' : 'Aset berhasil ditambahkan.');
      onSaved(); onClose();
    } catch (e) {
      const err = toApiError(e);
      setErrors(err.fieldErrors);
      if (Object.keys(err.fieldErrors).length) setFormError('Periksa kembali isian yang ditandai.');
      else toast.error(err.message);
    } finally { setBusy(false); }
  };

  const text = (id: keyof AssetPayload, label: string, placeholder?: string) => (
    <Field label={label} htmlFor={`a-${id}`} error={errors[id]}>
      <input id={`a-${id}`} className="input" placeholder={placeholder} value={(form[id] as string) ?? ''} onChange={(e) => set(id, e.target.value as never)} aria-invalid={!!errors[id]} />
    </Field>
  );

  return (
    <Drawer open={open} title={asset ? `Ubah aset ${asset.code}` : 'Tambah aset'} onClose={onClose}
      footer={<>
        <button className="btn-secondary" onClick={onClose}>Batal</button>
        <button className="btn-primary" onClick={submit} disabled={busy}>{busy && <Loader2 size={14} className="animate-spin" />}Simpan</button>
      </>}>
      <div className="space-y-3">
        {formError && <p role="alert" className="rounded-md border border-red-200 bg-red-50 p-2.5 text-sm text-red-700">{formError}</p>}
        <div className="grid grid-cols-2 gap-3">
          {text('code', 'Kode aset', 'LPT-010')}
          <Field label="Kategori" htmlFor="a-category" error={errors.category}>
            <select id="a-category" className="input" value={form.category} onChange={(e) => set('category', e.target.value as AssetPayload['category'])} aria-invalid={!!errors.category}>
              <option value="">Pilih…</option>
              {CATEGORIES.map((c) => <option key={c} value={c}>{LABELS.category[c]}</option>)}
            </select>
          </Field>
        </div>
        {text('name', 'Nama / model', 'ThinkPad T14')}
        <div className="grid grid-cols-2 gap-3">
          {text('brand', 'Merek', 'Lenovo')}
          {text('location', 'Lokasi', 'Ruang Server')}
        </div>
        <div className="grid grid-cols-2 gap-3">
          <Field label="Status" htmlFor="a-status" error={errors.status}>
            <select id="a-status" className="input" value={form.status} onChange={(e) => set('status', e.target.value as AssetPayload['status'])} aria-invalid={!!errors.status}>
              {ASSET_STATUSES.map((s) => <option key={s} value={s}>{LABELS.assetStatus[s]}</option>)}
            </select>
          </Field>
          <Field label="Kondisi" htmlFor="a-condition" error={errors.condition}>
            <select id="a-condition" className="input" value={form.condition} onChange={(e) => set('condition', e.target.value as AssetPayload['condition'])} aria-invalid={!!errors.condition}>
              {CONDITIONS.map((c) => <option key={c} value={c}>{LABELS.condition[c]}</option>)}
            </select>
          </Field>
        </div>
        {text('assignedTo', 'Ditugaskan ke')}
        <Field label="Tanggal pembelian" htmlFor="a-purchaseDate" error={errors.purchaseDate}>
          <input id="a-purchaseDate" type="date" className="input tabular-nums" value={form.purchaseDate ?? ''} onChange={(e) => set('purchaseDate', e.target.value)} aria-invalid={!!errors.purchaseDate} />
        </Field>
        <Field label="Catatan" htmlFor="a-notes" error={errors.notes}>
          <textarea id="a-notes" rows={3} className="input" value={form.notes ?? ''} onChange={(e) => set('notes', e.target.value)} aria-invalid={!!errors.notes} />
        </Field>
      </div>
    </Drawer>
  );
}
