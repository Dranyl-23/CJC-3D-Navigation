import { CJC_PROVISIONAL_COORDINATE_CONFIG } from './coordinates';
import type { Building, Campus, Facility, LocalPoint3D } from './types';

/**
 * Evidence-bounded Cor Jesu College campus dataset derived strictly from archived references:
 * - EV-001: Approximate geographic origin (6.7509844, 125.3520969)
 * - EV-002a..e: 5 owner-uploaded photos of the 5-storey Norbert Building & Gate 6 (`owner_confirmed`)
 * - EV-003: Single-storey wing visual reference
 * - EV-004: 2 drone aerial photos of the central campus zone (`cjc-aerial-01..02.jpg`)
 *
 * Official building names not yet supplied by the owner are explicitly labeled `provisional`
 * so they can be renamed cleanly without changing geometry or architecture.
 */
export const PROVISIONAL_CAMPUS: Campus = {
  id: 'campus-cjc-main',
  name: 'Cor Jesu College, Inc.',
  slug: 'cor-jesu-college',
  locationLabel: 'Digos City, Davao del Sur, Philippines',
  coordinateConfig: CJC_PROVISIONAL_COORDINATE_CONFIG,
  confidence: 'provisional',
  status: 'published',
  sourceReferences: [
    'EV-001',
    'EV-002a',
    'EV-002b',
    'EV-002c',
    'EV-002d',
    'EV-002e',
    'EV-003',
    'EV-004',
  ],
  knownUnknowns: [
    'Official campus boundary polygon (surveyed GeoJSON)',
    'Official building names for unnamed aerial structures (to be supplied by owner)',
    'Surveyed meter dimensions and exact cardinal orientation',
    'Verified outdoor walkable graph and indoor floor plans',
  ],
};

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
      'Gate 6',
      'Courtyard Building',
      'Main Courtyard Building',
    ],
    category: 'academic_provisional',
    categoryLabel: 'Academic & Administrative Building',
    description:
      'Detailed 5-storey symmetrical U-shaped architectural model reconstructed from 5 owner-supplied photos (EV-002a–e) and 2 drone aerials (EV-004): 2-storey projecting front podium with crimson fascia and dark slate-gray sloped roof, 3 upper open-corridor storeys with exposed front-corner zigzag stairwells, central crimson-framed glass core tower, grand front crimson portal with accessible ramp, courtyard gazebo, and flush 5-storey rear elevation with steel louver sunscreens and centered Gate 6.',
    modelAssetId: 'asset-bldg-norbert',
    blockoutSpec: {
      archetype: 'norbert_detailed',
      position: { x: 0, y: 0, z: -6 },
      rotationYRad: 0,
      estimatedDimensionsM: { width: 64, depth: 31, height: 21.5 },
      estimatedStoreys: 5,
      accentColor: '#c01f34',
      wallColor: '#f2f3ef',
      estimated: true,
    },
    floors: [],
    entrances: [
      {
        id: 'ent-norbert-front',
        buildingId: 'bldg-norbert',
        name: 'Main Courtyard Entrance Portal (Front)',
        nodeId: null,
        localPosition: { x: 0, y: 0, z: -0.2 },
        accessType: 'accessible',
        confidence: 'owner_confirmed',
        status: 'published',
      },
      {
        id: 'ent-norbert-gate-6',
        buildingId: 'bldg-norbert',
        name: 'Gate 6 — Rear Center Entrance',
        nodeId: null,
        localPosition: { x: 0, y: 0, z: -25.2 },
        accessType: 'main',
        confidence: 'owner_confirmed',
        status: 'published',
      },
    ],
    confidence: 'owner_confirmed',
    status: 'published',
    sourceReferences: ['EV-002a', 'EV-002b', 'EV-002c', 'EV-002d', 'EV-002e', 'EV-004'],
    knownUnknowns: [
      'Surveyed exact meter dimensions and floor-to-floor heights',
      'Official floor numbering signage convention (ADR-004)',
      'Internal floor plans, room codes, office directories, and verified navigation graph edges',
    ],
  },
  {
    id: 'bldg-dtvet',
    campusId: 'campus-cjc-main',
    name: 'DTVET Building',
    code: 'DTVET',
    aliases: ['DTVET', 'Technical Vocational', 'East Solar Red Roof Building'],
    category: 'academic_provisional',
    categoryLabel: 'Technical-Vocational Facility (Sign Visible)',
    description:
      'Red-roofed campus building situated east of the central drive directly south-east of the Norbert Building, featuring two long parallel rooftop solar-panel strips and a crimson entrance portico displaying the "DTVET" sign (EV-004). Full official facility title and dimensions are pending confirmation.',
    modelAssetId: 'asset-bldg-dtvet',
    blockoutSpec: {
      archetype: 'dtvet_building',
      position: { x: 37, y: 0, z: 42 },
      rotationYRad: 0,
      estimatedDimensionsM: { width: 22, depth: 30, height: 9.2 },
      estimatedStoreys: 2,
      accentColor: '#b91c2e',
      wallColor: '#f2f3f0',
      estimated: true,
    },
    floors: [],
    entrances: [],
    confidence: 'owner_confirmed',
    status: 'published',
    sourceReferences: ['EV-004'],
    knownUnknowns: [
      'Full official building name and room/workshop directory',
      'Surveyed dimensions, exact entrances, and indoor layout',
    ],
  },
  {
    id: 'bldg-computer-lab',
    campusId: 'campus-cjc-main',
    name: 'Computer Laboratory',
    code: 'CLAB',
    aliases: ['Computer Lab', 'Computer Laboratory', 'CLAB', 'IT Lab', 'Solar Lab Wing'],
    category: 'academic_provisional',
    categoryLabel: 'Academic Laboratory Facility',
    description:
      'Continuous solar-roofed single-storey Computer Laboratory building positioned directly south of the Norbert Building front drive, facing directly onto the Covered Basketball Court, connecting seamlessly to the east Gabled Solar Annex, and featuring a covered east entrance/exit passageway opening onto the central campus drive (owner-confirmed, EV-004).',
    modelAssetId: 'asset-bldg-computer-lab',
    blockoutSpec: {
      archetype: 'computer_lab',
      position: { x: -4.5, y: 0, z: 21.4 },
      rotationYRad: 0,
      estimatedDimensionsM: { width: 37.2, depth: 6.0, height: 5.2 },
      estimatedStoreys: 1,
      accentColor: '#14315c',
      wallColor: '#f2f3f0',
      estimated: true,
    },
    floors: [],
    entrances: [
      {
        id: 'ent-computer-lab-east',
        buildingId: 'bldg-computer-lab',
        name: 'East Entrance / Exit Passageway (Central Drive)',
        nodeId: null,
        localPosition: { x: 14.1, y: 0, z: 21.4 },
        accessType: 'main',
        confidence: 'owner_confirmed',
        status: 'published',
      },
    ],
    confidence: 'owner_confirmed',
    status: 'published',
    sourceReferences: ['EV-004'],
    knownUnknowns: [
      'Individual computer laboratory room numbers and floor plans',
      'Surveyed meter dimensions and verified doorway navigation nodes',
    ],
  },
  {
    id: 'bldg-covered-court',
    campusId: 'campus-cjc-main',
    name: 'Covered Basketball Court (Name Pending)',
    code: 'CRT-P',
    aliases: ['Covered Court', 'Barrel Vault Court', 'Basketball Court', 'Gym Court'],
    category: 'student_services',
    categoryLabel: 'Provisional Campus Structure (EV-004)',
    description:
      'Silver-blue metallic barrel-vaulted covered court positioned in front of the Norbert Building courtyard, featuring a colorful yellow, blue, red, and orange multi-purpose court floor and paneled north backdrop wall (EV-004). Official CJC name pending owner confirmation.',
    modelAssetId: 'asset-bldg-covered-court',
    blockoutSpec: {
      archetype: 'covered_court',
      position: { x: -11, y: 0, z: 34 },
      rotationYRad: 0,
      estimatedDimensionsM: { width: 19, depth: 28, height: 12.0 },
      estimatedStoreys: 1,
      accentColor: '#1d6fa5',
      wallColor: '#adbdd0',
      estimated: true,
    },
    floors: [],
    entrances: [],
    confidence: 'provisional',
    status: 'published',
    sourceReferences: ['EV-004'],
    knownUnknowns: [
      'Official Cor Jesu College court/facility name',
      'Surveyed dimensions and verified pedestrian access nodes',
    ],
  },
  {
    id: 'bldg-solar-annex',
    campusId: 'campus-cjc-main',
    name: 'Gabled Solar-Roof Annex (Name Pending)',
    code: 'ANX-P',
    aliases: ['Solar Annex', 'Gabled Solar Building', 'Center Annex'],
    category: 'academic_provisional',
    categoryLabel: 'Provisional Campus Structure (EV-004)',
    description:
      'Gabled light-colored building attached immediately east of the barrel-vaulted covered court along the central campus drive, with four longitudinal rows of rooftop solar panels (EV-004). Official CJC name pending owner confirmation.',
    modelAssetId: 'asset-bldg-solar-annex',
    blockoutSpec: {
      archetype: 'solar_annex',
      position: { x: 6.1, y: 0, z: 35.4 },
      rotationYRad: 0,
      estimatedDimensionsM: { width: 15.4, depth: 22.4, height: 7.4 },
      estimatedStoreys: 1,
      accentColor: '#14315c',
      wallColor: '#f2f3f0',
      estimated: true,
    },
    floors: [],
    entrances: [],
    confidence: 'provisional',
    status: 'published',
    sourceReferences: ['EV-004'],
    knownUnknowns: [
      'Official Cor Jesu College building name and function',
      'Surveyed dimensions, entrances, and interior rooms',
    ],
  },
  {
    id: 'bldg-octagonal-pavilion',
    campusId: 'campus-cjc-main',
    name: 'Octagonal Crimson Pavilion (Name Pending)',
    code: 'PAV-P',
    aliases: ['Octagonal Pavilion', 'Red Roof Gym', 'Rotunda', 'Gymnasium', 'Pavilion'],
    category: 'student_services',
    categoryLabel: 'Provisional Campus Structure (EV-004)',
    description:
      'Prominent multi-sided radial crimson-roofed pavilion/gymnasium in the front central foreground south of the covered court, supported by red cylindrical perimeter columns with a steel truss/mast along the central roof ridge (EV-004). Official CJC name pending owner confirmation.',
    modelAssetId: 'asset-bldg-octagonal-pavilion',
    blockoutSpec: {
      archetype: 'octagonal_pavilion',
      position: { x: -2, y: 0, z: 68 },
      rotationYRad: 0,
      estimatedDimensionsM: { width: 44, depth: 44, height: 15.2 },
      estimatedStoreys: 1,
      accentColor: '#b42c37',
      wallColor: '#d9dde2',
      estimated: true,
    },
    floors: [],
    entrances: [],
    confidence: 'provisional',
    status: 'published',
    sourceReferences: ['EV-004'],
    knownUnknowns: [
      'Official Cor Jesu College pavilion/gymnasium name',
      'Surveyed diameter, seating/interior layout, and verified entrances',
    ],
  },
  {
    id: 'bldg-east-solar-hall',
    campusId: 'campus-cjc-main',
    name: 'Flat-Roof Solar Building (Name Pending)',
    code: 'ESH-P',
    aliases: ['East Solar Building', 'Flat Roof Solar', 'Red Fascia Solar Building'],
    category: 'academic_provisional',
    categoryLabel: 'Provisional Campus Structure (EV-004)',
    description:
      'Rectangular white building with bold crimson top fascia, four parallel rooftop photovoltaic arrays, and an attached lower flat-roofed annex located east-northeast of DTVET (EV-004). Official CJC name pending owner confirmation.',
    modelAssetId: 'asset-bldg-east-solar-hall',
    blockoutSpec: {
      archetype: 'east_solar_hall',
      position: { x: 64, y: 0, z: 24 },
      rotationYRad: -0.18,
      estimatedDimensionsM: { width: 26, depth: 15, height: 7.6 },
      estimatedStoreys: 2,
      accentColor: '#c02035',
      wallColor: '#f2f3f0',
      estimated: true,
    },
    floors: [],
    entrances: [],
    confidence: 'provisional',
    status: 'published',
    sourceReferences: ['EV-004'],
    knownUnknowns: [
      'Official Cor Jesu College building name and offices/classrooms',
      'Surveyed dimensions and entrance access points',
    ],
  },
  {
    id: 'bldg-ref-02',
    campusId: 'campus-cjc-main',
    name: 'Single-Storey Classroom Wing (Ref 2 / Name Pending)',
    code: 'REF-02',
    aliases: [
      'Reference 2',
      'Single-Storey Building',
      'Classroom Wing',
      'Long Solar Wing',
      'Palm Walkway Wing',
    ],
    category: 'academic_provisional',
    categoryLabel: 'Provisional Reference Building (EV-003 & EV-004)',
    description:
      'Long linear crimson-roofed building wing lined end-to-end with rooftop solar panels along the southeast campus corridor, framed by manicured trees and lawn (EV-003 & EV-004). Official CJC name and room assignments pending owner confirmation.',
    modelAssetId: 'asset-bldg-ref-02',
    blockoutSpec: {
      archetype: 'east_linear_wing',
      position: { x: 74, y: 0, z: 54 },
      rotationYRad: -0.45,
      estimatedDimensionsM: { width: 48, depth: 10.5, height: 5.8 },
      estimatedStoreys: 1,
      accentColor: '#b42c37',
      wallColor: '#f5f4ef',
      estimated: true,
    },
    floors: [],
    entrances: [],
    confidence: 'provisional',
    status: 'published',
    sourceReferences: ['EV-003', 'EV-004'],
    knownUnknowns: [
      'Official Cor Jesu College building name and code',
      'Exact wing length, classroom bay count, and room codes',
      'Verified entrances and walkable path connectivity',
    ],
  },
  {
    id: 'bldg-terracotta-pavilion',
    campusId: 'campus-cjc-main',
    name: 'Terracotta-Roof Solar Building (Name Pending)',
    code: 'TRP-P',
    aliases: ['Terracotta Building', 'Orange Roof Building', 'Southeast Solar Building'],
    category: 'academic_provisional',
    categoryLabel: 'Provisional Campus Structure (EV-004)',
    description:
      'Hipped warm-orange/terracotta roofed building topped with three parallel rooftop solar-panel arrays in the southeast campus foreground (EV-004). Official CJC name pending owner confirmation.',
    modelAssetId: 'asset-bldg-terracotta-pavilion',
    blockoutSpec: {
      archetype: 'terracotta_pavilion',
      position: { x: 54, y: 0, z: 80 },
      rotationYRad: -0.22,
      estimatedDimensionsM: { width: 20, depth: 16, height: 9.8 },
      estimatedStoreys: 1,
      accentColor: '#d97736',
      wallColor: '#f2f3f0',
      estimated: true,
    },
    floors: [],
    entrances: [],
    confidence: 'provisional',
    status: 'published',
    sourceReferences: ['EV-004'],
    knownUnknowns: [
      'Official Cor Jesu College building name and purpose',
      'Surveyed footprint and entrance locations',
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
      position: { x: 0, y: 0, z: 120 },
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

/** Visual-only paved campus roads, west promenade, and parking apron (NOT verified nav graph). */
export interface VisualWalkwayStrip {
  id: string;
  position: LocalPoint3D;
  size: { width: number; depth: number };
  rotationYRad: number;
  surface: 'concrete' | 'asphalt';
  navigableGraphVerified: false;
}

export const PROVISIONAL_VISUAL_WALKWAYS: VisualWalkwayStrip[] = [
  // Wide west paved pedestrian promenade running alongside Computer Lab, Covered Court & Octagonal Pavilion
  {
    id: 'vis-west-promenade',
    position: { x: -26.2, y: 0.03, z: 46 },
    size: { width: 9.5, depth: 58 },
    rotationYRad: 0,
    surface: 'concrete',
    navigableGraphVerified: false,
  },
  // Central north-south paved campus drive between Solar Annex & DTVET
  {
    id: 'vis-central-drive',
    position: { x: 19.5, y: 0.03, z: 48 },
    size: { width: 10.5, depth: 62 },
    rotationYRad: 0,
    surface: 'concrete',
    navigableGraphVerified: false,
  },
  // DTVET front parking plaza & connector toward Octagonal Pavilion
  {
    id: 'vis-dtvet-apron',
    position: { x: 31, y: 0.03, z: 68 },
    size: { width: 26, depth: 18 },
    rotationYRad: 0,
    surface: 'concrete',
    navigableGraphVerified: false,
  },
  // East campus connector road behind Norbert & DTVET
  {
    id: 'vis-east-connector',
    position: { x: 42, y: 0.025, z: 19 },
    size: { width: 42, depth: 7.0 },
    rotationYRad: 0,
    surface: 'concrete',
    navigableGraphVerified: false,
  },
];

/** Instanced palm tree placements (clustering between Norbert, central drive & DTVET per EV-004). */
export interface InstancedTreePlacement {
  position: LocalPoint3D;
  scale: number;
  rotationYRad: number;
}

export const PROVISIONAL_PALM_PLACEMENTS: InstancedTreePlacement[] = [
  // Prominent palm cluster framing the drive between Norbert east wing & DTVET (EV-004!)
  { position: { x: 24.5, y: 0, z: 22.5 }, scale: 1.32, rotationYRad: 0.5 },
  { position: { x: 26.2, y: 0, z: 27.5 }, scale: 1.24, rotationYRad: 1.8 },
  { position: { x: 23.8, y: 0, z: 32.5 }, scale: 1.18, rotationYRad: 2.9 },
  { position: { x: 25.5, y: 0, z: 37.8 }, scale: 1.28, rotationYRad: 0.9 },
  { position: { x: 24.2, y: 0, z: 43.2 }, scale: 1.15, rotationYRad: 2.1 },
  // Flanking palms near Norbert west foreground & east road
  { position: { x: -37.0, y: 0, z: 6.0 }, scale: 1.35, rotationYRad: 1.3 },
  { position: { x: 35.5, y: 0, z: 12.0 }, scale: 1.18, rotationYRad: 0.2 },
  { position: { x: 18.0, y: 0, z: 16.5 }, scale: 1.1, rotationYRad: 2.5 },
  { position: { x: 29.5, y: 0, z: 60.5 }, scale: 0.95, rotationYRad: 1.1 },
  { position: { x: 38.5, y: 0, z: 60.5 }, scale: 0.92, rotationYRad: 2.4 },
];

/** Dense lush tropical leafy canopy trees lining the west promenade, east lawn & campus perimeter (EV-004). */
export interface CanopyTreePlacement {
  position: LocalPoint3D;
  scale: number;
}

export const PROVISIONAL_CANOPY_TREES: CanopyTreePlacement[] = [
  // West lush canopy corridor lining left side of Norbert, Covered Court & Octagonal Pavilion
  { position: { x: -36, y: 0, z: 14 }, scale: 1.45 },
  { position: { x: -37, y: 0, z: 24 }, scale: 1.55 },
  { position: { x: -36, y: 0, z: 35 }, scale: 1.4 },
  { position: { x: -38, y: 0, z: 46 }, scale: 1.6 },
  { position: { x: -36, y: 0, z: 57 }, scale: 1.45 },
  { position: { x: -37, y: 0, z: 68 }, scale: 1.5 },
  { position: { x: -34, y: 0, z: 79 }, scale: 1.55 },
  { position: { x: -24, y: 0, z: 86 }, scale: 1.45 },
  // Foreground lush trees around bottom of Octagonal Pavilion
  { position: { x: -12, y: 0, z: 93 }, scale: 1.5 },
  { position: { x: 4, y: 0, z: 94 }, scale: 1.45 },
  { position: { x: 20, y: 0, z: 92 }, scale: 1.35 },
  // East canopy cluster beside Norbert east wing & DTVET
  { position: { x: 41, y: 0, z: 8 }, scale: 1.45 },
  { position: { x: 48, y: 0, z: 14 }, scale: 1.35 },
  { position: { x: 24, y: 0, z: 48 }, scale: 1.25 },
  { position: { x: 52, y: 0, z: 44 }, scale: 1.3 },
  // Lush tree rows framing the Long Linear Solar Wing & Terracotta Building (EV-004 Image 2)
  { position: { x: 56, y: 0, z: 58 }, scale: 1.15 },
  { position: { x: 64, y: 0, z: 65 }, scale: 1.2 },
  { position: { x: 72, y: 0, z: 72 }, scale: 1.25 },
  { position: { x: 80, y: 0, z: 78 }, scale: 1.2 },
  { position: { x: 84, y: 0, z: 36 }, scale: 1.35 },
  { position: { x: 92, y: 0, z: 46 }, scale: 1.4 },
  // Rear campus tree backdrop behind Gate 6 road
  { position: { x: -45, y: 0, z: -26 }, scale: 1.5 },
  { position: { x: -28, y: 0, z: -32 }, scale: 1.4 },
  { position: { x: -10, y: 0, z: -33 }, scale: 1.35 },
  { position: { x: 14, y: 0, z: -33 }, scale: 1.45 },
  { position: { x: 34, y: 0, z: -30 }, scale: 1.5 },
  { position: { x: 52, y: 0, z: -24 }, scale: 1.4 },
];

export interface PlantingBedSpec {
  id: string;
  position: LocalPoint3D;
  size: { width: number; depth: number };
  rotationYRad: number;
}

export const PROVISIONAL_PLANTING_BEDS: PlantingBedSpec[] = [
  {
    id: 'bed-central-drive-east',
    position: { x: 25.0, y: 0.14, z: 34.5 },
    size: { width: 2.8, depth: 24.0 },
    rotationYRad: 0,
  },
];
