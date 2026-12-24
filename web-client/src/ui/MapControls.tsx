import {
  Compass,
  Layers,
  Minus,
  Navigation,
  Plus,
  RotateCcw,
} from 'lucide-react';
import { useState } from 'react';
import { useCampusStore, type SceneLayersState } from '../state/useCampusStore';

interface MapControlsProps {
  compassNeedleRef: React.RefObject<HTMLDivElement | null>;
}

const LAYER_LABELS: Array<{ key: keyof SceneLayersState; label: string }> = [
  { key: 'buildings', label: 'Buildings' },
  { key: 'walkways', label: 'Visual Walkways' },
  { key: 'vegetation', label: 'Palms & Planting' },
  { key: 'labels', label: 'Building Labels' },
];

/**
 * Compact floating right-side 3D viewport controls (zoom, reset, compass, layers, directions).
 */
export function MapControls({ compassNeedleRef }: MapControlsProps) {
  const layers = useCampusStore((s) => s.layers);
  const activePanel = useCampusStore((s) => s.activePanel);
  const showPerfStats = useCampusStore((s) => s.showPerfStats);
  const toggleLayer = useCampusStore((s) => s.toggleLayer);
  const togglePerfStats = useCampusStore((s) => s.togglePerfStats);
  const dispatchCameraPreset = useCampusStore((s) => s.dispatchCameraPreset);
  const setActivePanel = useCampusStore((s) => s.setActivePanel);

  const [layersOpen, setLayersOpen] = useState(false);

  return (
    <aside
      aria-label="Map camera and layer controls"
      className="pointer-events-auto flex flex-col items-end gap-2"
    >
      {/* Compass / Reset Orientation */}
      <button
        type="button"
        onClick={() => dispatchCameraPreset('reset')}
        title="Reset view to campus overview (North)"
        aria-label="Reset camera view to campus overview"
        className="flex h-11 w-11 items-center justify-center rounded-xl border border-slate-200/90 bg-white/95 text-slate-800 shadow-sm transition-colors hover:border-cjc-red/50 hover:text-cjc-red"
      >
        <div
          ref={compassNeedleRef}
          className="flex items-center justify-center transition-transform duration-75"
        >
          <Compass className="h-5 w-5" aria-hidden="true" />
        </div>
      </button>

      {/* Zoom & Reset Cluster */}
      <div className="flex flex-col overflow-hidden rounded-xl border border-slate-200/90 bg-white/95 shadow-sm">
        <button
          type="button"
          onClick={() => dispatchCameraPreset('zoom_in')}
          title="Zoom in"
          aria-label="Zoom in"
          className="flex h-11 w-11 items-center justify-center border-b border-slate-100 text-slate-800 hover:bg-slate-50 hover:text-cjc-red"
        >
          <Plus className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => dispatchCameraPreset('zoom_out')}
          title="Zoom out"
          aria-label="Zoom out"
          className="flex h-11 w-11 items-center justify-center border-b border-slate-100 text-slate-800 hover:bg-slate-50 hover:text-cjc-red"
        >
          <Minus className="h-4 w-4" aria-hidden="true" />
        </button>
        <button
          type="button"
          onClick={() => dispatchCameraPreset('overview')}
          title="Reset campus overview"
          aria-label="Reset campus overview"
          className="flex h-11 w-11 items-center justify-center text-slate-800 hover:bg-slate-50 hover:text-cjc-red"
        >
          <RotateCcw className="h-4 w-4" aria-hidden="true" />
        </button>
      </div>

      {/* Directions Toggle */}
      <button
        type="button"
        onClick={() =>
          setActivePanel(activePanel === 'directions' ? 'explore' : 'directions')
        }
        aria-pressed={activePanel === 'directions'}
        title="Campus directions"
        aria-label="Open campus directions panel"
        className={`flex h-11 w-11 items-center justify-center rounded-xl border shadow-sm transition-colors ${
          activePanel === 'directions'
            ? 'border-cjc-red bg-cjc-red text-white'
            : 'border-slate-200/90 bg-white/95 text-slate-800 hover:border-cjc-red/50 hover:text-cjc-red'
        }`}
      >
        <Navigation className="h-4 w-4" aria-hidden="true" />
      </button>

      {/* Layer Toggles Popover */}
      <div className="relative">
        <button
          type="button"
          onClick={() => setLayersOpen((o) => !o)}
          aria-expanded={layersOpen}
          aria-label="Toggle map layers"
          title="Map layers"
          className={`flex h-11 w-11 items-center justify-center rounded-xl border shadow-sm transition-colors ${
            layersOpen
              ? 'border-cjc-red bg-cjc-red text-white'
              : 'border-slate-200/90 bg-white/95 text-slate-800 hover:border-cjc-red/50 hover:text-cjc-red'
          }`}
        >
          <Layers className="h-4 w-4" aria-hidden="true" />
        </button>

        {layersOpen && (
          <div
            role="group"
            aria-label="Scene layer visibility"
            className="absolute bottom-0 right-13 w-48 rounded-xl border border-slate-200 bg-white/98 p-2.5 shadow-lg"
          >
            <p className="px-1 pb-1.5 text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              Scene Layers
            </p>
            <div className="space-y-1">
              {LAYER_LABELS.map(({ key, label }) => (
                <label
                  key={key}
                  className="flex cursor-pointer items-center justify-between rounded-lg px-2 py-1.5 text-xs text-slate-800 hover:bg-slate-50"
                >
                  <span>{label}</span>
                  <input
                    type="checkbox"
                    checked={layers[key]}
                    onChange={() => toggleLayer(key)}
                    className="h-4 w-4 rounded border-slate-300 accent-cjc-red"
                  />
                </label>
              ))}
              <div className="my-1 border-t border-slate-100" />
              <label className="flex cursor-pointer items-center justify-between rounded-lg px-2 py-1.5 text-xs text-slate-600 hover:bg-slate-50">
                <span>Perf Stats (QA)</span>
                <input
                  type="checkbox"
                  checked={showPerfStats}
                  onChange={togglePerfStats}
                  className="h-4 w-4 rounded border-slate-300 accent-cjc-red"
                />
              </label>
            </div>
          </div>
        )}
      </div>
    </aside>
  );
}
