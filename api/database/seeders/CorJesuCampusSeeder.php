<?php

namespace Database\Seeders;

use App\Models\Building;
use App\Models\Campus;
use App\Models\Entrance;
use App\Models\GraphVersion;
use App\Models\MediaAsset;
use App\Models\PathEdge;
use App\Models\PathNode;
use App\Models\RouteProfile;
use Illuminate\Database\Seeder;

/**
 * Controlled Cor Jesu College seed dataset containing ONLY evidence-backed records
 * (EV-001, EV-002a..e, EV-003, EV-004) and explicitly badged `provisional` entries.
 *
 * No real room numbers, floor plans, or unverified offices are invented here.
 */
class CorJesuCampusSeeder extends Seeder
{
    public function run(): void
    {
        $campus = Campus::updateOrCreate(
            ['id' => 'campus-cjc-main'],
            [
                'name' => 'Cor Jesu College, Inc.',
                'slug' => 'cor-jesu-college',
                'location_label' => 'Digos City, Davao del Sur, Philippines',
                'origin_lat' => 6.7509844,
                'origin_lng' => 125.3520969,
                'coordinate_system_version' => 'cjc-local-meters-v1',
                'origin_confidence' => 'provisional',
                'origin_note' => 'Approximate Google Maps campus pin (EV-001). Local meters (X=East, Y=Up, Z=North) pending site survey.',
                'source_references_json' => ['EV-001', 'EV-002a', 'EV-002b', 'EV-002c', 'EV-002d', 'EV-002e', 'EV-003', 'EV-004'],
                'known_unknowns_json' => [
                    'Official campus boundary polygon (surveyed GeoJSON)',
                    'Official building names for unnamed aerial structures (to be supplied by owner)',
                    'Surveyed meter dimensions and exact cardinal orientation',
                    'Verified outdoor walkable graph and indoor floor plans',
                ],
                'confidence' => 'provisional',
                'status' => 'published',
            ]
        );

        $assets = [
            [
                'id' => 'asset-bldg-norbert',
                'entity_id' => 'bldg-norbert',
                'source_file' => '3d-assets/scripts/blender_build_norbert.py',
                'version' => '0.4.0-detailed',
                'confidence' => 'owner_confirmed',
                'status' => 'published',
                'metadata_json' => [
                    'dimensions' => ['width_m' => 64, 'depth_m' => 31, 'height_m' => 21.5, 'estimated' => true],
                    'coordinate_system' => 'cjc-local-meters-v1',
                    'source_references' => ['EV-002a', 'EV-002b', 'EV-002c', 'EV-002d', 'EV-002e', 'EV-004'],
                    'known_unknowns' => [
                        'Surveyed exact meter dimensions and floor-to-floor elevations',
                        'Official floor numbering convention and internal room layouts',
                    ],
                    'lod_levels' => ['detailed_procedural'],
                    'texture_formats' => ['procedural_pbr_canvas'],
                    'reviewed_by' => 'Project Owner (Visual Confirmation)',
                    'reviewed_at' => '2026-12-24T10:00:00Z',
                ],
            ],
            [
                'id' => 'asset-bldg-dtvet',
                'entity_id' => 'bldg-dtvet',
                'source_file' => null,
                'version' => '0.1.0-aerial',
                'confidence' => 'owner_confirmed',
                'status' => 'published',
                'metadata_json' => [
                    'dimensions' => ['width_m' => 22, 'depth_m' => 30, 'height_m' => 9.2, 'estimated' => true],
                    'coordinate_system' => 'cjc-local-meters-v1',
                    'source_references' => ['EV-004'],
                    'known_unknowns' => ['Full official title, surveyed dimensions, and interior rooms'],
                    'lod_levels' => ['blockout'],
                    'texture_formats' => ['procedural_pbr_canvas'],
                ],
            ],
            [
                'id' => 'asset-bldg-computer-lab',
                'entity_id' => 'bldg-computer-lab',
                'source_file' => null,
                'version' => '0.1.0-owner-confirmed',
                'confidence' => 'owner_confirmed',
                'status' => 'published',
                'metadata_json' => [
                    'dimensions' => ['width_m' => 37.2, 'depth_m' => 6.0, 'height_m' => 5.2, 'estimated' => true],
                    'coordinate_system' => 'cjc-local-meters-v1',
                    'source_references' => ['EV-004'],
                    'known_unknowns' => ['Individual lab room numbers, floor plans, and surveyed dimensions'],
                    'lod_levels' => ['blockout'],
                    'texture_formats' => ['procedural_pbr_canvas'],
                    'reviewed_by' => 'Project Owner (Location Confirmation)',
                    'reviewed_at' => '2026-12-24T10:15:00Z',
                ],
            ],
            [
                'id' => 'asset-bldg-covered-court',
                'entity_id' => 'bldg-covered-court',
                'source_file' => null,
                'version' => '0.1.0-provisional',
                'confidence' => 'provisional',
                'status' => 'published',
                'metadata_json' => [
                    'dimensions' => ['width_m' => 19, 'depth_m' => 28, 'height_m' => 12.0, 'estimated' => true],
                    'coordinate_system' => 'cjc-local-meters-v1',
                    'source_references' => ['EV-004'],
                    'known_unknowns' => ['Official court/facility name and surveyed dimensions'],
                    'lod_levels' => ['blockout'],
                    'texture_formats' => ['procedural_pbr_canvas'],
                ],
            ],
            [
                'id' => 'asset-bldg-solar-annex',
                'entity_id' => 'bldg-solar-annex',
                'source_file' => null,
                'version' => '0.1.0-provisional',
                'confidence' => 'provisional',
                'status' => 'published',
                'metadata_json' => [
                    'dimensions' => ['width_m' => 15.4, 'depth_m' => 22.4, 'height_m' => 7.4, 'estimated' => true],
                    'coordinate_system' => 'cjc-local-meters-v1',
                    'source_references' => ['EV-004'],
                    'known_unknowns' => ['Official building name, function, and surveyed dimensions'],
                    'lod_levels' => ['blockout'],
                    'texture_formats' => ['procedural_pbr_canvas'],
                ],
            ],
            [
                'id' => 'asset-bldg-octagonal-pavilion',
                'entity_id' => 'bldg-octagonal-pavilion',
                'source_file' => null,
                'version' => '0.1.0-provisional',
                'confidence' => 'provisional',
                'status' => 'published',
                'metadata_json' => [
                    'dimensions' => ['width_m' => 44, 'depth_m' => 44, 'height_m' => 15.2, 'estimated' => true],
                    'coordinate_system' => 'cjc-local-meters-v1',
                    'source_references' => ['EV-004'],
                    'known_unknowns' => ['Official pavilion/gymnasium name, diameter, and entrances'],
                    'lod_levels' => ['blockout'],
                    'texture_formats' => ['procedural_pbr_canvas'],
                ],
            ],
            [
                'id' => 'asset-bldg-east-solar-hall',
                'entity_id' => 'bldg-east-solar-hall',
                'source_file' => null,
                'version' => '0.1.0-provisional',
                'confidence' => 'provisional',
                'status' => 'published',
                'metadata_json' => [
                    'dimensions' => ['width_m' => 26, 'depth_m' => 15, 'height_m' => 7.6, 'estimated' => true],
                    'coordinate_system' => 'cjc-local-meters-v1',
                    'source_references' => ['EV-004'],
                    'known_unknowns' => ['Official building name, dimensions, and interior rooms'],
                    'lod_levels' => ['blockout'],
                    'texture_formats' => ['procedural_pbr_canvas'],
                ],
            ],
            [
                'id' => 'asset-bldg-ref-02',
                'entity_id' => 'bldg-ref-02',
                'source_file' => null,
                'version' => '0.2.0-provisional',
                'confidence' => 'provisional',
                'status' => 'published',
                'metadata_json' => [
                    'dimensions' => ['width_m' => 48, 'depth_m' => 10.5, 'height_m' => 5.8, 'estimated' => true],
                    'coordinate_system' => 'cjc-local-meters-v1',
                    'source_references' => ['EV-003', 'EV-004'],
                    'known_unknowns' => ['Official building name, exact length, and room assignments'],
                    'lod_levels' => ['blockout'],
                    'texture_formats' => ['procedural_pbr_canvas'],
                ],
            ],
            [
                'id' => 'asset-bldg-terracotta-pavilion',
                'entity_id' => 'bldg-terracotta-pavilion',
                'source_file' => null,
                'version' => '0.1.0-provisional',
                'confidence' => 'provisional',
                'status' => 'published',
                'metadata_json' => [
                    'dimensions' => ['width_m' => 20, 'depth_m' => 16, 'height_m' => 9.8, 'estimated' => true],
                    'coordinate_system' => 'cjc-local-meters-v1',
                    'source_references' => ['EV-004'],
                    'known_unknowns' => ['Official building name, function, and surveyed footprint'],
                    'lod_levels' => ['blockout'],
                    'texture_formats' => ['procedural_pbr_canvas'],
                ],
            ],
        ];

        foreach ($assets as $asset) {
            MediaAsset::updateOrCreate(
                ['id' => $asset['id']],
                array_merge([
                    'render_mode' => 'procedural_blockout',
                    'file_path' => null,
                    'mime_type' => 'application/json',
                    'size_bytes' => 0,
                    'checksum' => hash('sha256', $asset['id'].':'.$asset['version']),
                    'source' => 'owner_reference',
                    'license' => 'institutional_internal',
                ], $asset)
            );
        }

        $buildings = [
            [
                'id' => 'bldg-norbert',
                'name' => 'Norbert Building',
                'code' => 'NRB',
                'aliases_json' => ['Norbert', 'Norbert Building', 'NRB', 'Gate 6', 'Courtyard Building'],
                'category' => 'academic_provisional',
                'category_label' => 'Academic & Administrative Building',
                'description' => 'Detailed 5-storey symmetrical U-shaped architectural model reconstructed from 5 owner-supplied photos (EV-002a–e) and 2 drone aerials (EV-004), including front crimson portal, courtyard gazebo, exposed corner zigzag stairwells, and flush 5-storey rear elevation with steel louver sunscreens and centered Gate 6.',
                'model_asset_id' => 'asset-bldg-norbert',
                'blockout_spec_json' => [
                    'archetype' => 'norbert_detailed',
                    'position' => ['x' => 0, 'y' => 0, 'z' => -6],
                    'rotationYRad' => 0,
                    'estimatedDimensionsM' => ['width' => 64, 'depth' => 31, 'height' => 21.5],
                    'estimatedStoreys' => 5,
                    'accentColor' => '#c01f34',
                    'wallColor' => '#f2f3ef',
                    'estimated' => true,
                ],
                'source_references_json' => ['EV-002a', 'EV-002b', 'EV-002c', 'EV-002d', 'EV-002e', 'EV-004'],
                'known_unknowns_json' => [
                    'Surveyed exact meter dimensions and floor-to-floor heights',
                    'Official floor numbering signage convention (ADR-004)',
                    'Internal floor plans, room codes, office directories, and verified navigation graph edges',
                ],
                'confidence' => 'owner_confirmed',
                'status' => 'published',
            ],
            [
                'id' => 'bldg-dtvet',
                'name' => 'DTVET Building',
                'code' => 'DTVET',
                'aliases_json' => ['DTVET', 'Technical Vocational', 'East Solar Red Roof Building'],
                'category' => 'academic_provisional',
                'category_label' => 'Technical-Vocational Facility (Sign Visible)',
                'description' => 'Red-roofed campus building situated east of the central drive directly south-east of the Norbert Building, featuring twin rooftop solar strips and a crimson entrance portico displaying the "DTVET" sign (EV-004).',
                'model_asset_id' => 'asset-bldg-dtvet',
                'blockout_spec_json' => [
                    'archetype' => 'dtvet_building',
                    'position' => ['x' => 37, 'y' => 0, 'z' => 42],
                    'rotationYRad' => 0,
                    'estimatedDimensionsM' => ['width' => 22, 'depth' => 30, 'height' => 9.2],
                    'estimatedStoreys' => 2,
                    'accentColor' => '#b91c2e',
                    'wallColor' => '#f2f3f0',
                    'estimated' => true,
                ],
                'source_references_json' => ['EV-004'],
                'known_unknowns_json' => [
                    'Full official building name and room/workshop directory',
                    'Surveyed dimensions, exact entrances, and indoor layout',
                ],
                'confidence' => 'owner_confirmed',
                'status' => 'published',
            ],
            [
                'id' => 'bldg-computer-lab',
                'name' => 'Computer Laboratory',
                'code' => 'CLAB',
                'aliases_json' => ['Computer Lab', 'Computer Laboratory', 'CLAB', 'IT Lab', 'Solar Lab Wing'],
                'category' => 'academic_provisional',
                'category_label' => 'Academic Laboratory Facility',
                'description' => 'Continuous solar-roofed single-storey Computer Laboratory positioned directly south of the Norbert Building front drive, facing the Covered Basketball Court, joined flush to the east Gabled Solar Annex, with a covered east entrance/exit passageway opening onto the central campus drive (owner-confirmed, EV-004).',
                'model_asset_id' => 'asset-bldg-computer-lab',
                'blockout_spec_json' => [
                    'archetype' => 'computer_lab',
                    'position' => ['x' => -4.5, 'y' => 0, 'z' => 21.4],
                    'rotationYRad' => 0,
                    'estimatedDimensionsM' => ['width' => 37.2, 'depth' => 6.0, 'height' => 5.2],
                    'estimatedStoreys' => 1,
                    'accentColor' => '#14315c',
                    'wallColor' => '#f2f3f0',
                    'estimated' => true,
                ],
                'source_references_json' => ['EV-004'],
                'known_unknowns_json' => [
                    'Individual computer laboratory room numbers and floor plans',
                    'Surveyed meter dimensions and verified doorway navigation nodes',
                ],
                'confidence' => 'owner_confirmed',
                'status' => 'published',
            ],
            [
                'id' => 'bldg-covered-court',
                'name' => 'Covered Basketball Court (Name Pending)',
                'code' => 'CRT-P',
                'aliases_json' => ['Covered Court', 'Barrel Vault Court', 'Basketball Court', 'Gym Court'],
                'category' => 'student_services',
                'category_label' => 'Provisional Campus Structure (EV-004)',
                'description' => 'Silver-blue metallic barrel-vaulted covered court positioned in front of the Norbert Building courtyard with a colorful multi-purpose court floor (EV-004). Official CJC name pending owner confirmation.',
                'model_asset_id' => 'asset-bldg-covered-court',
                'blockout_spec_json' => [
                    'archetype' => 'covered_court',
                    'position' => ['x' => -11, 'y' => 0, 'z' => 34],
                    'rotationYRad' => 0,
                    'estimatedDimensionsM' => ['width' => 19, 'depth' => 28, 'height' => 12.0],
                    'estimatedStoreys' => 1,
                    'accentColor' => '#1d6fa5',
                    'wallColor' => '#adbdd0',
                    'estimated' => true,
                ],
                'source_references_json' => ['EV-004'],
                'known_unknowns_json' => ['Official Cor Jesu College court/facility name', 'Surveyed dimensions and verified pedestrian access nodes'],
                'confidence' => 'provisional',
                'status' => 'published',
            ],
            [
                'id' => 'bldg-solar-annex',
                'name' => 'Gabled Solar-Roof Annex (Name Pending)',
                'code' => 'ANX-P',
                'aliases_json' => ['Solar Annex', 'Gabled Solar Building', 'Center Annex'],
                'category' => 'academic_provisional',
                'category_label' => 'Provisional Campus Structure (EV-004)',
                'description' => 'Gabled light-colored building attached immediately east of the barrel-vaulted covered court along the central campus drive, with four longitudinal rows of rooftop solar panels (EV-004).',
                'model_asset_id' => 'asset-bldg-solar-annex',
                'blockout_spec_json' => [
                    'archetype' => 'solar_annex',
                    'position' => ['x' => 6.1, 'y' => 0, 'z' => 35.4],
                    'rotationYRad' => 0,
                    'estimatedDimensionsM' => ['width' => 15.4, 'depth' => 22.4, 'height' => 7.4],
                    'estimatedStoreys' => 1,
                    'accentColor' => '#14315c',
                    'wallColor' => '#f2f3f0',
                    'estimated' => true,
                ],
                'source_references_json' => ['EV-004'],
                'known_unknowns_json' => ['Official Cor Jesu College building name and function', 'Surveyed dimensions, entrances, and interior rooms'],
                'confidence' => 'provisional',
                'status' => 'published',
            ],
            [
                'id' => 'bldg-octagonal-pavilion',
                'name' => 'Octagonal Crimson Pavilion (Name Pending)',
                'code' => 'PAV-P',
                'aliases_json' => ['Octagonal Pavilion', 'Red Roof Gym', 'Rotunda', 'Gymnasium', 'Pavilion'],
                'category' => 'student_services',
                'category_label' => 'Provisional Campus Structure (EV-004)',
                'description' => 'Multi-sided radial crimson-roofed pavilion/gymnasium in the central foreground south of the covered court, supported by red cylindrical perimeter columns with a steel truss/mast along the central roof ridge (EV-004).',
                'model_asset_id' => 'asset-bldg-octagonal-pavilion',
                'blockout_spec_json' => [
                    'archetype' => 'octagonal_pavilion',
                    'position' => ['x' => -2, 'y' => 0, 'z' => 68],
                    'rotationYRad' => 0,
                    'estimatedDimensionsM' => ['width' => 44, 'depth' => 44, 'height' => 15.2],
                    'estimatedStoreys' => 1,
                    'accentColor' => '#b42c37',
                    'wallColor' => '#d9dde2',
                    'estimated' => true,
                ],
                'source_references_json' => ['EV-004'],
                'known_unknowns_json' => ['Official Cor Jesu College pavilion/gymnasium name', 'Surveyed diameter, seating/interior layout, and verified entrances'],
                'confidence' => 'provisional',
                'status' => 'published',
            ],
            [
                'id' => 'bldg-east-solar-hall',
                'name' => 'Flat-Roof Solar Building (Name Pending)',
                'code' => 'ESH-P',
                'aliases_json' => ['East Solar Building', 'Flat Roof Solar', 'Red Fascia Solar Building'],
                'category' => 'academic_provisional',
                'category_label' => 'Provisional Campus Structure (EV-004)',
                'description' => 'Rectangular white building with bold crimson top fascia, four parallel rooftop photovoltaic arrays, and an attached lower flat-roofed annex located east-northeast of DTVET (EV-004).',
                'model_asset_id' => 'asset-bldg-east-solar-hall',
                'blockout_spec_json' => [
                    'archetype' => 'east_solar_hall',
                    'position' => ['x' => 64, 'y' => 0, 'z' => 24],
                    'rotationYRad' => -0.18,
                    'estimatedDimensionsM' => ['width' => 26, 'depth' => 15, 'height' => 7.6],
                    'estimatedStoreys' => 2,
                    'accentColor' => '#c02035',
                    'wallColor' => '#f2f3f0',
                    'estimated' => true,
                ],
                'source_references_json' => ['EV-004'],
                'known_unknowns_json' => ['Official Cor Jesu College building name and offices/classrooms', 'Surveyed dimensions and entrance access points'],
                'confidence' => 'provisional',
                'status' => 'published',
            ],
            [
                'id' => 'bldg-ref-02',
                'name' => 'Single-Storey Classroom Wing (Ref 2 / Name Pending)',
                'code' => 'REF-02',
                'aliases_json' => ['Reference 2', 'Single-Storey Building', 'Classroom Wing', 'Long Solar Wing'],
                'category' => 'academic_provisional',
                'category_label' => 'Provisional Reference Building (EV-003 & EV-004)',
                'description' => 'Long linear crimson-roofed building wing lined end-to-end with rooftop solar panels along the southeast campus corridor (EV-003 & EV-004).',
                'model_asset_id' => 'asset-bldg-ref-02',
                'blockout_spec_json' => [
                    'archetype' => 'east_linear_wing',
                    'position' => ['x' => 74, 'y' => 0, 'z' => 54],
                    'rotationYRad' => -0.45,
                    'estimatedDimensionsM' => ['width' => 48, 'depth' => 10.5, 'height' => 5.8],
                    'estimatedStoreys' => 1,
                    'accentColor' => '#b42c37',
                    'wallColor' => '#f5f4ef',
                    'estimated' => true,
                ],
                'source_references_json' => ['EV-003', 'EV-004'],
                'known_unknowns_json' => ['Official Cor Jesu College building name and code', 'Exact wing length, classroom bay count, and room codes'],
                'confidence' => 'provisional',
                'status' => 'published',
            ],
            [
                'id' => 'bldg-terracotta-pavilion',
                'name' => 'Terracotta-Roof Solar Building (Name Pending)',
                'code' => 'TRP-P',
                'aliases_json' => ['Terracotta Building', 'Orange Roof Building', 'Southeast Solar Building'],
                'category' => 'academic_provisional',
                'category_label' => 'Provisional Campus Structure (EV-004)',
                'description' => 'Hipped warm-orange/terracotta roofed building topped with three parallel rooftop solar-panel arrays in the southeast campus foreground (EV-004).',
                'model_asset_id' => 'asset-bldg-terracotta-pavilion',
                'blockout_spec_json' => [
                    'archetype' => 'terracotta_pavilion',
                    'position' => ['x' => 54, 'y' => 0, 'z' => 80],
                    'rotationYRad' => -0.22,
                    'estimatedDimensionsM' => ['width' => 20, 'depth' => 16, 'height' => 9.8],
                    'estimatedStoreys' => 1,
                    'accentColor' => '#d97736',
                    'wallColor' => '#f2f3f0',
                    'estimated' => true,
                ],
                'source_references_json' => ['EV-004'],
                'known_unknowns_json' => ['Official Cor Jesu College building name and purpose', 'Surveyed footprint and entrance locations'],
                'confidence' => 'provisional',
                'status' => 'published',
            ],
            // Deliberate internal unpublished draft verifying public endpoints never leak draft records
            [
                'id' => 'bldg-draft-unverified',
                'name' => 'Unpublished Draft Candidate (Internal Test Only)',
                'code' => 'DRAFT-00',
                'aliases_json' => ['Internal Draft'],
                'category' => 'other',
                'category_label' => 'Draft Record',
                'description' => 'Internal unpublished placeholder verifying strict public draft filtering.',
                'model_asset_id' => null,
                'blockout_spec_json' => [
                    'archetype' => 'single_storey_wing',
                    'position' => ['x' => 0, 'y' => 0, 'z' => 120],
                    'rotationYRad' => 0,
                    'estimatedDimensionsM' => ['width' => 10, 'depth' => 8, 'height' => 4],
                    'estimatedStoreys' => 1,
                    'accentColor' => '#9b1c2e',
                    'wallColor' => '#e2e8f0',
                    'estimated' => true,
                ],
                'source_references_json' => [],
                'known_unknowns_json' => ['Not approved for public display'],
                'confidence' => 'provisional',
                'status' => 'draft',
            ],
        ];

        foreach ($buildings as $building) {
            Building::withTrashed()->updateOrCreate(
                ['id' => $building['id']],
                array_merge($building, ['campus_id' => $campus->id, 'deleted_at' => null])
            );
        }

        // Route profiles
        $profiles = [
            [
                'id' => 'standard_walking',
                'name' => 'Standard Walking',
                'description' => 'Default public pedestrian walking route using verified walkways, corridors, ramps, and stairs.',
                'config_json' => ['allow_stairs' => true, 'require_accessible' => false, 'allow_staff_only' => false],
                'enabled_public' => true,
            ],
            [
                'id' => 'step_free',
                'name' => 'Step-Free (Accessible)',
                'description' => 'Strictly excludes stairs and permits only verified step-free paths, ramps, and elevators.',
                'config_json' => ['allow_stairs' => false, 'require_accessible' => true, 'allow_staff_only' => false],
                'enabled_public' => true,
            ],
            [
                'id' => 'staff_restricted',
                'name' => 'Staff Restricted',
                'description' => 'Authorized institutional staff profile permitting staff-only corridors and service paths.',
                'config_json' => ['allow_stairs' => true, 'require_accessible' => false, 'allow_staff_only' => true],
                'enabled_public' => false,
            ],
        ];

        foreach ($profiles as $profile) {
            RouteProfile::updateOrCreate(['id' => $profile['id']], $profile);
        }

        // Provisional outdoor graph nodes (24 nodes matching web-client/src/navigation/provisionalCampusGraph.ts)
        $nodes = [
            ['id' => 'n-norbert-front', 'building_id' => 'bldg-norbert', 'label' => 'Norbert Building Front Portal', 'x' => 0, 'y' => 0, 'z' => 0.2, 'node_type' => 'entrance'],
            ['id' => 'n-norbert-plaza-mid', 'building_id' => null, 'label' => 'Norbert Courtyard Axial Walkway', 'x' => 0, 'y' => 0, 'z' => 11.8, 'node_type' => 'outdoor_junction'],
            ['id' => 'n-norbert-drive-center', 'building_id' => null, 'label' => 'Norbert Front Drive Crossing', 'x' => 0, 'y' => 0, 'z' => 16.6, 'node_type' => 'outdoor_junction'],
            ['id' => 'n-norbert-drive-west', 'building_id' => null, 'label' => 'Northwest Promenade Junction', 'x' => -26.2, 'y' => 0, 'z' => 16.6, 'node_type' => 'outdoor_junction'],
            ['id' => 'n-norbert-drive-east', 'building_id' => null, 'label' => 'Central Campus Drive North Junction', 'x' => 19.5, 'y' => 0, 'z' => 16.6, 'node_type' => 'outdoor_junction'],
            ['id' => 'n-norbert-west-side', 'building_id' => null, 'label' => 'Norbert West Perimeter Path', 'x' => -35.5, 'y' => 0, 'z' => 16.6, 'node_type' => 'outdoor_junction'],
            ['id' => 'n-norbert-nw-corner', 'building_id' => null, 'label' => 'Norbert Rear Northwest Corner', 'x' => -35.5, 'y' => 0, 'z' => -28.0, 'node_type' => 'outdoor_junction'],
            ['id' => 'n-norbert-gate6', 'building_id' => 'bldg-norbert', 'label' => 'Norbert Building — Gate 6 (Rear)', 'x' => 0, 'y' => 0, 'z' => -28.0, 'node_type' => 'entrance'],
            ['id' => 'n-clab-drive-jct', 'building_id' => null, 'label' => 'Computer Lab Drive Approach', 'x' => 19.5, 'y' => 0, 'z' => 21.4, 'node_type' => 'outdoor_junction'],
            ['id' => 'n-clab-east-entrance', 'building_id' => 'bldg-computer-lab', 'label' => 'Computer Laboratory East Passageway', 'x' => 15.2, 'y' => 0, 'z' => 21.4, 'node_type' => 'entrance'],
            ['id' => 'n-west-prom-court', 'building_id' => null, 'label' => 'West Promenade (Covered Court)', 'x' => -26.2, 'y' => 0, 'z' => 42.0, 'node_type' => 'outdoor_junction'],
            ['id' => 'n-court-entrance', 'building_id' => 'bldg-covered-court', 'label' => 'Covered Basketball Court West Entry', 'x' => -20.8, 'y' => 0, 'z' => 42.0, 'node_type' => 'entrance'],
            ['id' => 'n-west-prom-south', 'building_id' => null, 'label' => 'West Promenade South Corner', 'x' => -26.2, 'y' => 0, 'z' => 66.0, 'node_type' => 'outdoor_junction'],
            ['id' => 'n-central-drive-annex', 'building_id' => null, 'label' => 'Central Campus Drive (Solar Annex)', 'x' => 19.5, 'y' => 0, 'z' => 35.4, 'node_type' => 'outdoor_junction'],
            ['id' => 'n-annex-entrance', 'building_id' => 'bldg-solar-annex', 'label' => 'Gabled Solar-Roof Annex East Entry', 'x' => 14.4, 'y' => 0, 'z' => 35.4, 'node_type' => 'entrance'],
            ['id' => 'n-central-drive-plaza', 'building_id' => null, 'label' => 'DTVET & Pavilion Plaza Junction', 'x' => 19.5, 'y' => 0, 'z' => 66.0, 'node_type' => 'outdoor_junction'],
            ['id' => 'n-pavilion-entrance', 'building_id' => 'bldg-octagonal-pavilion', 'label' => 'Octagonal Crimson Pavilion East Plaza', 'x' => 16.0, 'y' => 0, 'z' => 66.0, 'node_type' => 'entrance'],
            ['id' => 'n-dtvet-apron', 'building_id' => null, 'label' => 'DTVET Parking Apron', 'x' => 34.5, 'y' => 0, 'z' => 66.0, 'node_type' => 'outdoor_junction'],
            ['id' => 'n-dtvet-entrance', 'building_id' => 'bldg-dtvet', 'label' => 'DTVET Main Portico Entrance', 'x' => 34.5, 'y' => 0, 'z' => 60.2, 'node_type' => 'entrance'],
            ['id' => 'n-east-road-mid', 'building_id' => null, 'label' => 'East Campus Connector Road', 'x' => 45.0, 'y' => 0, 'z' => 19.0, 'node_type' => 'outdoor_junction'],
            ['id' => 'n-esh-entrance', 'building_id' => 'bldg-east-solar-hall', 'label' => 'Flat-Roof Solar Building Approach', 'x' => 52.0, 'y' => 0, 'z' => 19.0, 'node_type' => 'entrance'],
            ['id' => 'n-se-apron', 'building_id' => null, 'label' => 'Southeast Campus Apron', 'x' => 46.0, 'y' => 0, 'z' => 66.0, 'node_type' => 'outdoor_junction'],
            ['id' => 'n-ref02-entrance', 'building_id' => 'bldg-ref-02', 'label' => 'Long Solar Wing Approach (REF-02)', 'x' => 56.0, 'y' => 0, 'z' => 56.0, 'node_type' => 'entrance'],
            ['id' => 'n-terracotta-entrance', 'building_id' => 'bldg-terracotta-pavilion', 'label' => 'Terracotta Solar Building Approach', 'x' => 46.0, 'y' => 0, 'z' => 71.0, 'node_type' => 'entrance'],
        ];

        $nodeCoords = [];
        foreach ($nodes as $node) {
            $nodeCoords[$node['id']] = $node;
            PathNode::updateOrCreate(
                ['id' => $node['id']],
                array_merge($node, [
                    'campus_id' => $campus->id,
                    'floor_id' => null,
                    'confidence' => 'provisional',
                    'status' => 'published',
                ])
            );
        }

        // Confirmed entrances anchored to path nodes
        $entrances = [
            [
                'id' => 'ent-norbert-front',
                'building_id' => 'bldg-norbert',
                'name' => 'Main Courtyard Entrance Portal (Front)',
                'node_id' => 'n-norbert-front',
                'local_x' => 0,
                'local_y' => 0,
                'local_z' => -0.2,
                'access_type' => 'accessible',
                'confidence' => 'owner_confirmed',
                'status' => 'published',
            ],
            [
                'id' => 'ent-norbert-gate-6',
                'building_id' => 'bldg-norbert',
                'name' => 'Gate 6 — Rear Center Entrance',
                'node_id' => 'n-norbert-gate6',
                'local_x' => 0,
                'local_y' => 0,
                'local_z' => -25.2,
                'access_type' => 'main',
                'confidence' => 'owner_confirmed',
                'status' => 'published',
            ],
            [
                'id' => 'ent-computer-lab-east',
                'building_id' => 'bldg-computer-lab',
                'name' => 'East Entrance / Exit Passageway (Central Drive)',
                'node_id' => 'n-clab-east-entrance',
                'local_x' => 14.1,
                'local_y' => 0,
                'local_z' => 21.4,
                'access_type' => 'main',
                'confidence' => 'owner_confirmed',
                'status' => 'published',
            ],
        ];

        foreach ($entrances as $entrance) {
            Entrance::updateOrCreate(['id' => $entrance['id']], $entrance);
        }

        // Provisional outdoor edges (all confidence='provisional', accessible='unknown')
        $edgeDefs = [
            ['e-01', 'n-norbert-front', 'n-norbert-plaza-mid', 'walkway', 'Norbert Courtyard Axial Plaza'],
            ['e-02', 'n-norbert-plaza-mid', 'n-norbert-drive-center', 'crossing', 'Norbert Front Campus Drive'],
            ['e-03', 'n-norbert-drive-center', 'n-norbert-drive-west', 'walkway', 'Norbert Front Promenade (West)'],
            ['e-04', 'n-norbert-drive-center', 'n-norbert-drive-east', 'walkway', 'Norbert Front Promenade (East)'],
            ['e-05', 'n-norbert-drive-west', 'n-norbert-west-side', 'walkway', 'Norbert West Side Approach'],
            ['e-06', 'n-norbert-west-side', 'n-norbert-nw-corner', 'walkway', 'Norbert West Perimeter Road'],
            ['e-07', 'n-norbert-nw-corner', 'n-norbert-gate6', 'walkway', 'Rear Perimeter Road to Gate 6'],
            ['e-08', 'n-norbert-drive-east', 'n-clab-drive-jct', 'walkway', 'Central Campus Drive'],
            ['e-09', 'n-clab-drive-jct', 'n-clab-east-entrance', 'doorway', 'Computer Laboratory East Passageway'],
            ['e-10', 'n-norbert-drive-west', 'n-west-prom-court', 'walkway', 'West Paved Promenade'],
            ['e-11', 'n-west-prom-court', 'n-court-entrance', 'walkway', 'Covered Basketball Court Entrance'],
            ['e-12', 'n-west-prom-court', 'n-west-prom-south', 'walkway', 'West Paved Promenade (South)'],
            ['e-13', 'n-clab-drive-jct', 'n-central-drive-annex', 'walkway', 'Central Campus Drive'],
            ['e-14', 'n-central-drive-annex', 'n-annex-entrance', 'doorway', 'Gabled Solar Annex Entry'],
            ['e-15', 'n-central-drive-annex', 'n-central-drive-plaza', 'walkway', 'Central Campus Drive (South)'],
            ['e-16', 'n-central-drive-plaza', 'n-pavilion-entrance', 'walkway', 'Octagonal Pavilion Plaza'],
            ['e-17', 'n-central-drive-plaza', 'n-dtvet-apron', 'walkway', 'DTVET Parking Apron'],
            ['e-18', 'n-dtvet-apron', 'n-dtvet-entrance', 'doorway', 'DTVET Main Portico'],
            ['e-19', 'n-norbert-drive-east', 'n-east-road-mid', 'walkway', 'East Campus Connector Road'],
            ['e-20', 'n-east-road-mid', 'n-esh-entrance', 'walkway', 'Flat-Roof Solar Building Walkway'],
            ['e-21', 'n-dtvet-apron', 'n-se-apron', 'walkway', 'Southeast Campus Apron'],
            ['e-22', 'n-se-apron', 'n-ref02-entrance', 'walkway', 'Long Solar Wing Walkway'],
            ['e-23', 'n-se-apron', 'n-terracotta-entrance', 'walkway', 'Terracotta Building Approach'],
        ];

        foreach ($edgeDefs as [$id, $fromId, $toId, $edgeType, $label]) {
            $from = $nodeCoords[$fromId];
            $to = $nodeCoords[$toId];
            $dist = round(max(1.0, sqrt(
                ($to['x'] - $from['x']) ** 2 +
                ($to['y'] - $from['y']) ** 2 +
                ($to['z'] - $from['z']) ** 2
            )), 2);

            PathEdge::updateOrCreate(
                ['id' => $id],
                [
                    'campus_id' => $campus->id,
                    'from_node_id' => $fromId,
                    'to_node_id' => $toId,
                    'distance_m' => $dist,
                    'edge_type' => $edgeType,
                    'directionality' => 'bidirectional',
                    'accessible' => 'unknown',
                    'access_rules_json' => ['access' => 'public'],
                    'label' => $label,
                    'confidence' => 'provisional',
                    'status' => 'published',
                ]
            );
        }

        GraphVersion::updateOrCreate(
            ['campus_id' => $campus->id, 'version' => 1],
            [
                'change_summary' => 'Initial provisional aerial outdoor walkway graph (24 nodes, 23 edges; unwalked preview only).',
                'verified_walk_notes' => 'Pending physical on-site walk validation by a Cor Jesu College representative.',
                'published_at' => now(),
            ]
        );
    }
}
