import { Building2, Compass, Navigation } from 'lucide-react';
import { useCampusStore } from '../state/useCampusStore';
import { ConfidenceBadge } from '../ui/ConfidenceBadge';

/**
 * Full-featured accessible 2D / Text campus view (quality/performance.md & ui-ux/design-system.md).
 * Automatically shown when WebGL is unavailable/lost or manually toggled by the user.
 */
export function FallbackCampusView() {
  const campus = useCampusStore((s) => s.campus);
  const buildings = useCampusStore((s) => s.buildings);
  const selectedBuildingId = useCampusStore((s) => s.selectedBuildingId);
  const webglAvailable = useCampusStore((s) => s.webglAvailable);
  const selectBuilding = useCampusStore((s) => s.selectBuilding);
  const setActivePanel = useCampusStore((s) => s.setActivePanel);

  return (
    <main
      aria-label="Accessible 2D text campus overview"
      className="h-full w-full overflow-y-auto bg-slate-100 px-4 pb-28 pt-36 sm:pt-24 lg:pl-[25rem] lg:pr-20"
    >
      <div className="mx-auto max-w-3xl space-y-4">
        <div className="rounded-2xl border border-slate-200 bg-white p-5 shadow-xs">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-cjc-red">
                Accessible 2D / Text Mode
              </p>
              <h2 className="mt-1 text-lg font-semibold text-slate-950">
                {campus?.name ?? 'Cor Jesu College, Inc.'}
              </h2>
              <p className="text-xs text-slate-600">
                {campus?.locationLabel ?? 'Digos City, Davao del Sur, Philippines'}
              </p>
            </div>
            {campus && <ConfidenceBadge confidence={campus.confidence} size="md" />}
          </div>

          {!webglAvailable && (
            <p className="mt-3 rounded-lg border border-amber-200 bg-amber-50 px-3 py-2 text-xs text-amber-900">
              WebGL 3D rendering is not available in this browser session. You
              have full access to destination search, building metadata,
              provenance status, and route checks in this text view.
            </p>
          )}

          {campus && (
            <div className="mt-3 flex flex-wrap items-center gap-3 text-xs text-slate-600">
              <span className="inline-flex items-center gap-1">
                <Compass className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
                Provisional origin:{' '}
                {campus.coordinateConfig.originWgs84.latitude.toFixed(5)}° N,{' '}
                {campus.coordinateConfig.originWgs84.longitude.toFixed(5)}° E
              </span>
              <button
                type="button"
                onClick={() => setActivePanel('directions')}
                className="inline-flex items-center gap-1 font-semibold text-cjc-red hover:underline"
              >
                <Navigation className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Open Directions</span>
              </button>
            </div>
          )}
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          {buildings.map((building) => {
            const isSelected = building.id === selectedBuildingId;
            return (
              <button
                key={building.id}
                type="button"
                onClick={() => selectBuilding(building.id, false)}
                aria-current={isSelected ? 'true' : undefined}
                className={`flex flex-col rounded-2xl border p-4 text-left transition-colors ${
                  isSelected
                    ? 'border-cjc-red bg-white ring-2 ring-cjc-red/20'
                    : 'border-slate-200 bg-white hover:border-slate-300'
                }`}
              >
                <div className="flex items-center justify-between gap-2">
                  <span className="inline-flex items-center gap-1.5 text-xs font-semibold text-slate-700">
                    <Building2 className="h-4 w-4 text-cjc-red" aria-hidden="true" />
                    {building.code}
                  </span>
                  <ConfidenceBadge confidence={building.confidence} />
                </div>
                <h3 className="mt-2 text-sm font-semibold text-slate-950">
                  {building.name}
                </h3>
                <p className="mt-1 text-xs leading-relaxed text-slate-600">
                  {building.description}
                </p>
                <p className="mt-3 text-[11px] font-medium text-slate-500">
                  Local center (estimated): X {building.blockoutSpec.position.x}m, Z{' '}
                  {building.blockoutSpec.position.z}m · Refs:{' '}
                  {building.sourceReferences.join(', ')}
                </p>
              </button>
            );
          })}
        </div>
      </div>
    </main>
  );
}
