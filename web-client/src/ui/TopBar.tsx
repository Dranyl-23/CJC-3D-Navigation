import { Box, ListFilter, MapPin, ShieldCheck } from 'lucide-react';
import { SearchBar } from '../search/SearchBar';
import { useCampusStore } from '../state/useCampusStore';
import { ConfidenceBadge } from './ConfidenceBadge';

/**
 * Compact map-first top bar: CJC identity, search input, and 3D / Accessible 2D toggle.
 */
export function TopBar() {
  const campus = useCampusStore((s) => s.campus);
  const webglAvailable = useCampusStore((s) => s.webglAvailable);
  const forceTextFallback = useCampusStore((s) => s.forceTextFallback);
  const setForceTextFallback = useCampusStore((s) => s.setForceTextFallback);

  const showingFallback = !webglAvailable || forceTextFallback;

  return (
    <header
      aria-label="Cor Jesu College campus navigation header"
      className="pointer-events-none flex flex-wrap items-center justify-between gap-2.5 px-3 pt-3 sm:px-4 sm:pt-4"
    >
      {/* Campus Identity Pill */}
      <div className="pointer-events-auto flex items-center gap-2.5 rounded-xl border border-slate-200/90 bg-white/95 px-3 py-2 shadow-sm">
        <span
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg bg-cjc-red text-white shadow-xs"
          aria-hidden="true"
        >
          <MapPin className="h-4 w-4" />
        </span>
        <div className="min-w-0">
          <div className="flex items-center gap-2">
            <h1 className="truncate text-sm font-semibold tracking-tight text-slate-950">
              {campus?.name ?? 'Cor Jesu College, Inc.'}
            </h1>
            {campus && <ConfidenceBadge confidence={campus.confidence} />}
          </div>
          <p className="hidden truncate text-[11px] text-slate-500 sm:block">
            {campus?.locationLabel ?? 'Digos City, Davao del Sur'} · 3D Smart Campus Prototype
          </p>
        </div>
      </div>

      {/* Immediately Visible Destination Search */}
      <div className="pointer-events-auto order-3 w-full sm:order-2 sm:w-auto sm:flex-1 sm:max-w-md">
        <SearchBar />
      </div>

      {/* 3D / Accessible 2D Text View Switcher & Subtle Admin Portal Entry */}
      <div className="pointer-events-auto order-2 flex items-center gap-2 sm:order-3">
        <a
          href="#/admin"
          aria-label="Open Campus Admin CMS"
          title="Campus Content Management & Governance Portal"
          className="flex h-11 items-center gap-1.5 rounded-xl border border-slate-200/90 bg-white/95 px-3 text-xs font-semibold text-slate-700 shadow-sm transition-colors hover:border-cjc-red/50 hover:text-cjc-red"
        >
          <ShieldCheck className="h-4 w-4 text-slate-500" aria-hidden="true" />
          <span className="hidden md:inline">Admin</span>
        </a>

        <button
          type="button"
          onClick={() => setForceTextFallback(!forceTextFallback)}
          disabled={!webglAvailable}
          aria-pressed={showingFallback}
          title={
            webglAvailable
              ? 'Switch between interactive 3D map and accessible 2D text directory'
              : 'WebGL is unavailable on this browser; showing accessible 2D text view'
          }
          className="flex h-11 items-center gap-2 rounded-xl border border-slate-200/90 bg-white/95 px-3 text-xs font-semibold text-slate-800 shadow-sm transition-colors hover:border-cjc-red/50 hover:text-cjc-red disabled:cursor-not-allowed disabled:opacity-70"
        >
          {showingFallback ? (
            <>
              <Box className="h-4 w-4 text-cjc-red" aria-hidden="true" />
              <span className="hidden sm:inline">3D View</span>
            </>
          ) : (
            <>
              <ListFilter className="h-4 w-4 text-slate-600" aria-hidden="true" />
              <span className="hidden sm:inline">2D / Text View</span>
            </>
          )}
        </button>
      </div>
    </header>
  );
}
