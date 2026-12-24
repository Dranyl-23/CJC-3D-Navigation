#!/usr/bin/env python3
"""
Blender 4.x Procedural Authoring Script — Cor Jesu College Norbert Building
Generates an editable, modular .blend source file (`3d-assets/sources/bldg-norbert.blend`)
and exports a versioned .glb matching the 4 archived reference photos (EV-002a..d).

Coordinate convention: Metric 1 unit = 1 meter.
Blender Z-up maps directly to Three.js Y-up (`cjc-local-meters-v1`) via glTF `export_yup=True`.

Usage:
  blender --background --python 3d-assets/scripts/blender_build_norbert.py -- \
    --save-blend 3d-assets/sources/bldg-norbert.blend \
    --export-glb 3d-assets/exports/bldg-norbert.v0.2.0.glb
"""

import argparse
import math
import os
import sys

try:
    import bpy
except ImportError:
    print(
        "ERROR: Run inside Blender 4.x: blender --background --python 3d-assets/scripts/blender_build_norbert.py",
        file=sys.stderr,
    )
    sys.exit(1)


def parse_args():
    argv = sys.argv[sys.argv.index("--") + 1 :] if "--" in sys.argv else []
    parser = argparse.ArgumentParser(description="Build editable Norbert Building .blend and optional .glb.")
    parser.add_argument("--save-blend", default="3d-assets/sources/bldg-norbert.blend")
    parser.add_argument("--export-glb", default="")
    return parser.parse_args(argv)


def clear_scene():
    bpy.ops.wm.read_factory_settings(use_empty=True)
    scene = bpy.context.scene
    scene.unit_settings.system = "METRIC"
    scene.unit_settings.scale_length = 1.0


def make_collection(name, parent=None):
    col = bpy.data.collections.new(name)
    (parent or bpy.context.scene.collection).children.link(col)
    return col


def make_material(name, rgba, roughness=0.75, metallic=0.05):
    mat = bpy.data.materials.new(name=name)
    mat.use_nodes = True
    bsdf = mat.node_tree.nodes.get("Principled BSDF")
    if bsdf:
        bsdf.inputs["Base Color"].default_value = rgba
        bsdf.inputs["Roughness"].default_value = roughness
        bsdf.inputs["Metallic"].default_value = metallic
    return mat


def add_box(col, name, center_threejs, size_threejs, mat, rot_threejs=(0.0, 0.0, 0.0)):
    """
    Creates a mesh box using Three.js Y-up (X east, Y up, Z front) coordinates,
    mapped cleanly into Blender Z-up (X_b = X, Y_b = -Z, Z_b = Y).
    """
    tx, ty, tz = center_threejs
    sx, sy, sz = size_threejs
    rx, ry, rz = rot_threejs

    bpy.ops.mesh.primitive_cube_add(size=1.0, location=(tx, -tz, ty))
    obj = bpy.context.active_object
    obj.name = name
    obj.scale = (sx, sz, sy)
    obj.rotation_euler = (rx, -rz, ry)
    if obj.data.materials:
        obj.data.materials[0] = mat
    else:
        obj.data.materials.append(mat)

    for existing_col in list(obj.users_collection):
        existing_col.objects.unlink(obj)
    col.objects.link(obj)
    return obj


def build_norbert():
    lod0 = make_collection("LOD0")
    proxy = make_collection("PROXY_COLLISION")

    mat_white = make_material("CJC_White_Stucco", (0.93, 0.94, 0.96, 1.0), 0.78, 0.02)
    mat_pilaster = make_material("CJC_Slate_Pilaster", (0.45, 0.52, 0.60, 1.0), 0.68, 0.08)
    mat_crimson = make_material("CJC_Crimson_ACP", (0.75, 0.12, 0.20, 1.0), 0.44, 0.16)
    mat_crimson_roof = make_material("CJC_Crimson_Roof", (0.77, 0.14, 0.22, 1.0), 0.52, 0.22)
    mat_slate_roof = make_material("CJC_Slate_Podium_Roof", (0.30, 0.37, 0.44, 1.0), 0.54, 0.28)
    mat_glass = make_material("CJC_Curtain_Glass", (0.09, 0.15, 0.22, 1.0), 0.18, 0.55)
    mat_dark_metal = make_material("CJC_Dark_Railing", (0.24, 0.29, 0.34, 1.0), 0.42, 0.65)
    mat_cream = make_material("CJC_Warm_Canopy", (0.90, 0.89, 0.86, 1.0), 0.80, 0.04)

    # 1. Upper 3 Storeys (Floors 3-5) U-Frame
    add_box(lod0, "Norbert_Spine_Core", (0, 13.35, -11.0), (63.6, 10.1, 8.8), mat_white)
    add_box(lod0, "Norbert_West_Wing_Core", (-28.2, 9.15, 2.2), (7.4, 18.3, 25.0), mat_white)
    add_box(lod0, "Norbert_East_Wing_Core", (28.2, 9.15, 2.2), (7.4, 18.3, 25.0), mat_white)

    for y in (8.4, 11.7, 15.0, 18.3):
        add_box(lod0, f"Norbert_Corridor_Slab_{y}", (0, y, -5.3), (52.0, 0.34, 2.8), mat_cream)

    for px in (-23.8, -18.8, -13.8, -8.8, -3.95, 3.95, 8.8, 13.8, 18.8, 23.8):
        add_box(lod0, f"Norbert_Spine_Pilaster_{px}", (px, 13.45, -3.92), (0.72, 10.2, 0.48), mat_pilaster)

    for fy in (8.4, 11.7, 15.0):
        for bx in (-21.3, -16.3, -11.3, -6.3, 6.3, 11.3, 16.3, 21.3):
            add_box(lod0, f"Norbert_BayWin_{fy}_{bx}", (bx, fy + 1.85, -6.55), (3.9, 1.35, 0.16), mat_glass)
            add_box(lod0, f"Norbert_ParapetL_{fy}_{bx}", (bx - 1.65, fy + 0.62, -3.95), (1.15, 1.02, 0.24), mat_white)
            add_box(lod0, f"Norbert_ParapetR_{fy}_{bx}", (bx + 1.65, fy + 0.62, -3.95), (1.15, 1.02, 0.24), mat_white)
            add_box(lod0, f"Norbert_Rail_{fy}_{bx}", (bx, fy + 1.08, -3.95), (2.25, 0.08, 0.08), mat_dark_metal)

    # Slatted Roof Parapet & Crimson Pitched Roof
    for ry in (18.55, 18.82, 19.09, 19.36):
        add_box(lod0, f"Norbert_RoofSlatL_{ry}", (-13.8, ry, -3.9), (20.2, 0.08, 0.08), mat_dark_metal)
        add_box(lod0, f"Norbert_RoofSlatR_{ry}", (13.8, ry, -3.9), (20.2, 0.08, 0.08), mat_dark_metal)

    add_box(lod0, "Norbert_Crimson_Roof_Front", (0, 19.45, -7.2), (63.4, 0.28, 7.6), mat_crimson_roof, (0.24, 0, 0))
    add_box(lod0, "Norbert_Crimson_Roof_Rear", (0, 19.45, -13.8), (63.4, 0.28, 7.6), mat_crimson_roof, (-0.24, 0, 0))

    # 2. Central Crimson-Framed Glass Core Tower & Penthouse
    add_box(lod0, "Norbert_Tower_Core", (0, 13.7, -5.2), (7.8, 12.2, 4.2), mat_dark_metal)
    add_box(lod0, "Norbert_Tower_Pier_L", (-3.68, 13.7, -3.1), (0.92, 12.4, 0.95), mat_crimson)
    add_box(lod0, "Norbert_Tower_Pier_R", (3.68, 13.7, -3.1), (0.92, 12.4, 0.95), mat_crimson)
    add_box(lod0, "Norbert_Tower_Glass", (0, 13.7, -3.18), (6.48, 11.4, 0.22), mat_glass)
    for sy in (9.4, 12.7, 16.0, 18.8):
        add_box(lod0, f"Norbert_Tower_Spandrel_{sy}", (0, sy, -3.02), (6.52, 0.56, 0.14), mat_white)
    add_box(lod0, "Norbert_Penthouse_Box", (0, 20.45, -4.4), (8.4, 1.5, 4.8), mat_white)
    add_box(lod0, "Norbert_Penthouse_Cap", (0, 21.45, -4.4), (9.2, 0.55, 5.8), mat_crimson_roof)

    # 3. Two-Storey Projecting U-Podium + Slate Sloped Roof
    add_box(lod0, "Norbert_Podium_Main", (0, 3.7, -0.6), (47.2, 7.4, 6.8), mat_white)
    add_box(lod0, "Norbert_Podium_Return_L", (-21.2, 3.7, 8.7), (5.8, 7.4, 12.0), mat_white)
    add_box(lod0, "Norbert_Podium_Return_R", (21.2, 3.7, 8.7), (5.8, 7.4, 12.0), mat_white)
    add_box(lod0, "Norbert_Podium_Crimson_Front", (0, 6.95, 2.86), (47.4, 1.18, 0.22), mat_crimson)
    add_box(lod0, "Norbert_Podium_Crimson_EndL", (-21.2, 6.95, 14.76), (6.0, 1.18, 0.24), mat_crimson)
    add_box(lod0, "Norbert_Podium_Crimson_EndR", (21.2, 6.95, 14.76), (6.0, 1.18, 0.24), mat_crimson)
    add_box(lod0, "Norbert_Podium_Slate_Roof", (0, 8.35, -0.3), (49.2, 0.26, 9.2), mat_slate_roof, (0.16, 0, 0))

    # 4. Grand Crimson Entrance Portal + Louvers + Right Veranda Canopy
    add_box(lod0, "Norbert_Portal_Pier_L", (-4.25, 4.15, 4.35), (1.32, 7.6, 2.85), mat_crimson)
    add_box(lod0, "Norbert_Portal_Pier_R", (4.25, 4.15, 4.35), (1.32, 7.6, 2.85), mat_crimson)
    add_box(lod0, "Norbert_Portal_Lintel", (0, 7.28, 4.35), (9.82, 1.38, 2.9), mat_crimson)
    add_box(lod0, "Norbert_Portal_Glass", (0, 3.7, 3.15), (7.25, 6.7, 0.24), mat_glass)
    for idx in range(10):
        ly = 5.38 + idx * 0.13
        add_box(lod0, f"Norbert_Portal_Louver_{idx}", (0, ly, 5.25), (7.2, 0.06, 0.42), mat_pilaster)
    add_box(lod0, "Norbert_Right_Canopy", (11.4, 3.68, 4.95), (12.8, 0.26, 4.4), mat_cream, (0.07, 0, 0))

    # 5. Rear Center Crimson Portal, Upper Glass Bay & Gate 6 Perimeter Fence (EV-002e)
    add_box(lod0, "Norbert_Rear_Portal_Pier_L", (-4.05, 3.7, -16.55), (1.35, 7.4, 2.4), mat_crimson)
    add_box(lod0, "Norbert_Rear_Portal_Pier_R", (4.05, 3.7, -16.55), (1.35, 7.4, 2.4), mat_crimson)
    add_box(lod0, "Norbert_Rear_Portal_Lintel", (0, 6.82, -16.55), (9.45, 1.35, 2.45), mat_crimson)
    add_box(lod0, "Norbert_Rear_Upper_Pier_L", (-3.9, 12.6, -15.84), (0.95, 11.2, 0.82), mat_crimson)
    add_box(lod0, "Norbert_Rear_Upper_Pier_R", (3.9, 12.6, -15.84), (0.95, 11.2, 0.82), mat_crimson)
    add_box(lod0, "Norbert_Rear_Upper_Glass", (0, 12.6, -15.54), (6.95, 10.9, 0.22), mat_glass)
    add_box(lod0, "Norbert_Rear_Top_Canopy", (0, 18.35, -16.57), (10.2, 0.42, 2.4), mat_white)
    add_box(lod0, "Norbert_Gate6_Post_L", (-3.85, 1.85, -19.8), (0.24, 3.7, 0.24), mat_dark_metal)
    add_box(lod0, "Norbert_Gate6_Post_R", (3.85, 1.85, -19.8), (0.24, 3.7, 0.24), mat_dark_metal)
    add_box(lod0, "Norbert_Gate6_Header", (0, 3.62, -19.8), (8.0, 0.22, 0.24), mat_dark_metal)

    # Simplified Collision / Raycast Proxy Envelope
    add_box(proxy, "PROXY_Norbert_Envelope", (0, 10.75, 0.0), (64.0, 21.5, 31.0), mat_pilaster)


def main():
    args = parse_args()
    clear_scene()
    build_norbert()

    if args.save_blend:
        os.makedirs(os.path.dirname(os.path.abspath(args.save_blend)), exist_ok=True)
        bpy.ops.wm.save_as_mainfile(filepath=os.path.abspath(args.save_blend))
        print(f"Saved editable Blender file: {args.save_blend}")

    if args.export_glb:
        os.makedirs(os.path.dirname(os.path.abspath(args.export_glb)), exist_ok=True)
        bpy.ops.object.select_all(action="DESELECT")
        for obj in bpy.data.collections["LOD0"].all_objects:
            obj.select_set(True)
        bpy.ops.export_scene.gltf(
            filepath=os.path.abspath(args.export_glb),
            export_format="GLB",
            use_selection=True,
            export_yup=True,
            export_apply=True,
        )
        print(f"Exported versioned GLB: {args.export_glb}")


if __name__ == "__main__":
    main()
