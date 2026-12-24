import { ChevronDown, ChevronUp, PanelLeftClose, PanelLeftOpen } from 'lucide-react';
import { lazy, Suspense, useEffect, useRef, useState } from 'react';
import { FallbackCampusView } from '../accessibility/FallbackCampusView';
import { LiveAnnouncer } from '../accessibility/LiveAnnouncer';
import { DirectionsPanel } from '../navigation/DirectionsPanel';
import { detectWebGLSupport } from '../scene/webglSupport';
import { useCampusStore } from '../state/useCampusStore';
import { BuildingInfoPanel } from './BuildingInfoPanel';
import { ExploreDirectory } from './ExploreDirectory';
import { MapControls } from './MapControls';
import { StatusBanners } from './StatusBanners';
import { TopBar } from './TopBar';

// Code-split the Three.js / R3F bundle so initial UI & 2D fallback stay lightweight
const LazyCampusScene = lazy(() =>
  import('../scene/CampusScene').then((mod) => ({ default: mod.CampusScene })),
);

/**
 * Responsive map-first application shell (engineering/frontend-engineering.md).
 * Renders a single accessible panel instance that adapts between a floating desktop
 * side card (>=1024px) and a collapsible mobile bottom sheet (<1024px), avoiding
 * duplicate form IDs or duplicated ARIA landmarks.
 */
export function AppShell() {
  const buildings = useCampusStore((s) => s.buildings);
  const selectedBuildingId = useCampusStore((s) => s.selectedBuildingId);
  const activePanel = useCampusStore((s) => s.activePanel);
  const mobileSheetOpen = useCampusStore((s) => s.mobileSheetOpen);
  const webglAvailable = useCampusStore((s) => s.webglAvailable);
  const forceTextFallback = useCampusStore((s) => s.forceTextFallback);
  const showPerfStats = useCampusStore((s) => s.showPerfStats);
  const loadCampus = useCampusStore((s) => s.loadCampus);
  const setWebglAvailable = useCampusStore((s) => s.setWebglAvailable);
  const setReducedMotion = useCampusStore((s) => s.setReducedMotion);
  const setMobileSheetOpen = useCampusStore((s) => s.setMobileSheetOpen);
  const dismissTransientPanels = useCampusStore((s) => s.dismissTransientPanels);

  const compassNeedleRef = useRef<HTMLDivElement>(null);
  const perfHudRef = useRef<HTMLDivElement>(null);
  const [desktopPanelCollapsed, setDesktopPanelCollapsed] = useState(false);
  const [isDesktop, setIsDesktop] = useState<boolean>(() => {
    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return true;
    }
    const mq = window.matchMedia('(min-width: 1024px)');
    return mq.matches || window.innerWidth >= 1024;
  });

  const selectedBuilding =
    buildings.find((b) => b.id === selectedBuildingId) ?? null;

  // Bootstrap campus data, WebGL check, viewport breakpoint, and reduced-motion preference
  useEffect(() => {
    setWebglAvailable(detectWebGLSupport());
    void loadCampus();

    if (typeof window === 'undefined' || typeof window.matchMedia !== 'function') {
      return undefined;
    }

    const motionMq = window.matchMedia('(prefers-reduced-motion: reduce)');
    setReducedMotion(motionMq.matches);
    const onMotionChange = (e: MediaQueryListEvent) => setReducedMotion(e.matches);
    motionMq.addEventListener('change', onMotionChange);

    const desktopMq = window.matchMedia('(min-width: 1024px)');
    const onDesktopChange = (e: MediaQueryListEvent) => setIsDesktop(e.matches);
    desktopMq.addEventListener('change', onDesktopChange);

    return () => {
      motionMq.removeEventListener('change', onMotionChange);
      desktopMq.removeEventListener('change', onDesktopChange);
    };
  }, [loadCampus, setReducedMotion, setWebglAvailable]);

  // Global Escape handler closes transient panels & clears focus cleanly
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        dismissTransientPanels();
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [dismissTransientPanels]);

  const show3DScene = webglAvailable && !forceTextFallback;

  const panelContent =
    activePanel === 'directions' ? (
      <DirectionsPanel />
    ) : activePanel === 'details' && selectedBuilding ? (
      <BuildingInfoPanel building={selectedBuilding} />
    ) : (
      <ExploreDirectory />
    );

  const mobileSheetTitle =
    activePanel === 'directions'
      ? 'Campus Directions'
      : selectedBuilding
        ? selectedBuilding.name
        : 'Campus Directory';

  const isPanelBodyVisible = isDesktop || mobileSheetOpen;

  return (
    <div className="relative h-full w-full overflow-hidden bg-slate-100">
      <LiveAnnouncer />

      {/* PRIMARY CANVAS OR ACCESSIBLE 2D/TEXT FALLBACK */}
      <div className="absolute inset-0 z-0">
        {show3DScene ? (
          <Suspense
            fallback={
              <div className="flex h-full w-full items-center justify-center bg-slate-100 text-xs font-medium text-slate-600">
                Initializing 3D campus viewport...
              </div>
            }
          >
            <LazyCampusScene
              compassNeedleRef={compassNeedleRef}
              perfHudRef={perfHudRef}
            />
          </Suspense>
        ) : (
          <FallbackCampusView />
        )}
      </div>

      {/* TOP OVERLAY BAR & STATUS BANNERS */}
      <div className="pointer-events-none absolute inset-x-0 top-0 z-30">
        <TopBar />
        <div className="px-3 sm:px-4">
          <StatusBanners />
        </div>
      </div>

      {/* RIGHT FLOATING MAP CONTROLS */}
      {show3DScene && (
        <div className="pointer-events-none fixed bottom-20 right-3 z-20 sm:bottom-6 sm:right-4">
          <MapControls compassNeedleRef={compassNeedleRef} />
        </div>
      )}

      {/* OPT-IN QA PERFORMANCE HUD (Zero overhead when disabled) */}
      {show3DScene && showPerfStats && (
        <div
          ref={perfHudRef}
          aria-label="3D rendering performance telemetry"
          className="pointer-events-none fixed right-4 top-20 z-20 rounded-lg border border-slate-700/70 bg-slate-900/90 px-3 py-1.5 font-mono text-[11px] text-slate-100 shadow-md"
        >
          Sampling GPU stats...
        </div>
      )}

      {/* SINGLE ADAPTIVE PANEL: Collapsible floating left card on desktop, bottom sheet on mobile */}
      {isDesktop && desktopPanelCollapsed ? (
        <button
          type="button"
          onClick={() => setDesktopPanelCollapsed(false)}
          aria-label="Expand campus side panel"
          className="pointer-events-auto fixed left-4 top-22 z-20 flex h-11 items-center gap-2 rounded-xl border border-slate-200/90 bg-white/95 px-3.5 text-xs font-semibold text-slate-800 shadow-md transition-colors hover:border-cjc-red/50 hover:text-cjc-red"
        >
          <PanelLeftOpen className="h-4 w-4 text-cjc-red" aria-hidden="true" />
          <span>Show Panel</span>
        </button>
      ) : (
        <aside
          aria-label="Campus exploration and destination details"
          className="pointer-events-auto fixed inset-x-0 bottom-0 z-30 flex flex-col rounded-t-2xl border-t border-slate-200 bg-white/98 shadow-2xl lg:inset-x-auto lg:bottom-12 lg:left-4 lg:top-22 lg:z-20 lg:w-[21.5rem] lg:rounded-2xl lg:border lg:bg-white/95 lg:shadow-lg"
        >
          {isDesktop ? (
            <div className="flex items-center justify-end border-b border-slate-100 px-3 py-1.5">
              <button
                type="button"
                onClick={() => setDesktopPanelCollapsed(true)}
                aria-label="Collapse campus side panel for full 3D view"
                className="inline-flex items-center gap-1 rounded-lg px-2 py-1 text-[11px] font-medium text-slate-500 hover:bg-slate-100 hover:text-slate-900"
              >
                <PanelLeftClose className="h-3.5 w-3.5" aria-hidden="true" />
                <span>Hide Panel</span>
              </button>
            </div>
          ) : (
            <button
              type="button"
              onClick={() => setMobileSheetOpen(!mobileSheetOpen)}
              aria-expanded={mobileSheetOpen}
              className="flex min-h-12 w-full items-center justify-between px-4 py-2.5 text-left"
            >
              <span className="flex items-center gap-2 truncate text-sm font-semibold text-slate-900">
                <span
                  className="inline-block h-1.5 w-8 rounded-full bg-slate-300"
                  aria-hidden="true"
                />
                <span className="truncate">{mobileSheetTitle}</span>
              </span>
              <span className="flex items-center gap-1 text-xs font-medium text-cjc-red">
                <span>{mobileSheetOpen ? 'Hide' : 'Details'}</span>
                {mobileSheetOpen ? (
                  <ChevronDown className="h-4 w-4" aria-hidden="true" />
                ) : (
                  <ChevronUp className="h-4 w-4" aria-hidden="true" />
                )}
              </span>
            </button>
          )}

          {isPanelBodyVisible && (
            <div className="max-h-[58vh] flex-1 overflow-y-auto border-t border-slate-100 p-4 lg:max-h-none lg:border-t-0">
              {panelContent}
            </div>
          )}
        </aside>
      )}
    </div>
  );
}
