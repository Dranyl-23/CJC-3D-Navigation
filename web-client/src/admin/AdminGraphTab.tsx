import { AlertTriangle, CheckCircle2, GitBranch, Plus, RefreshCw } from 'lucide-react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import type { ConfidenceLevel, PublicationStatus } from '../campus-data/types';
import { AdminConfidenceBadge, PublicationStatusBadge } from './AdminBadges';
import type {
  AdminGraphVersionRecord,
  AdminPathEdgeRecord,
  AdminPathNodeRecord,
} from './types';
import { useAdminStore } from './useAdminStore';

export function AdminGraphTab() {
  const getClient = useAdminStore((s) => s.getClient);
  const hasPermission = useAdminStore((s) => s.hasPermission);
  const setNotice = useAdminStore((s) => s.setNotice);

  const canWrite = hasPermission('content.write');
  const canPublishGraph = hasPermission('graph.publish');

  const [nodes, setNodes] = useState<AdminPathNodeRecord[]>([]);
  const [edges, setEdges] = useState<AdminPathEdgeRecord[]>([]);
  const [versions, setVersions] = useState<AdminGraphVersionRecord[]>([]);
  const [loading, setLoading] = useState(true);

  // Explicit route-impact confirmation required by SKILL.md
  const [confirmImpact, setConfirmImpact] = useState(false);
  const [changeSummary, setChangeSummary] = useState('');

  // Quick Add PathNode form
  const [nodeLabel, setNodeLabel] = useState('');
  const [nodeX, setNodeX] = useState('0');
  const [nodeZ, setNodeZ] = useState('10');
  const [nodeStatus, setNodeStatus] = useState<PublicationStatus>('draft');

  const fetchGraph = useCallback(async () => {
    setLoading(true);
    try {
      const client = getClient();
      const [nRes, eRes, vRes] = await Promise.all([
        client.listPathNodes(),
        client.listPathEdges(),
        client.listGraphVersions(),
      ]);
      setNodes(nRes.data);
      setEdges(eRes.data);
      setVersions(vRes.data);
    } catch (err) {
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to load navigation graph.',
      });
    } finally {
      setLoading(false);
    }
  }, [getClient, setNotice]);

  useEffect(() => {
    void fetchGraph();
  }, [fetchGraph]);

  const handleCreateNode = async (e: FormEvent) => {
    e.preventDefault();
    try {
      await getClient().createPathNode({
        campus_id: 'campus-cjc-main',
        label: nodeLabel.trim(),
        x: Number(nodeX),
        y: 0,
        z: Number(nodeZ),
        node_type: 'outdoor_junction',
        status: nodeStatus,
        confidence: 'provisional',
        confirm_route_impact: confirmImpact,
        change_summary: changeSummary.trim() || `Added node ${nodeLabel.trim()}`,
      });
      setNodeLabel('');
      setConfirmImpact(false);
      setNotice({ type: 'success', text: 'Created path node and recorded Audit Log.' });
      await fetchGraph();
    } catch (err) {
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to create path node.',
      });
    }
  };

  const handlePromoteEdgeConfidence = async (
    edge: AdminPathEdgeRecord,
    confidence: ConfidenceLevel,
    accessible: 'yes' | 'no' | 'unknown',
  ) => {
    try {
      await getClient().updatePathEdge(edge.id, {
        confidence,
        accessible,
        confirm_route_impact: confirmImpact,
        change_summary:
          changeSummary.trim() || `Verified edge ${edge.id} (${confidence}, accessible=${accessible})`,
      });
      setConfirmImpact(false);
      setNotice({
        type: 'success',
        text: `Updated edge ${edge.id} → ${confidence} (graph version incremented).`,
      });
      await fetchGraph();
    } catch (err) {
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Unable to update edge.',
      });
    }
  };

  return (
    <section aria-label="Campus navigation graph administration" className="space-y-4">
      {/* Graph Version Summary & Mandatory Route-Impact Confirmation Gate */}
      <div className="grid grid-cols-1 gap-4 lg:grid-cols-2">
        <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs">
          <div className="mb-2 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <GitBranch className="h-4 w-4 text-cjc-red" aria-hidden="true" />
              <h2 className="text-xs font-semibold uppercase tracking-wide text-slate-700">
                Published Graph Versions
              </h2>
            </div>
            <button
              type="button"
              onClick={() => void fetchGraph()}
              className="inline-flex items-center gap-1 rounded-lg border border-slate-200 px-2.5 py-1 text-[11px] font-medium text-slate-600 hover:bg-slate-50"
            >
              <RefreshCw className="h-3 w-3" aria-hidden="true" />
              <span>Refresh</span>
            </button>
          </div>
          <div className="space-y-2 text-xs">
            {versions.slice(0, 4).map((v) => (
              <div
                key={v.id}
                className="flex items-start justify-between gap-2 rounded-xl border border-slate-100 bg-slate-50/70 p-2.5"
              >
                <div>
                  <span className="font-mono font-semibold text-cjc-red">v{v.version}</span>{' '}
                  <span className="font-medium text-slate-800">{v.change_summary}</span>
                  {v.verified_walk_notes && (
                    <p className="mt-0.5 text-[11px] text-slate-500">{v.verified_walk_notes}</p>
                  )}
                </div>
                <span className="shrink-0 font-mono text-[10px] text-slate-500">
                  {v.publisher?.name ?? 'System Seed'}
                </span>
              </div>
            ))}
          </div>
        </div>

        <div className="rounded-2xl border border-amber-200 bg-amber-50/70 p-4 shadow-xs">
          <div className="mb-2 flex items-center gap-2 text-amber-900">
            <AlertTriangle className="h-4 w-4 text-amber-700" aria-hidden="true" />
            <h2 className="text-xs font-semibold uppercase tracking-wide">
              Route-Affecting Change Confirmation Gate
            </h2>
          </div>
          <p className="mb-3 text-xs leading-relaxed text-amber-900/90">
            Per Cor Jesu College governance rules, modifying or publishing any active navigation
            node or edge requires explicit confirmation below and automatically increments{' '}
            <code className="font-mono">graph_versions</code>.
          </p>
          <input
            type="text"
            aria-label="Route change summary"
            value={changeSummary}
            onChange={(e) => setChangeSummary(e.target.value)}
            placeholder="Walk verification note / change summary (optional)"
            className="mb-2.5 w-full rounded-lg border border-amber-300 bg-white px-3 py-1.5 text-xs text-slate-900"
          />
          <label className="flex items-center gap-2 text-xs font-semibold text-amber-950">
            <input
              type="checkbox"
              checked={confirmImpact}
              onChange={(e) => setConfirmImpact(e.target.checked)}
              disabled={!canPublishGraph}
            />
            <span>
              I confirm this change affects live routing and has been physically verified on campus.
            </span>
          </label>
        </div>
      </div>

      {/* Add Path Node Form */}
      {canWrite && (
        <form
          onSubmit={handleCreateNode}
          className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs"
        >
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-600">
            Add Outdoor Path Node (Local Campus Meters)
          </h3>
          <div className="grid grid-cols-1 gap-2.5 text-xs sm:grid-cols-5">
            <input
              required
              value={nodeLabel}
              onChange={(e) => setNodeLabel(e.target.value)}
              placeholder="Node label (e.g. East Plaza Bend)"
              className="rounded-lg border border-slate-200 px-3 py-2 sm:col-span-2"
            />
            <input
              type="number"
              step="0.1"
              required
              value={nodeX}
              onChange={(e) => setNodeX(e.target.value)}
              placeholder="X East (m)"
              className="rounded-lg border border-slate-200 px-3 py-2 font-mono"
            />
            <input
              type="number"
              step="0.1"
              required
              value={nodeZ}
              onChange={(e) => setNodeZ(e.target.value)}
              placeholder="Z South/North (m)"
              className="rounded-lg border border-slate-200 px-3 py-2 font-mono"
            />
            <div className="flex gap-2">
              <select
                aria-label="New node publication status"
                value={nodeStatus}
                onChange={(e) => setNodeStatus(e.target.value as PublicationStatus)}
                className="flex-1 rounded-lg border border-slate-200 bg-white px-2 py-2"
              >
                <option value="draft">Draft</option>
                <option value="published" disabled={!canPublishGraph}>
                  Published
                </option>
              </select>
              <button
                type="submit"
                className="inline-flex items-center gap-1 rounded-lg bg-cjc-red px-3 py-2 font-semibold text-white hover:bg-cjc-red-dark"
              >
                <Plus className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Add</span>
              </button>
            </div>
          </div>
        </form>
      )}

      {/* Path Edges Table */}
      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
        <div className="flex items-center justify-between border-b border-slate-100 px-4 py-3">
          <h3 className="text-xs font-semibold text-slate-900">
            Path Edges ({edges.length}) · Nodes ({nodes.length})
          </h3>
          <span className="text-[11px] text-slate-500">
            Distances in local meters (A* Euclidean admissible)
          </span>
        </div>
        <table className="w-full min-w-[760px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              <th className="px-4 py-2.5">Edge &amp; Segment</th>
              <th className="px-4 py-2.5">Type / Dist</th>
              <th className="px-4 py-2.5">Step-Free</th>
              <th className="px-4 py-2.5">Status / Confidence</th>
              <th className="px-4 py-2.5 text-right">Walk Verification</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan={5} className="px-4 py-8 text-center text-slate-500">
                  Loading graph segments...
                </td>
              </tr>
            ) : (
              edges.map((edge) => (
                <tr key={edge.id} className="hover:bg-slate-50/60">
                  <td className="px-4 py-2.5">
                    <div className="font-semibold text-slate-900">{edge.label ?? edge.id}</div>
                    <div className="font-mono text-[10px] text-slate-500">
                      {edge.from_node_id} ↔ {edge.to_node_id}
                    </div>
                  </td>
                  <td className="px-4 py-2.5 font-mono text-[11px] text-slate-700">
                    {edge.edge_type} · {edge.distance_m} m
                  </td>
                  <td className="px-4 py-2.5">
                    <span
                      className={`rounded-full px-2 py-0.5 text-[10px] font-semibold ${
                        edge.accessible === 'yes'
                          ? 'bg-emerald-50 text-emerald-800'
                          : edge.accessible === 'no'
                            ? 'bg-rose-50 text-rose-700'
                            : 'bg-slate-100 text-slate-600'
                      }`}
                    >
                      {edge.accessible}
                    </span>
                  </td>
                  <td className="px-4 py-2.5">
                    <div className="flex items-center gap-1.5">
                      <PublicationStatusBadge status={edge.status} />
                      <AdminConfidenceBadge confidence={edge.confidence} />
                    </div>
                  </td>
                  <td className="px-4 py-2.5 text-right">
                    {canPublishGraph && edge.confidence === 'provisional' ? (
                      <button
                        type="button"
                        onClick={() =>
                          void handlePromoteEdgeConfidence(
                            edge,
                            'owner_confirmed',
                            edge.edge_type === 'stairs' ? 'no' : 'yes',
                          )
                        }
                        className="inline-flex items-center gap-1 rounded-lg border border-emerald-200 bg-emerald-50 px-2 py-1 text-[11px] font-semibold text-emerald-800 hover:bg-emerald-100"
                      >
                        <CheckCircle2 className="h-3 w-3" aria-hidden="true" />
                        <span>Mark Verified</span>
                      </button>
                    ) : (
                      <span className="text-[11px] text-slate-400">—</span>
                    )}
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </section>
  );
}
