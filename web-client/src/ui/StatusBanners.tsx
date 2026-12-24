import { AlertCircle, RefreshCw, X } from 'lucide-react';
import { useCampusStore } from '../state/useCampusStore';

/**
 * Clear loading, API error, and non-blocking 3D asset failure feedback banners.
 * Ensures a failed 3D asset load never blocks campus search or metadata access.
 */
export function StatusBanners() {
  const campus = useCampusStore((s) => s.campus);
  const loadStatus = useCampusStore((s) => s.loadStatus);
  const loadError = useCampusStore((s) => s.loadError);
  const assetLoadError = useCampusStore((s) => s.assetLoadError);
  const loadCampus = useCampusStore((s) => s.loadCampus);
  const setAssetLoadError = useCampusStore((s) => s.setAssetLoadError);

  if (loadStatus === 'loading') {
    return (
      <div
        role="status"
        aria-label="Loading campus data"
        className="pointer-events-auto mx-auto mt-6 w-full max-w-sm rounded-xl border border-slate-200 bg-white/95 p-4 shadow-md"
      >
        <div className="flex items-center gap-3">
          <div className="h-4 w-4 animate-spin rounded-full border-2 border-slate-300 border-t-cjc-red" />
          <p className="text-xs font-medium text-slate-700">
            Loading Cor Jesu College campus manifest...
          </p>
        </div>
        <div className="mt-3 space-y-2">
          <div className="h-3 w-3/4 animate-pulse rounded bg-slate-200" />
          <div className="h-3 w-1/2 animate-pulse rounded bg-slate-100" />
        </div>
      </div>
    );
  }

  if (loadStatus === 'error') {
    return (
      <div
        role="alert"
        className="pointer-events-auto mx-auto mt-6 w-full max-w-md rounded-xl border border-red-200 bg-white p-4 shadow-md"
      >
        <div className="flex items-start gap-2.5">
          <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-cjc-red" aria-hidden="true" />
          <div className="min-w-0 flex-1">
            <p className="text-sm font-semibold text-slate-900">
              Unable to load campus data
            </p>
            <p className="mt-1 text-xs text-slate-600">{loadError}</p>
            <button
              type="button"
              onClick={() => void loadCampus()}
              className="mt-3 inline-flex min-h-9 items-center gap-1.5 rounded-lg bg-cjc-red px-3 py-1.5 text-xs font-semibold text-white hover:bg-cjc-red-dark"
            >
              <RefreshCw className="h-3.5 w-3.5" aria-hidden="true" />
              <span>Retry</span>
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <>
      {assetLoadError && (
        <div
          role="alert"
          className="pointer-events-auto mx-auto mt-2 flex w-full max-w-lg items-start justify-between gap-2.5 rounded-xl border border-amber-300 bg-amber-50/95 px-3.5 py-2.5 text-xs text-amber-950 shadow-sm"
        >
          <div className="flex items-start gap-2">
            <AlertCircle className="mt-0.5 h-4 w-4 shrink-0 text-amber-700" aria-hidden="true" />
            <span>
              <strong>3D Asset Notice:</strong> {assetLoadError} Search and
              campus metadata remain active.
            </span>
          </div>
          <button
            type="button"
            onClick={() => setAssetLoadError(null)}
            aria-label="Dismiss 3D asset notice"
            className="rounded p-1 text-amber-800 hover:bg-amber-100"
          >
            <X className="h-3.5 w-3.5" aria-hidden="true" />
          </button>
        </div>
      )}

      {campus && (
        <div className="pointer-events-none fixed bottom-3 left-3 z-20 hidden rounded-lg border border-slate-200/80 bg-white/90 px-2.5 py-1 text-[11px] text-slate-600 shadow-xs lg:block">
          <span>
            Provisional Prototype · Origin ~
            {campus.coordinateConfig.originWgs84.latitude.toFixed(4)}° N,{' '}
            {campus.coordinateConfig.originWgs84.longitude.toFixed(4)}° E ·
            Local Meters (X East, Y Up, Z North)
          </span>
        </div>
      )}
    </>
  );
}
