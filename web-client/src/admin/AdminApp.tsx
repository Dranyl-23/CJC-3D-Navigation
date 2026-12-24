import {
  ArrowLeft,
  Building2,
  FileBox,
  GitBranch,
  History,
  Layers,
  LogOut,
  ShieldCheck,
  X,
} from 'lucide-react';
import { useEffect } from 'react';
import { AdminAssetsTab } from './AdminAssetsTab';
import { AdminAuditTab } from './AdminAuditTab';
import { AdminRoleBadge } from './AdminBadges';
import { AdminBuildingsTab } from './AdminBuildingsTab';
import { AdminGraphTab } from './AdminGraphTab';
import { AdminLoginView } from './AdminLoginView';
import { AdminSpacesTab } from './AdminSpacesTab';
import type { AdminTabId } from './types';
import { useAdminStore } from './useAdminStore';

interface AdminAppProps {
  onBackToMap: () => void;
}

const NAV_TABS: Array<{
  id: AdminTabId;
  label: string;
  permission?: string;
  icon: typeof Building2;
}> = [
  { id: 'buildings', label: 'Buildings', icon: Building2 },
  { id: 'spaces', label: 'Floors & Spaces', icon: Layers },
  { id: 'graph', label: 'Navigation Graph', icon: GitBranch },
  { id: 'assets', label: '3D & Media Assets', icon: FileBox },
  { id: 'audit', label: 'Audit Trail', permission: 'audit.read', icon: History },
];

export function AdminApp({ onBackToMap }: AdminAppProps) {
  const user = useAdminStore((s) => s.user);
  const token = useAdminStore((s) => s.token);
  const authLoading = useAdminStore((s) => s.authLoading);
  const activeTab = useAdminStore((s) => s.activeTab);
  const notice = useAdminStore((s) => s.notice);
  const setActiveTab = useAdminStore((s) => s.setActiveTab);
  const setNotice = useAdminStore((s) => s.setNotice);
  const restoreSession = useAdminStore((s) => s.restoreSession);
  const logout = useAdminStore((s) => s.logout);
  const hasPermission = useAdminStore((s) => s.hasPermission);

  useEffect(() => {
    if (token && !user && !authLoading) {
      void restoreSession();
    }
  }, [authLoading, restoreSession, token, user]);

  if (!user) {
    return <AdminLoginView onBackToMap={onBackToMap} />;
  }

  return (
    <div className="flex min-h-full w-full flex-col bg-slate-50 text-slate-900">
      {/* Top Governance Header */}
      <header className="sticky top-0 z-30 border-b border-slate-200 bg-white/95 backdrop-blur">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-3 sm:px-6">
          <div className="flex items-center gap-3">
            <button
              type="button"
              onClick={onBackToMap}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-semibold text-slate-700 hover:border-cjc-red/40 hover:text-cjc-red"
            >
              <ArrowLeft className="h-3.5 w-3.5" aria-hidden="true" />
              <span>3D Map</span>
            </button>
            <div className="flex items-center gap-2">
              <ShieldCheck className="h-5 w-5 text-cjc-red" aria-hidden="true" />
              <div>
                <h1 className="text-sm font-semibold tracking-tight text-slate-950">
                  Cor Jesu College · Campus Content CMS
                </h1>
                <p className="text-[11px] text-slate-500">
                  Separate editorial status &amp; factual confidence · Audited mutations
                </p>
              </div>
            </div>
          </div>

          <div className="flex items-center gap-3">
            <div className="hidden text-right sm:block">
              <div className="text-xs font-semibold text-slate-900">{user.name}</div>
              <div className="text-[11px] text-slate-500">{user.email}</div>
            </div>
            <AdminRoleBadge role={user.role} />
            <button
              type="button"
              onClick={() => void logout()}
              className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 px-2.5 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-100"
            >
              <LogOut className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Sign Out</span>
            </button>
          </div>
        </div>

        {/* Navigation Tabs */}
        <nav
          aria-label="Campus CMS sections"
          className="mx-auto flex max-w-7xl gap-1 overflow-x-auto px-4 sm:px-6"
        >
          {NAV_TABS.filter((t) => !t.permission || hasPermission(t.permission)).map((tab) => {
            const Icon = tab.icon;
            const isActive = activeTab === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => setActiveTab(tab.id)}
                aria-current={isActive ? 'page' : undefined}
                className={`inline-flex shrink-0 items-center gap-2 border-b-2 px-3.5 py-2.5 text-xs font-semibold transition-colors ${
                  isActive
                    ? 'border-cjc-red text-cjc-red'
                    : 'border-transparent text-slate-600 hover:border-slate-300 hover:text-slate-900'
                }`}
              >
                <Icon className="h-3.5 w-3.5" aria-hidden="true" />
                <span>{tab.label}</span>
              </button>
            );
          })}
        </nav>
      </header>

      {/* Main Content Container */}
      <main className="mx-auto w-full max-w-7xl flex-1 px-4 py-6 sm:px-6">
        {notice && (
          <div
            role="status"
            className={`mb-4 flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-xs font-medium ${
              notice.type === 'success'
                ? 'border-emerald-200 bg-emerald-50 text-emerald-900'
                : notice.type === 'error'
                  ? 'border-rose-200 bg-rose-50 text-rose-900'
                  : 'border-sky-200 bg-sky-50 text-sky-900'
            }`}
          >
            <span>{notice.text}</span>
            <button
              type="button"
              onClick={() => setNotice(null)}
              aria-label="Dismiss notification"
              className="rounded p-0.5 hover:bg-black/5"
            >
              <X className="h-3.5 w-3.5" aria-hidden="true" />
            </button>
          </div>
        )}

        {activeTab === 'buildings' && <AdminBuildingsTab />}
        {activeTab === 'spaces' && <AdminSpacesTab />}
        {activeTab === 'graph' && <AdminGraphTab />}
        {activeTab === 'assets' && <AdminAssetsTab />}
        {activeTab === 'audit' && <AdminAuditTab />}
      </main>
    </div>
  );
}
