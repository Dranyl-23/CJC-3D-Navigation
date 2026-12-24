import { DoorOpen, Layers, MapPin, Plus, RefreshCw } from 'lucide-react';
import { useCallback, useEffect, useState, type FormEvent } from 'react';
import type { ConfidenceLevel, PublicationStatus } from '../campus-data/types';
import { AdminConfidenceBadge, PublicationStatusBadge } from './AdminBadges';
import type {
  AdminBuildingRecord,
  AdminEntranceRecord,
  AdminFacilityRecord,
  AdminFloorRecord,
  AdminRoomRecord,
} from './types';
import { useAdminStore } from './useAdminStore';

type SpaceSubTab = 'entrances' | 'floors' | 'rooms' | 'facilities';

export function AdminSpacesTab() {
  const getClient = useAdminStore((s) => s.getClient);
  const hasPermission = useAdminStore((s) => s.hasPermission);
  const setNotice = useAdminStore((s) => s.setNotice);

  const canWrite = hasPermission('content.write');
  const canPublish = hasPermission('content.publish');

  const [subTab, setSubTab] = useState<SpaceSubTab>('entrances');
  const [buildings, setBuildings] = useState<AdminBuildingRecord[]>([]);
  const [entrances, setEntrances] = useState<AdminEntranceRecord[]>([]);
  const [floors, setFloors] = useState<AdminFloorRecord[]>([]);
  const [rooms, setRooms] = useState<AdminRoomRecord[]>([]);
  const [facilities, setFacilities] = useState<AdminFacilityRecord[]>([]);
  const [loading, setLoading] = useState(true);

  // Quick-add form states
  const [buildingId, setBuildingId] = useState('bldg-norbert');
  const [floorId, setFloorId] = useState('');
  const [name, setName] = useState('');
  const [codeOrCat, setCodeOrCat] = useState('');
  const [levelIndex, setLevelIndex] = useState(1);
  const [status, setStatus] = useState<PublicationStatus>('draft');
  const [confidence, setConfidence] = useState<ConfidenceLevel>('provisional');
  const [confirmRouteImpact, setConfirmRouteImpact] = useState(false);

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const client = getClient();
      const [bRes, eRes, fRes, rRes, facRes] = await Promise.all([
        client.listBuildings({ per_page: 100 }),
        client.listEntrances(),
        client.listFloors(),
        client.listRooms(),
        client.listFacilities(),
      ]);
      setBuildings(bRes.data);
      setEntrances(eRes.data);
      setFloors(fRes.data);
      setRooms(rRes.data);
      setFacilities(facRes.data);
      if (fRes.data.length > 0 && !floorId) {
        setFloorId(fRes.data[0].id);
      }
    } catch (err) {
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to load campus spaces.',
      });
    } finally {
      setLoading(false);
    }
  }, [floorId, getClient, setNotice]);

  useEffect(() => {
    void loadAll();
  }, [loadAll]);

  const handleQuickCreate = async (e: FormEvent) => {
    e.preventDefault();
    try {
      const client = getClient();
      if (subTab === 'entrances') {
        await client.createEntrance({
          building_id: buildingId,
          name: name.trim(),
          access_type: 'main',
          status,
          confidence,
          confirm_route_impact: confirmRouteImpact,
        });
      } else if (subTab === 'floors') {
        await client.createFloor({
          building_id: buildingId,
          level_index: Number(levelIndex),
          name: name.trim(),
          elevation_m: Math.max(0, (Number(levelIndex) - 1) * 3.6),
          status,
          confidence,
        });
      } else if (subTab === 'rooms') {
        await client.createRoom({
          floor_id: floorId,
          room_code: codeOrCat.trim(),
          name: name.trim(),
          category: 'classroom',
          access_level: 'public',
          status,
          confidence,
        });
      } else {
        await client.createFacility({
          campus_id: 'campus-cjc-main',
          building_id: buildingId || null,
          name: name.trim(),
          category: codeOrCat.trim() || 'student_service',
          status,
          confidence,
        });
      }

      setName('');
      setCodeOrCat('');
      setConfirmRouteImpact(false);
      setNotice({ type: 'success', text: `Created ${subTab.slice(0, -1)} record and logged audit entry.` });
      await loadAll();
    } catch (err) {
      setNotice({
        type: 'error',
        text: err instanceof Error ? err.message : 'Failed to create record.',
      });
    }
  };

  return (
    <section aria-label="Floors, rooms, facilities, and entrances" className="space-y-4">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex flex-wrap gap-1.5">
          {(
            [
              ['entrances', 'Entrances', entrances.length, DoorOpen],
              ['floors', 'Floors', floors.length, Layers],
              ['rooms', 'Rooms', rooms.length, DoorOpen],
              ['facilities', 'Facilities', facilities.length, MapPin],
            ] as const
          ).map(([id, label, count, Icon]) => (
            <button
              key={id}
              type="button"
              onClick={() => setSubTab(id)}
              className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-1.5 text-xs font-semibold transition-colors ${
                subTab === id
                  ? 'border-cjc-red bg-cjc-red/10 text-cjc-red'
                  : 'border-slate-200 bg-white text-slate-700 hover:bg-slate-50'
              }`}
            >
              <Icon className="h-3.5 w-3.5" aria-hidden="true" />
              <span>{label}</span>
              <span className="rounded-full bg-slate-100 px-1.5 text-[10px] text-slate-600">
                {count}
              </span>
            </button>
          ))}
        </div>

        <button
          type="button"
          onClick={() => void loadAll()}
          className="inline-flex h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-white px-3 text-xs font-medium text-slate-700 hover:bg-slate-50"
        >
          <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Refresh</span>
        </button>
      </div>

      {canWrite && (
        <form
          onSubmit={handleQuickCreate}
          className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs"
        >
          <h3 className="mb-3 text-xs font-semibold uppercase tracking-wide text-slate-600">
            Add Verified / Draft {subTab.slice(0, -1)}
          </h3>
          <div className="grid grid-cols-1 gap-3 text-xs sm:grid-cols-2 lg:grid-cols-4">
            {subTab === 'rooms' ? (
              <select
                aria-label="Target floor"
                value={floorId}
                onChange={(e) => setFloorId(e.target.value)}
                required
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-2"
              >
                <option value="">Select Floor...</option>
                {floors.map((f) => (
                  <option key={f.id} value={f.id}>
                    {f.building_id} · {f.name}
                  </option>
                ))}
              </select>
            ) : (
              <select
                aria-label="Target building"
                value={buildingId}
                onChange={(e) => setBuildingId(e.target.value)}
                className="rounded-lg border border-slate-200 bg-white px-2.5 py-2"
              >
                {buildings.map((b) => (
                  <option key={b.id} value={b.id}>
                    {b.code ? `[${b.code}] ` : ''}
                    {b.name}
                  </option>
                ))}
              </select>
            )}

            <input
              required
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder={
                subTab === 'floors'
                  ? 'Floor label (e.g. Ground Floor)'
                  : subTab === 'entrances'
                    ? 'Entrance label'
                    : 'Name'
              }
              className="rounded-lg border border-slate-200 px-3 py-2"
            />

            {subTab === 'floors' && (
              <input
                type="number"
                value={levelIndex}
                onChange={(e) => setLevelIndex(Number(e.target.value))}
                placeholder="Level index (1..5)"
                className="rounded-lg border border-slate-200 px-3 py-2"
              />
            )}

            {(subTab === 'rooms' || subTab === 'facilities') && (
              <input
                required
                value={codeOrCat}
                onChange={(e) => setCodeOrCat(e.target.value)}
                placeholder={subTab === 'rooms' ? 'Room code (e.g. NRB-101)' : 'Category (e.g. clinic)'}
                className="rounded-lg border border-slate-200 px-3 py-2"
              />
            )}

            <div className="flex gap-2">
              <select
                aria-label="Record status"
                value={status}
                onChange={(e) => setStatus(e.target.value as PublicationStatus)}
                className="flex-1 rounded-lg border border-slate-200 bg-white px-2 py-2"
              >
                <option value="draft">Draft</option>
                <option value="in_review">In Review</option>
                <option value="published" disabled={!canPublish}>
                  Published
                </option>
              </select>
              <select
                aria-label="Record confidence"
                value={confidence}
                onChange={(e) => setConfidence(e.target.value as ConfidenceLevel)}
                className="flex-1 rounded-lg border border-slate-200 bg-white px-2 py-2"
              >
                <option value="provisional">Provisional</option>
                <option value="owner_confirmed">Owner Confirmed</option>
              </select>
            </div>
          </div>

          <div className="mt-3 flex flex-wrap items-center justify-between gap-2">
            {subTab === 'entrances' && status === 'published' ? (
              <label className="inline-flex items-center gap-2 text-xs font-medium text-amber-900">
                <input
                  type="checkbox"
                  checked={confirmRouteImpact}
                  onChange={(e) => setConfirmRouteImpact(e.target.checked)}
                />
                <span>Confirm route-graph impact (bumps graph version)</span>
              </label>
            ) : (
              <span className="text-[11px] text-slate-500">
                Only add real, owner-confirmed campus floors, rooms, or facilities.
              </span>
            )}

            <button
              type="submit"
              disabled={subTab === 'rooms' && floors.length === 0}
              className="inline-flex items-center gap-1.5 rounded-lg bg-cjc-red px-3.5 py-2 text-xs font-semibold text-white hover:bg-cjc-red-dark disabled:opacity-50"
            >
              <Plus className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Save {subTab.slice(0, -1)}</span>
            </button>
          </div>
        </form>
      )}

      <div className="overflow-x-auto rounded-2xl border border-slate-200 bg-white shadow-xs">
        <table className="w-full min-w-[600px] border-collapse text-left text-xs">
          <thead>
            <tr className="border-b border-slate-200 bg-slate-50/80 text-[11px] font-semibold uppercase tracking-wide text-slate-500">
              <th className="px-4 py-3">Record</th>
              <th className="px-4 py-3">Parent / Binding</th>
              <th className="px-4 py-3">Status</th>
              <th className="px-4 py-3">Confidence</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-slate-100">
            {loading ? (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-slate-500">
                  Loading records...
                </td>
              </tr>
            ) : subTab === 'entrances' ? (
              entrances.map((ent) => (
                <tr key={ent.id}>
                  <td className="px-4 py-3 font-semibold text-slate-900">{ent.name}</td>
                  <td className="px-4 py-3 font-mono text-[11px] text-slate-600">
                    {ent.building_id} · node: {ent.node_id ?? 'unlinked'}
                  </td>
                  <td className="px-4 py-3">
                    <PublicationStatusBadge status={ent.status} />
                  </td>
                  <td className="px-4 py-3">
                    <AdminConfidenceBadge confidence={ent.confidence} />
                  </td>
                </tr>
              ))
            ) : subTab === 'floors' ? (
              floors.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-slate-500">
                    No floor plans added yet (pending official Cor Jesu College indoor plans).
                  </td>
                </tr>
              ) : (
                floors.map((fl) => (
                  <tr key={fl.id}>
                    <td className="px-4 py-3 font-semibold text-slate-900">
                      L{fl.level_index} — {fl.name}
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px] text-slate-600">
                      {fl.building_id} ({fl.elevation_m} m)
                    </td>
                    <td className="px-4 py-3">
                      <PublicationStatusBadge status={fl.status} />
                    </td>
                    <td className="px-4 py-3">
                      <AdminConfidenceBadge confidence={fl.confidence} />
                    </td>
                  </tr>
                ))
              )
            ) : subTab === 'rooms' ? (
              rooms.length === 0 ? (
                <tr>
                  <td colSpan={4} className="px-4 py-8 text-center text-slate-500">
                    No indoor rooms registered yet.
                  </td>
                </tr>
              ) : (
                rooms.map((rm) => (
                  <tr key={rm.id}>
                    <td className="px-4 py-3 font-semibold text-slate-900">
                      {rm.room_code} — {rm.name}
                    </td>
                    <td className="px-4 py-3 font-mono text-[11px] text-slate-600">
                      {rm.floor_id} ({rm.access_level})
                    </td>
                    <td className="px-4 py-3">
                      <PublicationStatusBadge status={rm.status} />
                    </td>
                    <td className="px-4 py-3">
                      <AdminConfidenceBadge confidence={rm.confidence} />
                    </td>
                  </tr>
                ))
              )
            ) : facilities.length === 0 ? (
              <tr>
                <td colSpan={4} className="px-4 py-8 text-center text-slate-500">
                  No campus facilities registered yet.
                </td>
              </tr>
            ) : (
              facilities.map((fac) => (
                <tr key={fac.id}>
                  <td className="px-4 py-3 font-semibold text-slate-900">{fac.name}</td>
                  <td className="px-4 py-3 font-mono text-[11px] text-slate-600">
                    {fac.category} · {fac.building_id ?? 'campus-wide'}
                  </td>
                  <td className="px-4 py-3">
                    <PublicationStatusBadge status={fac.status} />
                  </td>
                  <td className="px-4 py-3">
                    <AdminConfidenceBadge confidence={fac.confidence} />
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
