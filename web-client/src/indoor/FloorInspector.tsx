import { Layers, Lock, DoorOpen } from 'lucide-react';
import type { Building } from '../campus-data/types';
import { useCampusStore } from '../state/useCampusStore';
import { ConfidenceBadge } from '../ui/ConfidenceBadge';

interface FloorInspectorProps {
  building: Building;
}

/**
 * Scalable indoor navigation module (Phase 5 ready).
 * Renders verified floor selector & rooms when present; displays an honest Phase 1
 * status notice without inventing floor counts or room numbers when unconfigured.
 */
export function FloorInspector({ building }: FloorInspectorProps) {
  const selectedFloorId = useCampusStore((s) => s.selectedFloorId);
  const selectFloor = useCampusStore((s) => s.selectFloor);

  if (building.floors.length === 0) {
    return (
      <section
        aria-label="Indoor floors and rooms"
        className="rounded-xl border border-slate-200 bg-slate-50/90 p-3.5"
      >
        <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-slate-700">
          <Layers className="h-3.5 w-3.5 text-cjc-red" aria-hidden="true" />
          <span>Floors &amp; Indoor Rooms</span>
        </div>
        <p className="mt-1.5 text-xs leading-relaxed text-slate-600">
          Verified floor plans, room numbers, and indoor connectors have not been
          supplied for this building yet (scheduled for Phase 5). No provisional
          rooms are fabricated.
        </p>
        <p className="mt-1.5 text-[11px] font-medium text-slate-500">
          Estimated visual massing: ~{building.blockoutSpec.estimatedStoreys}{' '}
          {building.blockoutSpec.estimatedStoreys === 1 ? 'storey' : 'storeys'}{' '}
          (unverified)
        </p>
      </section>
    );
  }

  const activeFloor =
    building.floors.find((f) => f.id === selectedFloorId) ?? building.floors[0];

  return (
    <section
      aria-label="Indoor floors and rooms"
      className="rounded-xl border border-slate-200 bg-white p-3.5"
    >
      <div className="flex items-center justify-between gap-2">
        <h3 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-700">
          <Layers className="h-3.5 w-3.5 text-cjc-red" aria-hidden="true" />
          <span>Floors ({building.floors.length})</span>
        </h3>
        {activeFloor && <ConfidenceBadge confidence={activeFloor.confidence} />}
      </div>

      <div className="mt-2.5 flex flex-wrap gap-1.5" role="tablist" aria-label="Select floor">
        {building.floors.map((floor) => {
          const isSelected = floor.id === activeFloor?.id;
          return (
            <button
              key={floor.id}
              type="button"
              role="tab"
              aria-selected={isSelected}
              onClick={() => selectFloor(floor.id)}
              className={`min-h-9 rounded-lg border px-2.5 py-1 text-xs font-medium transition-colors ${
                isSelected
                  ? 'border-cjc-red bg-cjc-red text-white'
                  : 'border-slate-200 bg-slate-50 text-slate-700 hover:border-slate-300'
              }`}
            >
              {floor.name}
            </button>
          );
        })}
      </div>

      {activeFloor && (
        <div className="mt-3 space-y-1.5">
          {activeFloor.rooms.length === 0 ? (
            <p className="text-xs text-slate-500">
              No published rooms recorded on {activeFloor.name}.
            </p>
          ) : (
            activeFloor.rooms.map((room) => (
              <div
                key={room.id}
                className="flex items-center justify-between gap-2 rounded-lg border border-slate-100 bg-slate-50 px-2.5 py-2"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <DoorOpen className="h-3.5 w-3.5 shrink-0 text-slate-500" aria-hidden="true" />
                    <span className="text-xs font-semibold text-slate-800">
                      {room.roomCode}
                    </span>
                    <span className="truncate text-xs text-slate-700">
                      {room.name}
                    </span>
                  </div>
                </div>
                {room.accessLevel !== 'public' && (
                  <span className="inline-flex items-center gap-1 rounded bg-slate-200 px-1.5 py-0.5 text-[10px] font-medium text-slate-700">
                    <Lock className="h-2.5 w-2.5" aria-hidden="true" />
                    {room.accessLevel === 'staff_only' ? 'Staff' : 'Restricted'}
                  </span>
                )}
              </div>
            ))
          )}
        </div>
      )}
    </section>
  );
}
