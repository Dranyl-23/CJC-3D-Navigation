import { create } from 'zustand';
import {
  defaultCampusRepository,
  type CampusRepository,
} from '../api/campusRepository';
import type { CameraPose, CameraPresetKind } from '../camera/presets';
import {
  OVERVIEW_CAMERA_POSE,
  computeBuildingFocusPose,
  computeFloorViewPose,
  computeRouteViewPose,
} from '../camera/presets';
import type {
  AssetManifest,
  Building,
  Campus,
  Facility,
  RouteProfileId,
  RouteResult,
} from '../campus-data/types';

export type LoadStatus = 'idle' | 'loading' | 'ready' | 'error';

export type ActivePanel = 'explore' | 'details' | 'directions' | 'none';

export type LocationPermissionState = 'idle' | 'requesting' | 'denied' | 'unavailable' | 'granted_outdoor';

export interface SceneLayersState {
  buildings: boolean;
  walkways: boolean;
  vegetation: boolean;
  labels: boolean;
}

export interface CameraCommand {
  id: number;
  kind: CameraPresetKind | 'zoom_in' | 'zoom_out';
  pose?: CameraPose;
}

export interface CampusState {
  campus: Campus | null;
  buildings: Building[];
  facilities: Facility[];
  manifest: AssetManifest | null;
  loadStatus: LoadStatus;
  loadError: string | null;

  selectedBuildingId: string | null;
  selectedFloorId: string | null;
  hoveredBuildingId: string | null;

  searchQuery: string;
  categoryFilter: string;
  activePanel: ActivePanel;
  mobileSheetOpen: boolean;

  layers: SceneLayersState;
  cameraCommand: CameraCommand | null;

  routeOriginId: string | null;
  routeDestinationId: string | null;
  routeProfile: RouteProfileId;
  allowProvisionalRoutes: boolean;
  routeResult: RouteResult | null;
  locationPermission: LocationPermissionState;
  locationMessage: string | null;

  webglAvailable: boolean;
  forceTextFallback: boolean;
  reducedMotion: boolean;
  showPerfStats: boolean;
  assetLoadError: string | null;
  liveAnnouncement: string;

  loadCampus: (repository?: CampusRepository) => Promise<void>;
  selectBuilding: (buildingId: string | null, focusCamera?: boolean) => void;
  selectFloor: (floorId: string | null) => void;
  setHoveredBuilding: (buildingId: string | null) => void;
  setSearchQuery: (query: string) => void;
  setCategoryFilter: (category: string) => void;
  setActivePanel: (panel: ActivePanel) => void;
  setMobileSheetOpen: (open: boolean) => void;
  toggleLayer: (layer: keyof SceneLayersState) => void;
  dispatchCameraPreset: (kind: CameraPresetKind | 'zoom_in' | 'zoom_out', pose?: CameraPose) => void;
  setRouteOrigin: (entityId: string | null) => void;
  setRouteDestination: (entityId: string | null) => void;
  setRouteProfile: (profile: RouteProfileId) => void;
  setAllowProvisionalRoutes: (enabled: boolean) => void;
  calculateRoute: (repository?: CampusRepository) => Promise<void>;
  clearRoute: () => void;
  setLocationState: (state: LocationPermissionState, message: string | null) => void;
  setWebglAvailable: (available: boolean) => void;
  setForceTextFallback: (enabled: boolean) => void;
  setReducedMotion: (reduced: boolean) => void;
  togglePerfStats: () => void;
  setAssetLoadError: (message: string | null) => void;
  announce: (message: string) => void;
  dismissTransientPanels: () => void;
}

let cameraCommandCounter = 0;

function nextCommand(
  kind: CameraCommand['kind'],
  pose?: CameraPose,
): CameraCommand {
  cameraCommandCounter += 1;
  return { id: cameraCommandCounter, kind, pose };
}

export const useCampusStore = create<CampusState>((set, get) => ({
  campus: null,
  buildings: [],
  facilities: [],
  manifest: null,
  loadStatus: 'idle',
  loadError: null,

  selectedBuildingId: null,
  selectedFloorId: null,
  hoveredBuildingId: null,

  searchQuery: '',
  categoryFilter: 'all',
  activePanel: 'explore',
  mobileSheetOpen: false,

  layers: {
    buildings: true,
    walkways: true,
    vegetation: true,
    labels: true,
  },
  cameraCommand: null,

  routeOriginId: null,
  routeDestinationId: null,
  routeProfile: 'standard_walking',
  allowProvisionalRoutes: false,
  routeResult: null,
  locationPermission: 'idle',
  locationMessage: null,

  webglAvailable: true,
  forceTextFallback: false,
  reducedMotion: false,
  showPerfStats: false,
  assetLoadError: null,
  liveAnnouncement: '',

  async loadCampus(repository = defaultCampusRepository) {
    set({ loadStatus: 'loading', loadError: null });
    try {
      const payload = await repository.loadCampusBootstrap('cor-jesu-college');
      set({
        campus: payload.campus,
        buildings: payload.buildings,
        facilities: payload.facilities,
        manifest: payload.manifest,
        loadStatus: 'ready',
        loadError: null,
        liveAnnouncement: `Loaded ${payload.campus.name} provisional campus prototype with ${payload.buildings.length} reference buildings.`,
      });
    } catch (error) {
      const message =
        error instanceof Error ? error.message : 'Failed to load campus data.';
      set({
        loadStatus: 'error',
        loadError: message,
        liveAnnouncement: `Error loading campus data: ${message}`,
      });
    }
  },

  selectBuilding(buildingId, focusCamera = true) {
    if (!buildingId) {
      set({
        selectedBuildingId: null,
        selectedFloorId: null,
        activePanel: 'explore',
        liveAnnouncement: 'Cleared building selection.',
      });
      return;
    }

    const building = get().buildings.find((b) => b.id === buildingId);
    if (!building) return;

    const firstFloorId = building.floors[0]?.id ?? null;
    set({
      selectedBuildingId: building.id,
      selectedFloorId: firstFloorId,
      activePanel: 'details',
      mobileSheetOpen: true,
      cameraCommand: focusCamera
        ? nextCommand('building', computeBuildingFocusPose(building))
        : get().cameraCommand,
      liveAnnouncement: `Selected ${building.name} (${building.confidence}).`,
    });
  },

  selectFloor(floorId) {
    const building = get().buildings.find(
      (b) => b.id === get().selectedBuildingId,
    );
    const floor = building?.floors.find((f) => f.id === floorId);

    set({
      selectedFloorId: floorId,
      cameraCommand:
        building && floor
          ? nextCommand('floor', computeFloorViewPose(building, floor.elevationM))
          : get().cameraCommand,
      liveAnnouncement: floor
        ? `Focused ${floor.name} of ${building?.name ?? 'building'}.`
        : 'Cleared floor selection.',
    });
  },

  setHoveredBuilding(buildingId) {
    set({ hoveredBuildingId: buildingId });
  },

  setSearchQuery(query) {
    set({ searchQuery: query });
  },

  setCategoryFilter(category) {
    set({ categoryFilter: category });
  },

  setActivePanel(panel) {
    set({ activePanel: panel, mobileSheetOpen: panel !== 'none' });
  },

  setMobileSheetOpen(open) {
    set({ mobileSheetOpen: open });
  },

  toggleLayer(layer) {
    const next = !get().layers[layer];
    set({
      layers: { ...get().layers, [layer]: next },
      liveAnnouncement: `${layer} layer ${next ? 'shown' : 'hidden'}.`,
    });
  },

  dispatchCameraPreset(kind, pose) {
    const resolvedPose =
      pose ?? (kind === 'overview' || kind === 'reset' ? OVERVIEW_CAMERA_POSE : undefined);
    set({
      cameraCommand: nextCommand(kind, resolvedPose),
      liveAnnouncement:
        kind === 'reset' || kind === 'overview'
          ? 'Camera reset to campus overview.'
          : get().liveAnnouncement,
    });
  },

  setRouteOrigin(entityId) {
    set({ routeOriginId: entityId, routeResult: null });
  },

  setRouteDestination(entityId) {
    set({ routeDestinationId: entityId, routeResult: null });
  },

  setRouteProfile(profile) {
    set({ routeProfile: profile, routeResult: null });
  },

  setAllowProvisionalRoutes(enabled) {
    set({ allowProvisionalRoutes: enabled, routeResult: null });
  },

  async calculateRoute(repository = defaultCampusRepository) {
    const {
      routeOriginId,
      routeDestinationId,
      routeProfile,
      allowProvisionalRoutes,
    } = get();
    const result = await repository.requestRoute({
      originEntityId: routeOriginId,
      destinationEntityId: routeDestinationId,
      profile: routeProfile,
      allowProvisionalPreview: allowProvisionalRoutes,
    });
    set({
      routeResult: result,
      activePanel: 'directions',
      mobileSheetOpen: true,
      cameraCommand: result.ok
        ? nextCommand('route', computeRouteViewPose(result.polylineLocalM))
        : get().cameraCommand,
      liveAnnouncement: result.ok
        ? `Route found: ${Math.round(result.totalDistanceM)} meters.`
        : `${result.title}. ${result.message}`,
    });
  },

  clearRoute() {
    set({
      routeOriginId: null,
      routeDestinationId: null,
      routeResult: null,
      liveAnnouncement: 'Cleared route selection.',
    });
  },

  setLocationState(locationPermission, locationMessage) {
    set({
      locationPermission,
      locationMessage,
      liveAnnouncement: locationMessage ?? get().liveAnnouncement,
    });
  },

  setWebglAvailable(available) {
    set({ webglAvailable: available });
  },

  setForceTextFallback(enabled) {
    set({
      forceTextFallback: enabled,
      liveAnnouncement: enabled
        ? 'Switched to accessible 2D text campus view.'
        : 'Switched to interactive 3D campus view.',
    });
  },

  setReducedMotion(reduced) {
    set({ reducedMotion: reduced });
  },

  togglePerfStats() {
    set((s) => ({ showPerfStats: !s.showPerfStats }));
  },

  setAssetLoadError(message) {
    set({
      assetLoadError: message,
      liveAnnouncement: message ? `3D asset notice: ${message}` : get().liveAnnouncement,
    });
  },

  announce(message) {
    set({ liveAnnouncement: message });
  },

  dismissTransientPanels() {
    const state = get();
    if (state.searchQuery) {
      set({ searchQuery: '' });
      return;
    }
    if (state.activePanel === 'directions' || state.activePanel === 'details') {
      set({
        activePanel: 'explore',
        selectedBuildingId: null,
        selectedFloorId: null,
        mobileSheetOpen: false,
        liveAnnouncement: 'Closed detail panel.',
      });
    } else if (state.mobileSheetOpen) {
      set({ mobileSheetOpen: false });
    }
  },
}));
