-- Cor Jesu College, Inc. — 3D Smart Campus Navigation System
-- Reference MySQL 8.0+ Schema DDL (mirrors api/database/migrations/*)
-- Canonical coordinate convention: WGS84 for campus reference; local meters (X=East, Y=Up, Z=North) for 3D & graph.

CREATE DATABASE IF NOT EXISTS cjc_campus_nav
  CHARACTER SET utf8mb4
  COLLATE utf8mb4_unicode_ci;

USE cjc_campus_nav;

CREATE TABLE roles (
  id VARCHAR(64) NOT NULL PRIMARY KEY,
  name VARCHAR(80) NOT NULL UNIQUE,
  description VARCHAR(255) NULL,
  permissions_json JSON NOT NULL,
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE users (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  role_id VARCHAR(64) NULL,
  name VARCHAR(255) NOT NULL,
  email VARCHAR(255) NOT NULL UNIQUE,
  email_verified_at TIMESTAMP NULL,
  password VARCHAR(255) NOT NULL,
  remember_token VARCHAR(100) NULL,
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL,
  INDEX idx_users_role_id (role_id),
  CONSTRAINT fk_users_role FOREIGN KEY (role_id) REFERENCES roles(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE media_assets (
  id VARCHAR(64) NOT NULL PRIMARY KEY,
  entity_id VARCHAR(64) NULL,
  render_mode VARCHAR(32) NOT NULL DEFAULT 'procedural_blockout',
  file_path VARCHAR(255) NULL,
  original_filename VARCHAR(255) NULL,
  source_file VARCHAR(255) NULL,
  mime_type VARCHAR(120) NOT NULL DEFAULT 'application/octet-stream',
  size_bytes BIGINT UNSIGNED NOT NULL DEFAULT 0,
  checksum VARCHAR(64) NOT NULL DEFAULT '',
  version VARCHAR(64) NOT NULL DEFAULT '0.1.0',
  source VARCHAR(255) NOT NULL DEFAULT 'owner_reference',
  license VARCHAR(120) NOT NULL DEFAULT 'institutional_internal',
  confidence VARCHAR(32) NOT NULL DEFAULT 'provisional',
  status VARCHAR(32) NOT NULL DEFAULT 'draft',
  metadata_json JSON NULL,
  uploaded_by BIGINT UNSIGNED NULL,
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL,
  INDEX idx_media_entity_status (entity_id, status),
  INDEX idx_media_status_confidence (status, confidence),
  CONSTRAINT fk_media_uploaded_by FOREIGN KEY (uploaded_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE campuses (
  id VARCHAR(64) NOT NULL PRIMARY KEY,
  name VARCHAR(160) NOT NULL,
  slug VARCHAR(120) NOT NULL UNIQUE,
  location_label VARCHAR(200) NOT NULL DEFAULT '',
  origin_lat DECIMAL(10,7) NOT NULL,
  origin_lng DECIMAL(10,7) NOT NULL,
  coordinate_system_version VARCHAR(64) NOT NULL DEFAULT 'cjc-local-meters-v1',
  origin_confidence VARCHAR(32) NOT NULL DEFAULT 'provisional',
  origin_note TEXT NULL,
  boundary_geojson JSON NULL,
  source_references_json JSON NULL,
  known_unknowns_json JSON NULL,
  metadata_json JSON NULL,
  confidence VARCHAR(32) NOT NULL DEFAULT 'provisional',
  status VARCHAR(32) NOT NULL DEFAULT 'draft',
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL,
  INDEX idx_campuses_slug_status (slug, status)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE buildings (
  id VARCHAR(64) NOT NULL PRIMARY KEY,
  campus_id VARCHAR(64) NOT NULL,
  name VARCHAR(180) NOT NULL,
  code VARCHAR(32) NULL,
  aliases_json JSON NULL,
  category VARCHAR(64) NOT NULL DEFAULT 'academic_provisional',
  category_label VARCHAR(140) NULL,
  description TEXT NULL,
  model_asset_id VARCHAR(64) NULL,
  blockout_spec_json JSON NULL,
  footprint_geojson JSON NULL,
  source_references_json JSON NULL,
  known_unknowns_json JSON NULL,
  confidence VARCHAR(32) NOT NULL DEFAULT 'provisional',
  status VARCHAR(32) NOT NULL DEFAULT 'draft',
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL,
  deleted_at TIMESTAMP NULL,
  INDEX idx_buildings_campus_status (campus_id, status),
  INDEX idx_buildings_campus_code (campus_id, code),
  INDEX idx_buildings_name (name),
  CONSTRAINT fk_buildings_campus FOREIGN KEY (campus_id) REFERENCES campuses(id) ON DELETE CASCADE,
  CONSTRAINT fk_buildings_model_asset FOREIGN KEY (model_asset_id) REFERENCES media_assets(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE floors (
  id VARCHAR(64) NOT NULL PRIMARY KEY,
  building_id VARCHAR(64) NOT NULL,
  level_index INT NOT NULL,
  name VARCHAR(120) NOT NULL,
  elevation_m DECIMAL(8,2) NOT NULL DEFAULT 0.00,
  floorplan_asset_id VARCHAR(64) NULL,
  confidence VARCHAR(32) NOT NULL DEFAULT 'provisional',
  status VARCHAR(32) NOT NULL DEFAULT 'draft',
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL,
  UNIQUE KEY uq_floors_building_level (building_id, level_index),
  INDEX idx_floors_building_status (building_id, status),
  CONSTRAINT fk_floors_building FOREIGN KEY (building_id) REFERENCES buildings(id) ON DELETE CASCADE,
  CONSTRAINT fk_floors_floorplan_asset FOREIGN KEY (floorplan_asset_id) REFERENCES media_assets(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE path_nodes (
  id VARCHAR(64) NOT NULL PRIMARY KEY,
  campus_id VARCHAR(64) NOT NULL,
  building_id VARCHAR(64) NULL,
  floor_id VARCHAR(64) NULL,
  label VARCHAR(160) NOT NULL,
  x DECIMAL(10,3) NOT NULL,
  y DECIMAL(10,3) NOT NULL DEFAULT 0.000,
  z DECIMAL(10,3) NOT NULL,
  node_type VARCHAR(32) NOT NULL,
  confidence VARCHAR(32) NOT NULL DEFAULT 'provisional',
  status VARCHAR(32) NOT NULL DEFAULT 'draft',
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL,
  INDEX idx_path_nodes_scope (campus_id, building_id, floor_id),
  INDEX idx_path_nodes_status (campus_id, status),
  CONSTRAINT fk_path_nodes_campus FOREIGN KEY (campus_id) REFERENCES campuses(id) ON DELETE CASCADE,
  CONSTRAINT fk_path_nodes_building FOREIGN KEY (building_id) REFERENCES buildings(id) ON DELETE SET NULL,
  CONSTRAINT fk_path_nodes_floor FOREIGN KEY (floor_id) REFERENCES floors(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE path_edges (
  id VARCHAR(64) NOT NULL PRIMARY KEY,
  campus_id VARCHAR(64) NOT NULL,
  from_node_id VARCHAR(64) NOT NULL,
  to_node_id VARCHAR(64) NOT NULL,
  distance_m DECIMAL(10,3) NOT NULL,
  edge_type VARCHAR(32) NOT NULL,
  directionality VARCHAR(24) NOT NULL DEFAULT 'bidirectional',
  accessible VARCHAR(16) NOT NULL DEFAULT 'unknown',
  access_rules_json JSON NULL,
  label VARCHAR(160) NULL,
  confidence VARCHAR(32) NOT NULL DEFAULT 'provisional',
  status VARCHAR(32) NOT NULL DEFAULT 'draft',
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL,
  INDEX idx_path_edges_pair (from_node_id, to_node_id),
  INDEX idx_path_edges_status_conf (campus_id, status, confidence),
  CONSTRAINT fk_path_edges_campus FOREIGN KEY (campus_id) REFERENCES campuses(id) ON DELETE CASCADE,
  CONSTRAINT fk_path_edges_from FOREIGN KEY (from_node_id) REFERENCES path_nodes(id) ON DELETE RESTRICT,
  CONSTRAINT fk_path_edges_to FOREIGN KEY (to_node_id) REFERENCES path_nodes(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE route_profiles (
  id VARCHAR(64) NOT NULL PRIMARY KEY,
  name VARCHAR(120) NOT NULL,
  description VARCHAR(255) NULL,
  config_json JSON NOT NULL,
  enabled_public TINYINT(1) NOT NULL DEFAULT 1,
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE graph_versions (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  campus_id VARCHAR(64) NOT NULL,
  version INT UNSIGNED NOT NULL,
  change_summary VARCHAR(255) NOT NULL,
  published_by BIGINT UNSIGNED NULL,
  verified_walk_notes TEXT NULL,
  published_at TIMESTAMP NULL,
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL,
  UNIQUE KEY uq_graph_versions_campus_ver (campus_id, version),
  CONSTRAINT fk_graph_versions_campus FOREIGN KEY (campus_id) REFERENCES campuses(id) ON DELETE CASCADE,
  CONSTRAINT fk_graph_versions_publisher FOREIGN KEY (published_by) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE rooms (
  id VARCHAR(64) NOT NULL PRIMARY KEY,
  floor_id VARCHAR(64) NOT NULL,
  room_code VARCHAR(64) NOT NULL,
  name VARCHAR(160) NOT NULL,
  category VARCHAR(64) NOT NULL DEFAULT 'classroom',
  description TEXT NULL,
  access_level VARCHAR(32) NOT NULL DEFAULT 'public',
  access_node_id VARCHAR(64) NULL,
  confidence VARCHAR(32) NOT NULL DEFAULT 'provisional',
  status VARCHAR(32) NOT NULL DEFAULT 'draft',
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL,
  INDEX idx_rooms_floor_code (floor_id, room_code),
  INDEX idx_rooms_name (name),
  CONSTRAINT fk_rooms_floor FOREIGN KEY (floor_id) REFERENCES floors(id) ON DELETE CASCADE,
  CONSTRAINT fk_rooms_access_node FOREIGN KEY (access_node_id) REFERENCES path_nodes(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE facilities (
  id VARCHAR(64) NOT NULL PRIMARY KEY,
  campus_id VARCHAR(64) NOT NULL,
  building_id VARCHAR(64) NULL,
  floor_id VARCHAR(64) NULL,
  room_id VARCHAR(64) NULL,
  name VARCHAR(160) NOT NULL,
  category VARCHAR(64) NOT NULL,
  description TEXT NULL,
  opening_hours_json JSON NULL,
  contact_details_json JSON NULL,
  confidence VARCHAR(32) NOT NULL DEFAULT 'provisional',
  status VARCHAR(32) NOT NULL DEFAULT 'draft',
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL,
  INDEX idx_facilities_campus_cat_status (campus_id, category, status),
  INDEX idx_facilities_name (name),
  CONSTRAINT fk_facilities_campus FOREIGN KEY (campus_id) REFERENCES campuses(id) ON DELETE CASCADE,
  CONSTRAINT fk_facilities_building FOREIGN KEY (building_id) REFERENCES buildings(id) ON DELETE SET NULL,
  CONSTRAINT fk_facilities_floor FOREIGN KEY (floor_id) REFERENCES floors(id) ON DELETE SET NULL,
  CONSTRAINT fk_facilities_room FOREIGN KEY (room_id) REFERENCES rooms(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE entrances (
  id VARCHAR(64) NOT NULL PRIMARY KEY,
  building_id VARCHAR(64) NOT NULL,
  name VARCHAR(160) NOT NULL,
  node_id VARCHAR(64) NULL,
  local_x DECIMAL(10,3) NOT NULL DEFAULT 0.000,
  local_y DECIMAL(10,3) NOT NULL DEFAULT 0.000,
  local_z DECIMAL(10,3) NOT NULL DEFAULT 0.000,
  access_type VARCHAR(32) NOT NULL DEFAULT 'main',
  confidence VARCHAR(32) NOT NULL DEFAULT 'provisional',
  status VARCHAR(32) NOT NULL DEFAULT 'draft',
  created_at TIMESTAMP NULL,
  updated_at TIMESTAMP NULL,
  INDEX idx_entrances_building_status (building_id, status),
  CONSTRAINT fk_entrances_building FOREIGN KEY (building_id) REFERENCES buildings(id) ON DELETE CASCADE,
  CONSTRAINT fk_entrances_node FOREIGN KEY (node_id) REFERENCES path_nodes(id) ON DELETE RESTRICT
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE audit_logs (
  id BIGINT UNSIGNED NOT NULL AUTO_INCREMENT PRIMARY KEY,
  actor_id BIGINT UNSIGNED NULL,
  action VARCHAR(64) NOT NULL,
  entity_type VARCHAR(64) NOT NULL,
  entity_id VARCHAR(64) NOT NULL,
  before_json JSON NULL,
  after_json JSON NULL,
  ip_address VARCHAR(45) NULL,
  created_at TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  INDEX idx_audit_entity (entity_type, entity_id),
  INDEX idx_audit_actor_created (actor_id, created_at),
  CONSTRAINT fk_audit_actor FOREIGN KEY (actor_id) REFERENCES users(id) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;
