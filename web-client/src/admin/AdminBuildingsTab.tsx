import { CheckCircle2, Edit3, Plus, RefreshCw, Trash2, X } from 'lucide-react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import type { ConfidenceLevel, PublicationStatus } from '../campus-data/types';
import { AdminConfidenceBadge, PublicationStatusBadge } from './AdminBadges';
import { AdminApiError } from './adminApiClient';
import type { AdminBuildingRecord } from './types';
import { useAdminStore } from './useAdminStore';

interface BuildingFormState {
  id: string | null;
  name: string;
  code: string;
  aliasesText: string;
  category: AdminBuildingRecord['category'];
  category_label: string;
  description: string;
  status: PublicationStatus;
  confidence: ConfidenceLevel;
  knownUnknownsText: string;
}

const EMPTY_FORM: BuildingFormState = {
  id: null,
  name: '',
  code: '',
  aliasesText: '',
  category: 'academic_provisional',
  category_label: '',
  description: '',
  status: 'draft',
  confidence: 'provisional',
  knownUnknownsText: '',
};

export function AdminBuildingsTab() {
  const getClient = useAdminStore((s) => s.getClient);
  const hasPermission = useAdminStore((s) => s.hasPermission);
  const setNotice = useAdminStore((s) => s.setNotice);

  const canWrite = hasPermission('content.write');
  const canPublish = hasPermission('content.publish');
  const canVerify = hasPermission('content.verify');

  const [buildings, setBuildings] = useState<AdminBuildingRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState<string>('');
  const [confidenceFilter, setConfidenceFilter] = useState<string>('');
  const [modalOpen, setModalOpen] = useState(false);
  const [saving, setSaving] = useState(false);
  const [formError, setFormError] = useState<string | null>(null);
  const [form, setForm] = useState<BuildingFormState>(EMPTY_FORM);

  const fetchBuildings = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getClient().listBuildings({
        status: statusFilter || undefined,
        confidence: confidenceFilter || undefined,
        per_page: 100,
      });
      setBuildings(res.data);
    } catch (err) {
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to load buildings.',
      });
    } finally {
      setLoading(false);
    }
  }, [confidenceFilter, getClient, setNotice, statusFilter]);

  useEffect(() => {
    void fetchBuildings();
  }, [fetchBuildings]);

  const openCreate = () => {
    setForm(EMPTY_FORM);
    setFormError(null);
    setModalOpen(true);
  };

  const openEdit = (b: AdminBuildingRecord) => {
    setForm({
      id: b.id,
      name: b.name,
      code: b.code ?? '',
      aliasesText: (b.aliases_json ?? []).join(', '),
      category: b.category,
      category_label: b.category_label ?? '',
      description: b.description ?? '',
      status: b.status,
      confidence: b.confidence,
      knownUnknownsText: (b.known_unknowns_json ?? []).join('\n'),
    });
    setFormError(null);
    setModalOpen(true);
  };

  const handleSave = async (e: FormEvent) => {
    e.preventDefault();
    setSaving(true);
    setFormError(null);

    const payload = {
      campus_id: 'campus-cjc-main',
      name: form.name.trim(),
      code: form.code.trim() || null,
      aliases_json: form.aliasesText
        .split(',')
        .map((s) => s.trim())
        .filter(Boolean),
      category: form.category,
      category_label: form.category_label.trim() || null,
      description: form.description.trim() || null,
      status: form.status,
      confidence: form.confidence,
      known_unknowns_json: form.knownUnknownsText
        .split('\n')
        .map((s) => s.trim())
        .filter(Boolean),
    };

    try {
      if (form.id) {
        await getClient().updateBuilding(form.id, payload);
        setNotice({ type: 'success', text: `Updated "${payload.name}" and logged to Audit Trail.` });
      } else {
        await getClient().createBuilding(payload);
        setNotice({ type: 'success', text: `Created "${payload.name}" (${payload.status}).` });
      }
      setModalOpen(false);
      await fetchBuildings();
    } catch (err) {
      setFormError(err instanceof AdminApiError ? err.message : 'Unable to save building.');
    } finally {
      setSaving(false);
    }
  };

  const handleQuickPublish = async (b: AdminBuildingRecord) => {
    try {
      await getClient().updateBuilding(b.id, { status: 'published' });
      setNotice({
        type: 'success',
        text: `Published "${b.name}" — public map cache invalidated.`,
      });
      await fetchBuildings();
    } catch (err) {
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to publish building.',
      });
    }
  };

  const handleDelete = async (b: AdminBuildingRecord) => {
    try {
      await getClient().deleteBuilding(b.id);
      setNotice({ type: 'info', text: `Archived/soft-deleted "${b.name}".` });
      await fetchBuildings();
    } catch (err) {
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to delete building.',
      });
    }
  };

  return (
    <section aria-label="Campus buildings administration" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex flex-wrap items-center gap-2">
          <select
            aria-label="Filter buildings by publication status"
            value={statusFilter}
            onChange={(e) => setStatusFilter(e.target.value)}
            className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700"
          >
            <option value="">All Statuses</option>
            <option value="published">Published</option>
            <option value="draft">Draft</option>
            <option value="in_review">In Review</option>
            <option value="archived">Archived</option>
          </select>

          <select
            aria-label="Filter buildings by factual confidence"
            value={confidenceFilter}
            onChange={(e) => setConfidenceFilter(e.target.value)}
            className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700"
          >
            <option value="">All Confidence Levels</option>
            <option value="provisional">Provisional</option>
            <option value="owner_confirmed">Owner Confirmed</option>
            <option value="survey_verified">Survey Verified</option>
          </select>

          <button
            type="button"
            onClick={() => void fetchBuildings()}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
            <span>Refresh</span>
          </button>
        </div>

        {canWrite && (
          <button
            type="button"
            onClick={openCreate}
            className="inline-flex h-9 items-center gap-1.5 rounded-lg bg-cjc-red px-3.5 text-xs font-semibold text-white shadow-xs hover:bg-cjc-red-dark"
          >
            <Plus className="h-4 w-4" aria-hidden="true" />
            <span>New Building</span>
          </button>
        )}
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
        <table className="w-full min-w-[720px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              <th className="px-4 py-3">Code &amp; Name</th>
              <th className="px-4 py-3">Publication</th>
              <th className="px-4 py-3">Confidence</th>
              <th className="px-4 py-3">Sources</th>
              <th className="px-4 py-3 text-right">Actions</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                  Loading campus buildings...
                </td>
              </tr>
            ) : buildings.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                  No buildings match the selected filters.
                </td>
              </tr>
            ) : (
              buildings.map((b) => (
                <tr key={b.id} className="hover:bg-slate-50/70">
                  <td className="px-4 py-3">
                    <div className="flex items-center gap-2">
                      {b.code && (
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[11px] font-semibold text-slate-700">
                          {b.code}
                        </span>
                      )}
                      <span className="font-semibold text-slate-900">{b.name}</span>
                    </div>
                    <p className="mt-0.5 line-clamp-1 text-[11px] text-slate-500">
                      {b.category_label ?? b.category} · <span className="font-mono">{b.id}</span>
                    </p>
                  </td>
                  <td className="px-4 py-3">
                    <PublicationStatusBadge status={b.status} />
                  </td>
                  <td className="px-4 py-3">
                    <AdminConfidenceBadge confidence={b.confidence} />
                  </td>
                  <td className="px-4 py-3 font-mono text-[11px] text-slate-600">
                    {(b.source_references_json ?? []).length > 0
                      ? (b.source_references_json ?? []).join(', ')
                      : '—'}
                  </td>
                  <td className="px-4 py-3 text-right">
                    <div className="inline-flex items-center gap-1.5">
                      {canPublish && b.status !== 'published' && (
                        <button
                          type="button"
                          onClick={() => void handleQuickPublish(b)}
                          className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2 py-1 text-[11px] font-semibold text-emerald-800 hover:bg-emerald-100"
                        >
                          <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                          <span>Publish</span>
                        </button>
                      )}
                      {canWrite && (
                        <button
                          type="button"
                          onClick={() => openEdit(b)}
                          aria-label={`Edit ${b.name}`}
                          className="inline-flex items-center gap-1 rounded-lg border border-slate-200 bg-white px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-50"
                        >
                          <Edit3 className="h-3 w-3" aria-hidden="true" />
                          <span>Edit</span>
                        </button>
                      )}
                      {canPublish && (
                        <button
                          type="button"
                          onClick={() => void handleDelete(b)}
                          aria-label={`Delete ${b.name}`}
                          className="inline-flex items-center rounded-lg border border-rose-200 bg-white p-1.5 text-rose-600 hover:bg-rose-50"
                        >
                          <Trash2 className="h-3.5 w-3.5" aria-hidden="true" />
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {modalOpen && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label={form.id ? 'Edit building' : 'Create building'}
          className="fixed inset-0 z-50 flex items-center justify-center bg-slate-900/45 p-4"
        >
          <div className="max-h-[90vh] w-full max-w-lg overflow-y-auto rounded-2xl border border-slate-200 bg-white p-6 shadow-xl">
            <div className="mb-4 flex items-center justify-between">
              <h2 className="text-base font-semibold text-slate-950">
                {form.id ? 'Edit Building Record' : 'Create Building Draft'}
              </h2>
              <button
                type="button"
                onClick={() => setModalOpen(false)}
                aria-label="Close modal"
                className="rounded-lg p-1 text-slate-500 hover:bg-slate-100"
              >
                <X className="h-4 w-4" aria-hidden="true" />
              </button>
            </div>

            {formError && (
              <div
                role="alert"
                className="mb-4 rounded-xl border border-rose-200 bg-rose-50 p-3 text-xs text-rose-900"
              >
                {formError}
              </div>
            )}

            <form onSubmit={handleSave} className="space-y-3.5 text-xs">
              <div className="grid grid-cols-1 gap-3 sm:grid-cols-3">
                <div className="sm:col-span-2">
                  <label htmlFor="bldg-name" className="mb-1 block font-medium text-slate-700">
                    Official / Display Name
                  </label>
                  <input
                    id="bldg-name"
                    required
                    value={form.name}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-slate-900 focus:border-cjc-red focus:outline-none"
                  />
                </div>
                <div>
                  <label htmlFor="bldg-code" className="mb-1 block font-medium text-slate-700">
                    Short Code
                  </label>
                  <input
                    id="bldg-code"
                    value={form.code}
                    onChange={(e) => setForm({ ...form, code: e.target.value })}
                    placeholder="e.g. NRB"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 font-mono text-slate-900 focus:border-cjc-red focus:outline-none"
                  />
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="bldg-status" className="mb-1 block font-medium text-slate-700">
                    Publication Status
                  </label>
                  <select
                    id="bldg-status"
                    value={form.status}
                    onChange={(e) =>
                      setForm({ ...form, status: e.target.value as PublicationStatus })
                    }
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-900"
                  >
                    <option value="draft">Draft (Private)</option>
                    <option value="in_review">In Review</option>
                    <option value="published" disabled={!canPublish}>
                      Published {!canPublish ? '(Reviewer+ only)' : ''}
                    </option>
                    <option value="archived" disabled={!canPublish}>
                      Archived {!canPublish ? '(Reviewer+ only)' : ''}
                    </option>
                  </select>
                </div>

                <div>
                  <label
                    htmlFor="bldg-confidence"
                    className="mb-1 block font-medium text-slate-700"
                  >
                    Factual Confidence
                  </label>
                  <select
                    id="bldg-confidence"
                    value={form.confidence}
                    onChange={(e) =>
                      setForm({ ...form, confidence: e.target.value as ConfidenceLevel })
                    }
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-900"
                  >
                    <option value="provisional">Provisional</option>
                    <option value="owner_confirmed">Owner Confirmed</option>
                    <option value="survey_verified" disabled={!canVerify}>
                      Survey Verified {!canVerify ? '(Reviewer+ only)' : ''}
                    </option>
                  </select>
                </div>
              </div>

              <div className="grid grid-cols-1 gap-3 sm:grid-cols-2">
                <div>
                  <label htmlFor="bldg-cat" className="mb-1 block font-medium text-slate-700">
                    Category
                  </label>
                  <select
                    id="bldg-cat"
                    value={form.category}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        category: e.target.value as AdminBuildingRecord['category'],
                      })
                    }
                    className="w-full rounded-lg border border-slate-200 bg-white px-3 py-2 text-slate-900"
                  >
                    <option value="academic_provisional">Academic</option>
                    <option value="administrative">Administrative</option>
                    <option value="student_services">Student Services</option>
                    <option value="other">Other</option>
                  </select>
                </div>
                <div>
                  <label htmlFor="bldg-aliases" className="mb-1 block font-medium text-slate-700">
                    Aliases (comma-separated)
                  </label>
                  <input
                    id="bldg-aliases"
                    value={form.aliasesText}
                    onChange={(e) => setForm({ ...form, aliasesText: e.target.value })}
                    placeholder="Norbert, Gate 6"
                    className="w-full rounded-lg border border-slate-200 px-3 py-2 text-slate-900"
                  />
                </div>
              </div>

              <div>
                <label htmlFor="bldg-desc" className="mb-1 block font-medium text-slate-700">
                  Description (Evidence-Backed Only)
                </label>
                <textarea
                  id="bldg-desc"
                  rows={3}
                  value={form.description}
                  onChange={(e) => setForm({ ...form, description: e.target.value })}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-slate-900"
                />
              </div>

              <div>
                <label htmlFor="bldg-unknowns" className="mb-1 block font-medium text-slate-700">
                  Known Unknowns (one per line)
                </label>
                <textarea
                  id="bldg-unknowns"
                  rows={2}
                  value={form.knownUnknownsText}
                  onChange={(e) => setForm({ ...form, knownUnknownsText: e.target.value })}
                  className="w-full rounded-lg border border-slate-200 px-3 py-2 text-slate-900"
                />
              </div>

              <div className="flex justify-end gap-2 pt-2">
                <button
                  type="button"
                  onClick={() => setModalOpen(false)}
                  className="rounded-lg border border-slate-200 px-3.5 py-2 font-medium text-slate-700 hover:bg-slate-50"
                >
                  Cancel
                </button>
                <button
                  type="submit"
                  disabled={saving}
                  className="rounded-lg bg-cjc-red px-4 py-2 font-semibold text-white hover:bg-cjc-red-dark disabled:opacity-60"
                >
                  {saving ? 'Saving...' : form.id ? 'Save Changes' : 'Create Building'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </section>
  );
}
