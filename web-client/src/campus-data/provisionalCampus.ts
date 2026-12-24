import { CJC_PROVISIONAL_COORDINATE_CONFIG } from './coordinates';
import type { Building, Campus, Facility, LocalPoint3D } from './types';

/**
 * Evidence-bounded campus dataset derived strictly from verified owner references:
 * - EV-001: Approximate geographic origin (6.7509844, 125.3520969)
 * - EV-002a..d: 4 owner-uploaded photos of the 5-storey Norbert Building (`owner_confirmed` exterior)
 * - EV-003: Textual visual reference of the single-storey wing (`provisional`)
 *
 * No unverified room codes, floor plans, surveyed dimensions, or walking routes are fabricated.
 */
export const PROVISIONAL_CAMPUS: Campus = {
  id: 'campus-cjc-main',
  name: 'Cor Jesu College, Inc.',
  slug: 'cor-jesu-college',
  locationLabel: 'Digos City, Davao del Sur, Philippines',
  coordinateConfig: CJC_PROVISIONAL_COORDINATE_CONFIG,
  confidence: 'provisional',
  status: 'published',
  sourceReferences: ['EV-001', 'EV-002a', 'EV-002b', 'EV-002c', 'EV-002d', 'EV-003'],
  knownUnknowns: [
    'Official campus boundary polygon (surveyed GeoJSON)',
    'Remaining campus building inventory, official names, and codes',
    'Surveyed meter dimensions and exact inter-building spacing',
    'Verified outdoor walkable graph and indoor floor plans',
  ],
};

/**
 * Raw dataset containing published buildings plus an internal draft record
 * so CampusRepository and tests verify that draft entities never leak publicly.
 */
export const RAW_PROVISIONAL_BUILDINGS: Building[] = [
  {
    id: 'bldg-norbert',
    campusId: 'campus-cjc-main',
    name: 'Norbert Building',
    code: 'NRB',
    aliases: [
      'Norbert',
      'Norbert Building',
      'NRB',
      'Reference 1',
      'Courtyard Building',
      'Main Courtyard Building',
    ],
    category: 'academic_provisional',
    categoryLabel: 'Academic & Administrative Building',
    description:
      'Detailed 5-storey symmetrical U-shaped architectural model reconstructed from 4 owner-supplied reference photos (EV-002a–d): 2-storey projecting front podium with crimson-red top fascia and dark slate-gray overhanging sloped roof, 3 upper open-corridor storeys with blue-gray pilasters and slatted roof screen, central crimson-framed glass core tower with penthouse cap, grand crimson ACP entrance portal with gray louvers and accessible ramp, right-side covered veranda canopy, and front paved/lawn courtyard with timber gazebo and bollard-lined promenade.',
    modelAssetId: 'asset-bldg-norbert',
    blockoutSpec: {
      archetype: 'norbert_detailed',
      position: { x: 0, y: 0, z: -6 },
      rotationYRad: 0,
      estimatedDimensionsM: {
        width: 64,
        depth: 31,
        height: 21.5,
      },
      estimatedStoreys: 5,
      accentColor: '#c01f34',
      wallColor: '#f2f4f7',
      estimated: true,
    },
    floors: [],
    entrances: [],
    confidence: 'owner_confirmed',
    status: 'published',
    sourceReferences: ['EV-002a', 'EV-002b', 'EV-002c', 'EV-002d'],
    knownUnknowns: [
      'Surveyed exact meter dimensions and floor-to-floor heights (visually proportioned from photos)',
      'Rear exterior facade elevation (not visible in supplied front/aerial photos)',
      'Official floor numbering signage convention (ADR-004)',
      'Internal floor plans, room codes, office directories, and verified navigation graph edges',
    ],
  },
  {
    id: 'bldg-ref-02',
    campusId: 'campus-cjc-main',
    name: 'Single-Storey Classroom Wing (Ref 2)',
    code: 'REF-02',
    aliases: ['Reference 2', 'Single-Storey Building', 'Classroom Wing', 'Palm Walkway Wing'],
    category: 'academic_provisional',
    categoryLabel: 'Provisional Reference Building',
    description:
      'Provisional architectural blockout inspired by visual reference EV-003: a long single-storey light-colored building with red roof and trim, classroom-style window rhythm, landscaped planting beds, palm trees, and an adjacent paved walkway. Exact length and relative placement to Norbert Building are provisional.',
    modelAssetId: 'asset-bldg-ref-02',
    blockoutSpec: {
      archetype: 'single_storey_wing',
      position: { x: 58, y: 0, z: 4 },
      rotationYRad: -0.18,
      estimatedDimensionsM: {
        width: 38,
        depth: 11,
        height: 5.2,
      },
      estimatedStoreys: 1,
      accentColor: '#9b1c2e',
      wallColor: '#f5f4ef',
      estimated: true,
    },
    floors: [],
    entrances: [],
    confidence: 'provisional',
    status: 'published',
    sourceReferences: ['EV-003'],
    knownUnknowns: [
      'Official Cor Jesu College building name and code',
      'Exact wing length, width, and number of classroom bays',
      'Exact relative distance and angle from the Norbert Building',
      'Verified entrances, room codes, and walkable path connectivity',
    ],
  },
  {
    id: 'bldg-draft-unverified',
    campusId: 'campus-cjc-main',
    name: 'Unpublished Draft Candidate (Internal Test Only)',
    code: 'DRAFT-00',
    aliases: ['Internal Draft'],
    category: 'other',
    categoryLabel: 'Draft Record',
    description: 'Internal unpublished placeholder verifying public draft filtering.',
    modelAssetId: 'asset-bldg-draft',
    blockoutSpec: {
      archetype: 'single_storey_wing',
      position: { x: 0, y: 0, z: 45 },
      rotationYRad: 0,
      estimatedDimensionsM: { width: 10, depth: 8, height: 4 },
      estimatedStoreys: 1,
      accentColor: '#9b1c2e',
      wallColor: '#e2e8f0',
      estimated: true,
    },
    floors: [],
    entrances: [],
    confidence: 'provisional',
    status: 'draft',
    sourceReferences: [],
    knownUnknowns: ['Not approved for public display'],
  },
];

/** Empty until owner confirms campus facilities (no fabricated offices/rooms). */
export const RAW_PROVISIONAL_FACILITIES: Facility[] = [];

/** Visual-only decorative walkway segments around REF-02 (NOT a verified navigation graph). */
export interface VisualWalkwayStrip {
  id: string;
  position: LocalPoint3D;
  size: { width: number; depth: number };
  rotationYRad: number;
  navigableGraphVerified: false;
}

export const PROVISIONAL_VISUAL_WALKWAYS: VisualWalkwayStrip[] = [
  {
    id: 'vis-ref2-front-walkway',
    position: { x: 56.8, y: 0.03, z: -3.2 },
    size: { width: 41, depth: 3.4 },
    rotationYRad: -0.18,
    navigableGraphVerified: false,
  },
];

/** Instanced palm tree placements around campus edges & REF-02 landscaping. */
export interface InstancedTreePlacement {
  position: LocalPoint3D;
  scale: number;
  rotationYRad: number;
}

export const PROVISIONAL_PALM_PLACEMENTS: InstancedTreePlacement[] = [
  // Palms along REF-02 walkway (EV-003)
  { position: { x: 42.5, y: 0, z: -4.5 }, scale: 1.05, rotationYRad: 0.4 },
  { position: { x: 49.5, y: 0, z: -5.8 }, scale: 0.92, rotationYRad: 1.7 },
  { position: { x: 56.5, y: 0, z: -7.1 }, scale: 1.12, rotationYRad: 2.5 },
  { position: { x: 63.5, y: 0, z: -8.4 }, scale: 0.98, rotationYRad: 0.9 },
  { position: { x: 70.5, y: 0, z: -9.7 }, scale: 1.08, rotationYRad: 3.1 },
  // Perimeter framing palms near Norbert Building foreground (visible in EV-002a)
  { position: { x: -12.0, y: 0, z: 24.5 }, scale: 1.12, rotationYRad: 1.2 },
  { position: { x: -6.5, y: 0, z: 25.8 }, scale: 0.96, rotationYRad: 2.2 },
  { position: { x: 35.5, y: 0, z: 18.0 }, scale: 1.06, rotationYRad: 0.5 },
  { position: { x: -38.0, y: 0, z: 12.5 }, scale: 1.04, rotationYRad: 1.9 },
  { position: { x: -37.5, y: 0, z: -16.0 }, scale: 1.15, rotationYRad: 2.8 },
];

/** Planting bed geometry aligned along REF-02 walkway. */
export interface PlantingBedSpec {
  id: string;
  position: LocalPoint3D;
  size: { width: number; depth: number };
  rotationYRad: number;
}

export const PROVISIONAL_PLANTING_BEDS: PlantingBedSpec[] = [
  {
    id: 'bed-ref2-front',
    position: { x: 56.4, y: 0.14, z: -5.9 },
    size: { width: 34, depth: 1.9 },
    rotationYRad: -0.18,
  },
];
