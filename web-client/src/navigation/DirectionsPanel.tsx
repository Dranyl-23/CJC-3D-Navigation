import {
  AlertCircle,
  LocateFixed,
  Navigation,
  RouteOff,
  X,
} from 'lucide-react';
import type { RouteProfileId } from '../campus-data/types';
import { useCampusStore } from '../state/useCampusStore';

/**
 * Map-first Directions & Route Preview Panel.
 * Honors Engineering Rules #2 & #9:
 * - Never fabricates a straight-line route when graph edges are unconfigured.
 * - Never guesses indoor live positioning; outdoor GPS is strictly opt-in with denial handling.
 */
export function DirectionsPanel() {
  const buildings = useCampusStore((s) => s.buildings);
  const routeOriginId = useCampusStore((s) => s.routeOriginId);
  const routeDestinationId = useCampusStore((s) => s.routeDestinationId);
  const routeProfile = useCampusStore((s) => s.routeProfile);
  const routeResult = useCampusStore((s) => s.routeResult);
  const locationPermission = useCampusStore((s) => s.locationPermission);
  const locationMessage = useCampusStore((s) => s.locationMessage);

  const setRouteOrigin = useCampusStore((s) => s.setRouteOrigin);
  const setRouteDestination = useCampusStore((s) => s.setRouteDestination);
  const setRouteProfile = useCampusStore((s) => s.setRouteProfile);
  const calculateRoute = useCampusStore((s) => s.calculateRoute);
  const clearRoute = useCampusStore((s) => s.clearRoute);
  const setActivePanel = useCampusStore((s) => s.setActivePanel);
  const setLocationState = useCampusStore((s) => s.setLocationState);

  const handleRequestOutdoorGps = () => {
    if (typeof navigator === 'undefined' || !('geolocation' in navigator)) {
      setLocationState(
        'unavailable',
        'Browser geolocation is unavailable on this device. Please select a starting campus landmark manually.',
      );
      return;
    }

    setLocationState('requesting', 'Requesting outdoor location permission...');
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const accuracyM = Math.round(position.coords.accuracy);
        setLocationState(
          'granted_outdoor',
          `Outdoor GPS signal detected (±${accuracyM} m). Outdoor coordinate snapping activates once verified campus graph nodes are published in Phase 4.`,
        );
      },
      (error) => {
        if (error.code === error.PERMISSION_DENIED) {
          setLocationState(
            'denied',
            'Location permission was denied. You can choose any starting landmark manually below.',
          );
        } else {
          setLocationState(
            'unavailable',
            'Outdoor location could not be determined reliably. Please select a starting landmark manually.',
          );
        }
      },
      { enableHighAccuracy: false, timeout: 8000, maximumAge: 60000 },
    );
  };

  return (
    <section
      aria-label="Campus route planner"
      className="flex flex-col gap-3.5"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <Navigation className="h-4 w-4 text-cjc-red" aria-hidden="true" />
          <h2 className="text-sm font-semibold text-slate-900">
            Campus Directions
          </h2>
        </div>
        <button
          type="button"
          onClick={() => setActivePanel('explore')}
          aria-label="Close directions panel"
          className="flex h-8 w-8 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      <div className="space-y-3">
        <div>
          <label
            htmlFor="route-origin-select"
            className="block text-xs font-medium text-slate-700"
          >
            Starting point (manual selection)
          </label>
          <select
            id="route-origin-select"
            value={routeOriginId ?? ''}
            onChange={(e) => setRouteOrigin(e.target.value || null)}
            className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-sm text-slate-900 focus:border-cjc-red focus:outline-none"
          >
            <option value="">Choose a starting landmark...</option>
            {buildings.map((b) => (
              <option key={b.id} value={b.id}>
                [{b.code}] {b.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <label
            htmlFor="route-dest-select"
            className="block text-xs font-medium text-slate-700"
          >
            Destination
          </label>
          <select
            id="route-dest-select"
            value={routeDestinationId ?? ''}
            onChange={(e) => setRouteDestination(e.target.value || null)}
            className="mt-1 h-10 w-full rounded-lg border border-slate-300 bg-white px-2.5 text-sm text-slate-900 focus:border-cjc-red focus:outline-none"
          >
            <option value="">Choose a destination...</option>
            {buildings.map((b) => (
              <option key={b.id} value={b.id}>
                [{b.code}] {b.name}
              </option>
            ))}
          </select>
        </div>

        <div>
          <span className="block text-xs font-medium text-slate-700">
            Route profile
          </span>
          <div className="mt-1 grid grid-cols-2 gap-2">
            {(
              [
                { id: 'standard_walking', label: 'Standard Walking' },
                { id: 'step_free', label: 'Step-Free (Accessible)' },
              ] as Array<{ id: RouteProfileId; label: string }>
            ).map((opt) => (
              <button
                key={opt.id}
                type="button"
                onClick={() => setRouteProfile(opt.id)}
                aria-pressed={routeProfile === opt.id}
                className={`min-h-10 rounded-lg border px-2.5 py-1.5 text-xs font-medium transition-colors ${
                  routeProfile === opt.id
                    ? 'border-cjc-red bg-cjc-red-soft text-cjc-red'
                    : 'border-slate-200 bg-white text-slate-700 hover:border-slate-300'
                }`}
              >
                {opt.label}
              </button>
            ))}
          </div>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => void calculateRoute()}
            className="min-h-10 flex-1 rounded-lg bg-cjc-red px-3.5 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-cjc-red-dark"
          >
            Check Verified Route
          </button>
          <button
            type="button"
            onClick={clearRoute}
            className="min-h-10 rounded-lg border border-slate-200 bg-white px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-50"
          >
            Clear
          </button>
        </div>

        <button
          type="button"
          onClick={handleRequestOutdoorGps}
          className="flex min-h-10 w-full items-center justify-center gap-2 rounded-lg border border-slate-200 bg-slate-50 px-3 py-2 text-xs font-medium text-slate-700 hover:bg-slate-100"
        >
          <LocateFixed className="h-3.5 w-3.5 text-slate-600" aria-hidden="true" />
          <span>Use Optional Outdoor GPS</span>
        </button>

        {locationMessage && (
          <div
            role="status"
            className={`flex items-start gap-2 rounded-lg border p-2.5 text-xs ${
              locationPermission === 'denied' || locationPermission === 'unavailable'
                ? 'border-amber-200 bg-amber-50 text-amber-900'
                : 'border-slate-200 bg-slate-50 text-slate-700'
            }`}
          >
            <AlertCircle className="mt-0.5 h-3.5 w-3.5 shrink-0" aria-hidden="true" />
            <span>{locationMessage}</span>
          </div>
        )}
      </div>

      {routeResult && !routeResult.ok && (
        <div
          role="status"
          className="rounded-xl border border-amber-200 bg-amber-50/90 p-3.5"
        >
          <div className="flex items-start gap-2.5">
            <RouteOff
              className="mt-0.5 h-4 w-4 shrink-0 text-amber-800"
              aria-hidden="true"
            />
            <div>
              <p className="text-xs font-semibold text-amber-950">
                {routeResult.title}
              </p>
              <p className="mt-1 text-xs leading-relaxed text-amber-900">
                {routeResult.message}
              </p>
            </div>
          </div>
        </div>
      )}

      {routeResult && routeResult.ok && (
        <div className="rounded-xl border border-slate-200 bg-white p-3.5">
          <p className="text-xs font-semibold text-slate-900">
            Distance: {routeResult.totalDistanceM.toFixed(0)} m
          </p>
          <ol className="mt-2 list-decimal space-y-1.5 pl-4 text-xs text-slate-700">
            {routeResult.instructions.map((s) => (
              <li key={s.step}>{s.text}</li>
            ))}
          </ol>
        </div>
      )}
    </section>
  );
}
