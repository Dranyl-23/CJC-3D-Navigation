import {
  Compass,
  Eye,
  FileWarning,
  Navigation,
  X,
} from 'lucide-react';
import type { Building } from '../campus-data/types';
import { FloorInspector } from '../indoor/FloorInspector';
import { useCampusStore } from '../state/useCampusStore';
import { ConfidenceBadge } from './ConfidenceBadge';

interface BuildingInfoPanelProps {
  building: Building;
}

/**
 * Concise destination details card displaying building metadata, confidence badge,
 * evidence register provenance, known unknowns, and scalable indoor floor section.
 */
export function BuildingInfoPanel({ building }: BuildingInfoPanelProps) {
  const selectBuilding = useCampusStore((s) => s.selectBuilding);
  const setRouteDestination = useCampusStore((s) => s.setRouteDestination);
  const setActivePanel = useCampusStore((s) => s.setActivePanel);

  const dims = building.blockoutSpec.estimatedDimensionsM;

  return (
    <article
      aria-label={`Details for ${building.name}`}
      className="flex flex-col gap-3.5"
    >
      <header className="flex items-start justify-between gap-2">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-1.5">
            <span className="rounded bg-slate-100 px-1.5 py-0.5 text-[11px] font-semibold tracking-wide text-slate-700">
              {building.code}
            </span>
            <ConfidenceBadge confidence={building.confidence} />
          </div>
          <h2 className="mt-1.5 text-base font-semibold leading-snug text-slate-950">
            {building.name}
          </h2>
          <p className="text-xs text-slate-500">{building.categoryLabel}</p>
        </div>
        <button
          type="button"
          onClick={() => selectBuilding(null, false)}
          aria-label="Close building details"
          className="flex h-8 w-8 shrink-0 items-center justify-center rounded-lg text-slate-500 hover:bg-slate-100 hover:text-slate-900"
        >
          <X className="h-4 w-4" aria-hidden="true" />
        </button>
      </header>

      <p className="text-xs leading-relaxed text-slate-700">
        {building.description}
      </p>

      <div className="grid grid-cols-2 gap-2">
        <button
          type="button"
          onClick={() => selectBuilding(building.id, true)}
          className="flex min-h-10 items-center justify-center gap-1.5 rounded-lg bg-cjc-red px-3 py-2 text-xs font-semibold text-white shadow-sm transition-colors hover:bg-cjc-red-dark"
        >
          <Eye className="h-3.5 w-3.5" aria-hidden="true" />
          <span>Focus View</span>
        </button>
        <button
          type="button"
          onClick={() => {
            setRouteDestination(building.id);
            setActivePanel('directions');
          }}
          className="flex min-h-10 items-center justify-center gap-1.5 rounded-lg border border-slate-300 bg-white px-3 py-2 text-xs font-semibold text-slate-800 transition-colors hover:bg-slate-50"
        >
          <Navigation className="h-3.5 w-3.5 text-cjc-red" aria-hidden="true" />
          <span>Directions</span>
        </button>
      </div>

      {/* Scalable Floor & Room Inspector */}
      <FloorInspector building={building} />

      {/* Evidence Provenance & Known Unknowns */}
      <section
        aria-label="Provenance and known unknowns"
        className="rounded-xl border border-slate-200 bg-white p-3.5"
      >
        <div className="flex items-center justify-between gap-2 text-xs font-semibold text-slate-800">
          <span className="flex items-center gap-1.5">
            <Compass className="h-3.5 w-3.5 text-slate-500" aria-hidden="true" />
            <span>Evidence &amp; Dimensions</span>
          </span>
          <span className="text-[11px] font-medium text-slate-500">
            Refs: {building.sourceReferences.join(', ') || 'None'}
          </span>
        </div>

        <p className="mt-1.5 text-xs text-slate-600">
          Blockout envelope:{' '}
          <span className="font-medium text-slate-800">
            ~{dims.width}m × {dims.depth}m × {dims.height}m
          </span>{' '}
          <span className="text-amber-800">(estimated, not surveyed)</span>
        </p>

        {building.knownUnknowns.length > 0 && (
          <div className="mt-2.5 border-t border-slate-100 pt-2.5">
            <p className="flex items-center gap-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-600">
              <FileWarning className="h-3.5 w-3.5 text-amber-700" aria-hidden="true" />
              <span>Pending Owner Verification</span>
            </p>
            <ul className="mt-1.5 list-disc space-y-1 pl-4 text-xs text-slate-600">
              {building.knownUnknowns.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        )}
      </section>
    </article>
  );
}
