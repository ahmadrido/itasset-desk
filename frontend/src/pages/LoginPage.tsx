import { useState, type FormEvent } from 'react';
import { Navigate, useLocation, useNavigate } from 'react-router-dom';
import { AlertCircle, Boxes, Loader2 } from 'lucide-react';
import { useAuth } from '../context/AuthContext';
import { toApiError } from '../services/api';
import { Field } from '../components/ui';

export default function LoginPage() {
  const { user, login, register } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const from = (location.state as { from?: string } | null)?.from ?? '/';

  const [mode, setMode] = useState<'login' | 'register'>('login');
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [busy, setBusy] = useState(false);
  const [formError, setFormError] = useState('');
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});

  if (user) return <Navigate to={from} replace />;

  const submit = async (e: FormEvent) => {
    e.preventDefault();
    setBusy(true); setFormError(''); setFieldErrors({});
    try {
      if (mode === 'login') await login(email, password);
      else await register(fullName, email, password);
      navigate(from, { replace: true });
    } catch (err) {
      const apiErr = toApiError(err);
      setFieldErrors(apiErr.fieldErrors);
      setFormError(apiErr.message);
    } finally { setBusy(false); }
  };

  const fill = (e: string, p: string) => { setMode('login'); setEmail(e); setPassword(p); setFormError(''); setFieldErrors({}); };

  return (
    <div className="flex min-h-screen items-center justify-center p-4">
      <div className="w-full max-w-sm">
        <div className="mb-6 flex items-center gap-2">
          <span className="flex h-7 w-7 items-center justify-center rounded-md bg-slate-900 text-white"><Boxes size={16} /></span>
          <span className="text-base font-semibold">IT Asset &amp; Maintenance Desk</span>
        </div>

        <div className="rounded-lg border border-slate-200 bg-white p-5">
          <h1 className="text-base font-semibold">{mode === 'login' ? 'Masuk ke akun Anda' : 'Buat akun staff'}</h1>
          <p className="mt-0.5 text-sm text-slate-500">
            {mode === 'login' ? 'Gunakan email dan password yang terdaftar.' : 'Akun baru otomatis berperan sebagai Staff.'}
          </p>

          <form onSubmit={submit} noValidate className="mt-4 space-y-3">
            {formError && (
              <div role="alert" className="flex items-start gap-2 rounded-md border border-red-200 bg-red-50 p-2.5 text-sm text-red-700">
                <AlertCircle size={16} className="mt-0.5 shrink-0" />{formError}
              </div>
            )}
            {mode === 'register' && (
              <Field label="Nama lengkap" htmlFor="fullName" error={fieldErrors.fullName}>
                <input id="fullName" className="input" value={fullName} onChange={(e) => setFullName(e.target.value)} aria-invalid={!!fieldErrors.fullName} />
              </Field>
            )}
            <Field label="Email" htmlFor="email" error={fieldErrors.email}>
              <input id="email" type="email" autoComplete="username" className="input" value={email} onChange={(e) => setEmail(e.target.value)} aria-invalid={!!fieldErrors.email} />
            </Field>
            <Field label="Password" htmlFor="password" error={fieldErrors.password}>
              <input id="password" type="password" autoComplete={mode === 'login' ? 'current-password' : 'new-password'} className="input" value={password} onChange={(e) => setPassword(e.target.value)} aria-invalid={!!fieldErrors.password} />
            </Field>
            <button type="submit" className="btn-primary h-9 w-full" disabled={busy}>
              {busy && <Loader2 size={14} className="animate-spin" />}
              {mode === 'login' ? 'Masuk' : 'Daftar'}
            </button>
          </form>

          <p className="mt-4 text-center text-sm text-slate-500">
            {mode === 'login' ? 'Belum punya akun?' : 'Sudah punya akun?'}{' '}
            <button className="font-medium text-slate-900 underline underline-offset-2" onClick={() => { setMode(mode === 'login' ? 'register' : 'login'); setFormError(''); setFieldErrors({}); }}>
              {mode === 'login' ? 'Daftar' : 'Masuk'}
            </button>
          </p>
        </div>

        <div className="mt-4 rounded-lg border border-dashed border-slate-300 p-3 text-xs text-slate-500">
          <p className="mb-1.5 font-medium text-slate-700">Akun demo</p>
          <div className="flex gap-2">
            <button className="btn-secondary h-7 flex-1 text-xs" onClick={() => fill('admin@itdesk.local', 'Admin123!')}>Isi sebagai Admin</button>
            <button className="btn-secondary h-7 flex-1 text-xs" onClick={() => fill('staff@itdesk.local', 'Staff123!')}>Isi sebagai Staff</button>
          </div>
        </div>
      </div>
    </div>
  );
}
