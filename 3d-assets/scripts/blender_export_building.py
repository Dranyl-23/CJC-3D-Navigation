#!/usr/bin/env python3
"""
Blender 4.x Headless Building Export & QA Script
Cor Jesu College — 3D Smart Campus Navigation Platform

Enforces 3d-development/blender-modeling.md & docs/asset-pipeline.md:
- Checks real-world meter units (1 unit = 1 m)
- Flags unapplied non-uniform/negative scales and missing UVs
- Supports collection separation: LOD0 (default), LOD1, LOD2, and PROXY_COLLISION
- Exports immutable versioned glTF 2.0 (.glb) files with +Y Up (cjc-local-meters-v1)
- Emits a JSON QA report (dimensions, mesh/triangle/material counts, file bytes)

Usage:
  blender --background 3d-assets/sources/bldg-ref-01.blend \
    --python 3d-assets/scripts/blender_export_building.py -- \
    --entity-id bldg-ref-01 --version 0.2.0 --out 3d-assets/exports
"""

import argparse
import json
import os
import sys

try:
    import bpy
except ImportError:
    print(
        "ERROR: This script must be run inside Blender (blender --background <file.blend> --python ...).",
        file=sys.stderr,
    )
    sys.exit(1)


def parse_args():
    argv = sys.argv
    if "--" in argv:
        argv = argv[argv.index("--") + 1 :]
    else:
        argv = []

    parser = argparse.ArgumentParser(description="Export and inspect a campus building GLB from Blender.")
    parser.add_argument("--entity-id", required=True, help="Stable domain UUID/ID (e.g., bldg-ref-01)")
    parser.add_argument("--version", required=True, help="Semver version string (e.g., 0.2.0)")
    parser.add_argument("--out", default="3d-assets/exports", help="Output directory for versioned .glb files")
    parser.add_argument("--lod", default="lod0", help="LOD collection name to export (default: lod0 or all render meshes)")
    parser.add_argument("--apply-transforms", action="store_true", help="Apply rotation & scale before export")
    return parser.parse_args(argv)


def collect_mesh_objects(lod_name: str):
    target_lower = lod_name.lower()
    matching_col = None
    for col in bpy.data.collections:
        if col.name.lower() == target_lower:
            matching_col = col
            break

    if matching_col is not None:
        return [obj for obj in matching_col.all_objects if obj.type == "MESH"]

    # Fallback: all visible render meshes excluding PROXY_* helpers
    return [
        obj
        for obj in bpy.context.scene.objects
        if obj.type == "MESH" and not obj.name.upper().startswith("PROXY_")
    ]


def inspect_scene(objects):
    warnings = []
    total_triangles = 0
    material_names = set()

    scene = bpy.context.scene
    if scene.unit_settings.system != "METRIC" or abs(scene.unit_settings.scale_length - 1.0) > 1e-4:
        warnings.append(
            f"Scene units are {scene.unit_settings.system} (scale {scene.unit_settings.scale_length}); expected METRIC 1.0 (1 unit = 1 meter)."
        )

    min_x = min_y = min_z = float("inf")
    max_x = max_y = max_z = float("-inf")

    for obj in objects:
        sx, sy, sz = obj.scale
        if sx < 0 or sy < 0 or sz < 0:
            warnings.append(f"Mesh '{obj.name}' has negative scale ({sx:.3f}, {sy:.3f}, {sz:.3f}) — normals may be inverted.")
        if abs(sx - 1.0) > 1e-3 or abs(sy - 1.0) > 1e-3 or abs(sz - 1.0) > 1e-3:
            warnings.append(f"Mesh '{obj.name}' has unapplied scale ({sx:.3f}, {sy:.3f}, {sz:.3f}).")

        mesh = obj.data
        if not mesh.uv_layers:
            warnings.append(f"Mesh '{obj.name}' has no UV map.")

        mesh.calc_loop_triangles()
        total_triangles += len(mesh.loop_triangles)

        for mat in mesh.materials:
            if mat is not None:
                material_names.add(mat.name)

        for corner in obj.bound_box:
            world_corner = obj.matrix_world @ bpy.mathutils.Vector(corner) if hasattr(bpy, "mathutils") else obj.matrix_world @ obj.location
            min_x = min(min_x, world_corner.x)
            max_x = max(max_x, world_corner.x)
            min_y = min(min_y, world_corner.y)
            max_y = max(max_y, world_corner.y)
            min_z = min(min_z, world_corner.z)
            max_z = max(max_z, world_corner.z)

    dimensions_m = {
        "width_m": round(max_x - min_x, 3) if objects and max_x > min_x else 0.0,
        "depth_m": round(max_y - min_y, 3) if objects and max_y > min_y else 0.0,
        "height_m": round(max_z - min_z, 3) if objects and max_z > min_z else 0.0,
    }

    return {
        "mesh_count": len(objects),
        "triangle_count": total_triangles,
        "material_count": len(material_names),
        "materials": sorted(material_names),
        "dimensions_m": dimensions_m,
        "warnings": warnings,
    }


def main():
    args = parse_args()
    os.makedirs(args.out, exist_ok=True)

    objects = collect_mesh_objects(args.lod)
    if not objects:
        print(f"ERROR: No mesh objects found for LOD '{args.lod}'.", file=sys.stderr)
        sys.exit(2)

    bpy.ops.object.select_all(action="DESELECT")
    for obj in objects:
        obj.select_set(True)
    bpy.context.view_layer.objects.active = objects[0]

    if args.apply_transforms:
        bpy.ops.object.transform_apply(location=False, rotation=True, scale=True)

    qa = inspect_scene(objects)

    suffix = "" if args.lod.lower() == "lod0" else f".{args.lod.lower()}"
    glb_name = f"{args.entity_id}{suffix}.v{args.version}.glb"
    glb_path = os.path.join(args.out, glb_name)

    bpy.ops.export_scene.gltf(
        filepath=glb_path,
        export_format="GLB",
        use_selection=True,
        export_yup=True,
        export_apply=True,
        export_normals=True,
        export_texcoords=True,
        export_materials="EXPORT",
    )

    file_size = os.path.getsize(glb_path) if os.path.exists(glb_path) else 0
    report = {
        "entity_id": args.entity_id,
        "version": args.version,
        "lod": args.lod.lower(),
        "output_file": glb_path,
        "file_size_bytes": file_size,
        "coordinate_system": "cjc-local-meters-v1",
        "qa": qa,
    }

    report_path = os.path.join(args.out, f"{args.entity_id}{suffix}.v{args.version}.report.json")
    with open(report_path, "w", encoding="utf-8") as f:
        json.dump(report, f, indent=2)

    print(json.dumps(report, indent=2))


if __name__ == "__main__":
    main()
