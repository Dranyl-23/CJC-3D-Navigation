import type { ConfidenceLevel, PublicationStatus } from '../campus-data/types';
import type { AdminRoleId } from './types';

const STATUS_STYLES: Record<PublicationStatus, { label: string; cls: string }> = {
  draft: { label: 'Draft', cls: 'bg-slate-100 text-slate-700 border-slate-300' },
  in_review: { label: 'In Review', cls: 'bg-sky-50 text-sky-800 border-sky-200' },
  published: { label: 'Published', cls: 'bg-emerald-50 text-emerald-800 border-emerald-200' },
  archived: { label: 'Archived', cls: 'bg-zinc-100 text-zinc-600 border-zinc-300' },
};

const CONFIDENCE_STYLES: Record<ConfidenceLevel, { label: string; cls: string }> = {
  provisional: { label: 'Provisional', cls: 'bg-amber-50 text-amber-800 border-amber-200' },
  owner_confirmed: { label: 'Owner Confirmed', cls: 'bg-blue-50 text-blue-800 border-blue-200' },
  survey_verified: { label: 'Survey Verified', cls: 'bg-teal-50 text-teal-800 border-teal-200' },
};

const ROLE_LABELS: Record<AdminRoleId, string> = {
  super_admin: 'SuperAdmin',
  reviewer: 'Reviewer',
  editor: 'Editor',
  viewer: 'Viewer',
};

export function PublicationStatusBadge({ status }: { status: PublicationStatus }) {
  const cfg = STATUS_STYLES[status] ?? STATUS_STYLES.draft;
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-semibold ${cfg.cls}`}
    >
      {cfg.label}
    </span>
  );
}

export function AdminConfidenceBadge({ confidence }: { confidence: ConfidenceLevel }) {
  const cfg = CONFIDENCE_STYLES[confidence] ?? CONFIDENCE_STYLES.provisional;
  return (
    <span
      className={`inline-flex items-center rounded-full border px-2 py-0.5 text-[11px] font-medium ${cfg.cls}`}
    >
      {cfg.label}
    </span>
  );
}

export function AdminRoleBadge({ role }: { role: AdminRoleId }) {
  return (
    <span className="inline-flex items-center rounded-md border border-cjc-red/25 bg-cjc-red/10 px-2 py-0.5 text-[11px] font-semibold text-cjc-red">
      {ROLE_LABELS[role] ?? role}
    </span>
  );
}
