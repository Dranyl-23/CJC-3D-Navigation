import { ArrowLeft, CheckCircle2, Lock, Server, ShieldAlert } from 'lucide-react';
import { useEffect, useState, type FormEvent } from 'react';
import { AdminApiClient } from './adminApiClient';
import { useAdminStore } from './useAdminStore';

interface AdminLoginViewProps {
  onBackToMap: () => void;
}

export function AdminLoginView({ onBackToMap }: AdminLoginViewProps) {
  const apiBaseUrl = useAdminStore((s) => s.apiBaseUrl);
  const setApiBaseUrl = useAdminStore((s) => s.setApiBaseUrl);
  const login = useAdminStore((s) => s.login);
  const authLoading = useAdminStore((s) => s.authLoading);
  const authError = useAdminStore((s) => s.authError);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [urlInput, setUrlInput] = useState(apiBaseUrl);
  const [healthStatus, setHealthStatus] = useState<'checking' | 'online' | 'offline'>('checking');

  useEffect(() => {
    let active = true;
    setHealthStatus('checking');
    const client = new AdminApiClient(apiBaseUrl, null);
    client
      .checkHealth()
      .then((res) => {
        if (active) setHealthStatus(res.status === 'ok' ? 'online' : 'offline');
      })
      .catch(() => {
        if (active) setHealthStatus('offline');
      });
    return () => {
      active = false;
    };
  }, [apiBaseUrl]);

  const handleSubmit = async (e: FormEvent) => {
    e.preventDefault();
    if (urlInput.trim() !== apiBaseUrl) {
      setApiBaseUrl(urlInput);
    }
    await login(email, password);
  };

  return (
    <div className="flex min-h-full w-full flex-col items-center justify-center bg-slate-50 px-4 py-10">
      <div className="w-full max-w-md rounded-2xl border border-slate-200 bg-white p-6 shadow-sm sm:p-8">
        <div className="mb-6 flex items-center justify-between gap-2">
          <button
            type="button"
            onClick={onBackToMap}
            className="inline-flex items-center gap-1.5 rounded-lg px-2 py-1 text-xs font-medium text-slate-600 transition-colors hover:bg-slate-100 hover:text-slate-900"
          >
            <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Back to 3D Map</span>
          </button>

          <span
            className={`inline-flex items-center gap-1.5 rounded-full border px-2.5 py-0.5 text-[11px] font-medium ${
              healthStatus === 'online'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-800'
                : healthStatus === 'offline'
                  ? 'border-rose-200 bg-rose-50 text-rose-800'
                  : 'border-slate-200 bg-slate-100 text-slate-600'
            }`}
          >
            {healthStatus === 'online' ? (
              <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
            ) : (
              <Server className="h-3 w-3" aria-hidden="true" />
            )}
            <span>
              {healthStatus === 'online'
                ? 'API Online'
                : healthStatus === 'offline'
                  ? 'API Unreachable'
                  : 'Checking API...'}
            </span>
          </span>
        </div>

        <div className="mb-6 flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-cjc-red text-white shadow-xs">
            <Lock className="h-5 w-5" aria-hidden="true" />
          </div>
          <div>
            <h1 className="text-lg font-semibold tracking-tight text-slate-950">
              CJC Campus Admin CMS
            </h1>
            <p className="text-xs text-slate-500">
              Authenticated governance portal · Laravel Sanctum RBAC
            </p>
          </div>
        </div>

        {authError && (
          <div
            role="alert"
            className="mb-4 flex items-start gap-2 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-900"
          >
            <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0 text-rose-600" aria-hidden="true" />
            <span>{authError}</span>
          </div>
        )}

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label
              htmlFor="admin-api-url"
              className="mb-1 block text-xs font-medium text-slate-700"
            >
              API Base URL
            </label>
            <div className="flex gap-2">
              <input
                id="admin-api-url"
                type="url"
                value={urlInput}
                onChange={(e) => setUrlInput(e.target.value)}
                onBlur={() => setApiBaseUrl(urlInput)}
                required
                className="w-full rounded-xl border border-slate-200 bg-slate-50 px-3 py-2 font-mono text-xs text-slate-800 focus:border-cjc-red focus:bg-white focus:outline-none"
                placeholder="http://127.0.0.1:8000/api/v1"
              />
            </div>
          </div>

          <div>
            <label
              htmlFor="admin-email"
              className="mb-1 block text-xs font-medium text-slate-700"
            >
              Institutional Email
            </label>
            <input
              id="admin-email"
              type="email"
              autoComplete="username"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              required
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-cjc-red focus:outline-none"
              placeholder="admin@cjc.edu.ph"
            />
          </div>

          <div>
            <label
              htmlFor="admin-password"
              className="mb-1 block text-xs font-medium text-slate-700"
            >
              Password
            </label>
            <input
              id="admin-password"
              type="password"
              autoComplete="current-password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              required
              className="w-full rounded-xl border border-slate-200 bg-white px-3 py-2.5 text-sm text-slate-900 focus:border-cjc-red focus:outline-none"
              placeholder="••••••••••••"
            />
          </div>

          <button
            type="submit"
            disabled={authLoading}
            className="flex h-11 w-full items-center justify-center rounded-xl bg-cjc-red px-4 text-sm font-semibold text-white shadow-xs transition-colors hover:bg-cjc-red-dark disabled:cursor-not-allowed disabled:opacity-60"
          >
            {authLoading ? 'Authenticating...' : 'Sign In to Admin Portal'}
          </button>
        </form>

        <p className="mt-5 text-[11px] leading-relaxed text-slate-500">
          Tokens are stored strictly in browser session storage for this tab and cleared on sign-out.
          All administrative edits are permanently recorded in the Audit Log.
        </p>
      </div>
    </div>
  );
}
