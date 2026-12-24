import { AlertTriangle, Building2, Navigation } from 'lucide-react';
import { useCampusStore } from '../state/useCampusStore';
import { ConfidenceBadge } from './ConfidenceBadge';

/**
 * Keyboard-accessible campus building directory inside the floating explore panel.
 * Guarantees every 3D-selectable entity has an accessible non-3D UI equivalent.
 */
export function ExploreDirectory() {
  const buildings = useCampusStore((s) => s.buildings);
  const selectedBuildingId = useCampusStore((s) => s.selectedBuildingId);
  const selectBuilding = useCampusStore((s) => s.selectBuilding);
  const setActivePanel = useCampusStore((s) => s.setActivePanel);

  return (
    <section aria-label="Campus reference buildings" className="flex flex-col gap-3">
      <div className="flex items-center justify-between gap-2">
        <div>
          <h2 className="text-sm font-semibold text-slate-900">
            Campus Directory
          </h2>
          <p className="text-xs text-slate-500">
            {buildings.length} published provisional reference{' '}
            {buildings.length === 1 ? 'structure' : 'structures'}
          </p>
        </div>
        <button
          type="button"
          onClick={() => setActivePanel('directions')}
          className="inline-flex min-h-9 items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-50 px-2.5 py-1.5 text-xs font-medium text-slate-800 hover:border-cjc-red/50 hover:text-cjc-red"
        >
          <Navigation className="h-3.5 w-3.5 text-cjc-red" aria-hidden="true" />
          <span>Directions</span>
        </button>
      </div>

      <div className="rounded-xl border border-amber-200/90 bg-amber-50/80 p-3 text-xs text-amber-950">
        <div className="flex items-start gap-2">
          <AlertTriangle
            className="mt-0.5 h-4 w-4 shrink-0 text-amber-700"
            aria-hidden="true"
          />
          <p className="leading-relaxed">
            <strong>Provisional Phase 1 Prototype:</strong> Geometry and relative
            placement reflect initial visual references only (EV-001–EV-003).
            Official building names, dimensions, rooms, and verified routes are
            pending owner confirmation.
          </p>
        </div>
      </div>

      {buildings.length === 0 ? (
        <p className="rounded-xl border border-slate-200 bg-slate-50 p-4 text-center text-xs text-slate-600">
          No published buildings available.
        </p>
      ) : (
        <ul className="space-y-2" aria-label="Published buildings list">
          {buildings.map((building) => {
            const isSelected = building.id === selectedBuildingId;
            return (
              <li key={building.id}>
                <button
                  type="button"
                  onClick={() => selectBuilding(building.id, true)}
                  aria-current={isSelected ? 'true' : undefined}
                  className={`flex w-full items-start justify-between gap-2.5 rounded-xl border p-3 text-left transition-colors ${
                    isSelected
                      ? 'border-cjc-red bg-cjc-red-soft/70'
                      : 'border-slate-200 bg-white hover:border-slate-300 hover:bg-slate-50/70'
                  }`}
                >
                  <div className="flex min-w-0 items-start gap-2.5">
                    <span
                      className={`mt-0.5 flex h-8 w-8 shrink-0 items-center justify-center rounded-lg ${
                        isSelected
                          ? 'bg-cjc-red text-white'
                          : 'bg-slate-100 text-slate-600'
                      }`}
                      aria-hidden="true"
                    >
                      <Building2 className="h-4 w-4" />
                    </span>
                    <div className="min-w-0">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[10px] font-semibold text-slate-700">
                          {building.code}
                        </span>
                        <ConfidenceBadge confidence={building.confidence} />
                      </div>
                      <p className="mt-1 text-xs font-semibold text-slate-900">
                        {building.name}
                      </p>
                      <p className="mt-0.5 line-clamp-2 text-[11px] text-slate-600">
                        Refs: {building.sourceReferences.join(', ')} · ~
                        {building.blockoutSpec.estimatedStoreys}{' '}
                        {building.blockoutSpec.estimatedStoreys === 1
                          ? 'storey'
                          : 'storeys'}{' '}
                        (estimated)
                      </p>
                    </div>
                  </div>
                </button>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
