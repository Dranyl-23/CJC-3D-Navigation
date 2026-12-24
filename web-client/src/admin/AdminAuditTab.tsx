import { History, RefreshCw } from 'lucide-react';
import { Fragment, useCallback, useEffect, useState } from 'react';
import type { AdminAuditLogRecord } from './types';
import { useAdminStore } from './useAdminStore';

export function AdminAuditTab() {
  const getClient = useAdminStore((s) => s.getClient);
  const setNotice = useAdminStore((s) => s.setNotice);

  const [logs, setLogs] = useState<AdminAuditLogRecord[]>([]);
  const [loading, setLoading] = useState(true);
  const [entityType, setEntityType] = useState('');
  const [expandedId, setExpandedId] = useState<number | null>(null);

  const fetchLogs = useCallback(async () => {
    setLoading(true);
    try {
      const res = await getClient().listAuditLogs({
        entity_type: entityType || undefined,
        per_page: 50,
      });
      setLogs(res.data);
    } catch (err) {
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to load audit logs.',
      });
    } finally {
      setLoading(false);
    }
  }, [entityType, getClient, setNotice]);

  useEffect(() => {
    void fetchLogs();
  }, [fetchLogs]);

  return (
    <section aria-label="Immutable administrative audit trail" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <History className="h-4 w-4 text-cjc-red" aria-hidden="true" />
          <select
            aria-label="Filter audit logs by entity type"
            value={entityType}
            onChange={(e) => setEntityType(e.target.value)}
            className="h-9 rounded-lg border border-slate-200 bg-white px-2.5 text-xs font-medium text-slate-700"
          >
            <option value="">All Entity Types</option>
            <option value="building">Buildings</option>
            <option value="floor">Floors</option>
            <option value="room">Rooms</option>
            <option value="facility">Facilities</option>
            <option value="entrance">Entrances</option>
            <option value="path_node">Path Nodes</option>
            <option value="path_edge">Path Edges</option>
            <option value="graph_version">Graph Versions</option>
            <option value="media_asset">Media Assets</option>
            <option value="user">Auth Events</option>
          </select>
        </div>

        <button
          type="button"
          onClick={() => void fetchLogs()}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Refresh</span>
        </button>
      </div>

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
        <table className="w-full min-w-[700px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              <th className="px-4 py-2.5">Timestamp</th>
              <th className="px-4 py-2.5">Actor</th>
              <th className="px-4 py-2.5">Action</th>
              <th className="px-4 py-2.5">Target Entity</th>
              <th className="px-4 py-2.5 text-right">Snapshot</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                  Loading immutable audit trail...
                </td>
              </tr>
            ) : logs.length === 0 ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                  No audit events recorded yet.
                </td>
              </tr>
            ) : (
              logs.map((log) => (
                <Fragment key={log.id}>
                  <tr className="hover:bg-slate-50/60">
                    <td className="px-4 py-2.5 font-mono text-[11px] text-slate-600">
                      {new Date(log.created_at).toLocaleString()}
                    </td>
                    <td className="px-4 py-2.5">
                      <span className="font-semibold text-slate-800">
                        {log.actor?.name ?? 'System'}
                      </span>
                      {log.actor?.role_id && (
                        <span className="ml-1.5 rounded bg-slate-100 px-1.5 py-0.5 font-mono text-[10px] text-slate-600">
                          {log.actor.role_id}
                        </span>
                      )}
                    </td>
                    <td className="px-4 py-2.5 font-mono text-[11px] font-semibold text-cjc-red">
                      {log.action}
                    </td>
                    <td className="px-4 py-2.5 font-mono text-[11px] text-slate-700">
                      {log.entity_type}:{log.entity_id}
                    </td>
                    <td className="px-4 py-2.5 text-right">
                      <button
                        type="button"
                        onClick={() => setExpandedId(expandedId === log.id ? null : log.id)}
                        className="rounded-lg border border-slate-200 px-2 py-1 text-[11px] font-medium text-slate-700 hover:bg-slate-50"
                      >
                        {expandedId === log.id ? 'Hide JSON' : 'Diff JSON'}
                      </button>
                    </td>
                  </tr>
                  {expandedId === log.id && (
                    <tr key={`${log.id}-diff`} className="bg-slate-50/80">
                      <td colSpan={5} className="px-4 py-3">
                        <div className="grid grid-cols-1 gap-3 md:grid-cols-2">
                          <div>
                            <div className="mb-1 text-[10px] font-semibold uppercase text-slate-500">
                              Before Snapshot
                            </div>
                            <pre className="max-h-48 overflow-auto rounded-lg border border-slate-200 bg-white p-2 font-mono text-[10px] text-slate-700">
                              {JSON.stringify(log.before_json, null, 2)}
                            </pre>
                          </div>
                          <div>
                            <div className="mb-1 text-[10px] font-semibold uppercase text-slate-500">
                              After Snapshot
                            </div>
                            <pre className="max-h-48 overflow-auto rounded-lg border border-slate-200 bg-white p-2 font-mono text-[10px] text-slate-700">
                              {JSON.stringify(log.after_json, null, 2)}
                            </pre>
                          </div>
                        </div>
                      </td>
                    </tr>
                  )}
                </Fragment>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
