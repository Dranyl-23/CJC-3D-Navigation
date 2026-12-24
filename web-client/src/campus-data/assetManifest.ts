import type { AssetManifest } from './types';

/**
 * Runtime asset manifest matching every required field in docs/asset-pipeline.md.
 * Mirrors 3d-assets/manifest.json. Swapping `render_mode` to `'glb'` with a versioned
 * immutable URL upgrades any building without changing frontend selection or UI logic.
 */
export const PROVISIONAL_ASSET_MANIFEST: AssetManifest = {
  manifest_version: '0.2.0-norbert-detailed',
  campus_slug: 'cor-jesu-college',
  generated_at: '2026-12-24T09:35:00Z',
  assets: [
    {
      asset_id: 'asset-bldg-norbert',
      entity_id: 'bldg-norbert',
      render_mode: 'procedural_blockout',
      source_file: '3d-assets/scripts/blender_build_norbert.py',
      runtime_file: null,
      lod_files: {},
      collision_proxy_file: null,
      version: '0.2.0-detailed',
      dimensions: {
        width_m: 64,
        depth_m: 31,
        height_m: 21.5,
        estimated: true,
      },
      coordinate_system: 'cjc-local-meters-v1',
      confidence: 'owner_confirmed',
      source_references: ['EV-002a', 'EV-002b', 'EV-002c', 'EV-002d'],
      known_unknowns: [
        'Surveyed exact meter dimensions and floor-to-floor elevations',
        'Rear exterior elevation layout',
        'Official floor numbering convention and internal room layouts',
      ],
      lod_levels: ['detailed_procedural'],
      texture_formats: ['procedural_pbr_canvas'],
      file_size_bytes: 0,
      reviewed_by: 'Project Owner (Visual Confirmation)',
      reviewed_at: '2026-12-24T09:28:00Z',
    },
    {
      asset_id: 'asset-bldg-ref-02',
      entity_id: 'bldg-ref-02',
      render_mode: 'procedural_blockout',
      source_file: null,
      runtime_file: null,
      lod_files: {},
      collision_proxy_file: null,
      version: '0.1.0-provisional',
      dimensions: {
        width_m: 38,
        depth_m: 11,
        height_m: 5.2,
        estimated: true,
      },
      coordinate_system: 'cjc-local-meters-v1',
      confidence: 'provisional',
      source_references: ['EV-003'],
      known_unknowns: [
        'Official building name and code',
        'Exact wing length and classroom bay count',
        'Relative position to Norbert Building',
      ],
      lod_levels: ['blockout'],
      texture_formats: [],
      file_size_bytes: 0,
      reviewed_by: null,
      reviewed_at: null,
    },
  ],
};
