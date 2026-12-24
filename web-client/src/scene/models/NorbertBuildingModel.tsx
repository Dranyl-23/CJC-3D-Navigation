import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { createNorbertTextures } from './architecturalTextures';

interface NorbertBuildingModelProps {
  isSelected: boolean;
  isHovered: boolean;
}

interface BoxInstanceSpec {
  pos: [number, number, number];
  size: [number, number, number];
  rot?: [number, number, number];
}

const SHARED_UNIT_BOX = new THREE.BoxGeometry(1, 1, 1);

/**
 * Renders hundreds of repeated architectural box components (pilasters, pickets,
 * louvers, rear sunscreen fins, windows, fence posts) in a single WebGL draw call.
 */
function InstancedBoxBatch({
  items,
  material,
  castShadow = false,
  receiveShadow = false,
}: {
  items: BoxInstanceSpec[];
  material: THREE.Material;
  castShadow?: boolean;
  receiveShadow?: boolean;
}) {
  const meshRef = useRef<THREE.InstancedMesh>(null);

  useEffect(() => {
    const mesh = meshRef.current;
    if (!mesh) return;
    const dummy = new THREE.Object3D();
    items.forEach((item, idx) => {
      dummy.position.set(item.pos[0], item.pos[1], item.pos[2]);
      if (item.rot) {
        dummy.rotation.set(item.rot[0], item.rot[1], item.rot[2]);
      } else {
        dummy.rotation.set(0, 0, 0);
      }
      dummy.scale.set(item.size[0], item.size[1], item.size[2]);
      dummy.updateMatrix();
      mesh.setMatrixAt(idx, dummy.matrix);
    });
    mesh.instanceMatrix.needsUpdate = true;
    mesh.computeBoundingSphere();
  }, [items]);

  if (items.length === 0) return null;

  return (
    <instancedMesh
      ref={meshRef}
      args={[SHARED_UNIT_BOX, undefined, items.length]}
      material={material}
      frustumCulled={false}
      castShadow={castShadow}
      receiveShadow={receiveShadow}
    />
  );
}

/**
 * GPU-instanced black-and-yellow safety bollards lining the front campus sidewalk curb.
 */
function InstancedSidewalkBollards({
  stripeMap,
}: {
  stripeMap: THREE.CanvasTexture | null;
}) {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const positions = useMemo(() => {
    const pts: Array<[number, number]> = [];
    for (let x = -31; x <= 31; x += 2.6) {
      if (Math.abs(x) < 3.6) continue;
      pts.push([x, 19.6]);
    }
    return pts;
  }, []);

  const geometry = useMemo(() => new THREE.CylinderGeometry(0.11, 0.12, 0.85, 8), []);
  const material = useMemo(
    () =>
      new THREE.MeshStandardMaterial({
        color: stripeMap ? '#ffffff' : '#eab308',
        map: stripeMap ?? undefined,
        roughness: 0.45,
        metalness: 0.25,
      }),
    [stripeMap],
  );

  useEffect(() => {
    if (!meshRef.current) return;
    const dummy = new THREE.Object3D();
    positions.forEach(([x, z], idx) => {
      dummy.position.set(x, 0.45, z);
      dummy.rotation.set(0, 0, 0);
      dummy.scale.set(1, 1, 1);
      dummy.updateMatrix();
      meshRef.current?.setMatrixAt(idx, dummy.matrix);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
  }, [positions]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  return (
    <instancedMesh
      ref={meshRef}
      args={[geometry, undefined, positions.length]}
      material={material}
      frustumCulled={false}
      castShadow
      receiveShadow
    />
  );
}

/**
 * High-detail 5-storey architectural reconstruction of the Cor Jesu College
 * Norbert Building (`bldg-norbert`), faithfully modeled from all 5 archived photos:
 * - Front courtyard, 2-storey U-podium, slate podium roof, 3 upper open-corridor storeys,
 *   central crimson-framed glass core tower & penthouse, grand crimson entrance portal (EV-002a..d)
 * - Flush 5-storey rear elevation with horizontal concrete sunshades, full-height dark-gray
 *   steel louver sunscreen cages, central rear crimson portal, black steel perimeter fence,
 *   and centered Gate 6 entrance (EV-002e).
 *
 * Uses GPU-instanced box batching to keep WebGL draw calls low (~45–65) on desktop & mobile.
 */
export function NorbertBuildingModel({
  isSelected,
  isHovered,
}: NorbertBuildingModelProps) {
  const textures = useMemo(() => createNorbertTextures(), []);

  useEffect(() => {
    return () => {
      textures.dispose();
    };
  }, [textures]);

  const mats = useMemo(() => {
    const whiteWall = new THREE.MeshStandardMaterial({
      color: '#f2f3ef',
      roughness: 0.78,
      metalness: 0.02,
      emissive: '#000000',
      emissiveIntensity: 0,
    });
    const warmWhite = new THREE.MeshStandardMaterial({
      color: '#e8e9e4',
      roughness: 0.82,
      metalness: 0.02,
    });
    const slatePilaster = new THREE.MeshStandardMaterial({
      color: '#73859a',
      roughness: 0.68,
      metalness: 0.08,
    });
    const darkSlateTrim = new THREE.MeshStandardMaterial({
      color: '#3f4e5e',
      roughness: 0.56,
      metalness: 0.28,
    });
    const blackSteel = new THREE.MeshStandardMaterial({
      color: '#1b2028',
      roughness: 0.45,
      metalness: 0.65,
    });
    const crimsonAcp = new THREE.MeshStandardMaterial({
      color: textures.crimsonAcp ? '#ffffff' : '#c01f34',
      map: textures.crimsonAcp ?? undefined,
      roughness: 0.42,
      metalness: 0.18,
    });
    const crimsonFascia = new THREE.MeshStandardMaterial({
      color: '#c22035',
      roughness: 0.48,
      metalness: 0.12,
    });
    const crimsonRoof = new THREE.MeshStandardMaterial({
      color: textures.crimsonRoof ? '#ffffff' : '#c42437',
      map: textures.crimsonRoof ?? undefined,
      roughness: 0.52,
      metalness: 0.22,
    });
    const slateRoof = new THREE.MeshStandardMaterial({
      color: textures.slateRoof ? '#ffffff' : '#4c5f70',
      map: textures.slateRoof ?? undefined,
      roughness: 0.54,
      metalness: 0.28,
    });
    const soffitCream = new THREE.MeshStandardMaterial({
      color: '#e2dccd',
      roughness: 0.82,
    });
    const curtainGlass = new THREE.MeshStandardMaterial({
      color: textures.curtainGlass ? '#ffffff' : '#182839',
      map: textures.curtainGlass ?? undefined,
      roughness: 0.18,
      metalness: 0.55,
    });
    const darkWindow = new THREE.MeshStandardMaterial({
      color: '#1d2b3a',
      roughness: 0.22,
      metalness: 0.48,
    });
    const corridorShadow = new THREE.MeshStandardMaterial({
      color: '#cfd5dd',
      roughness: 0.88,
    });
    const metalRailing = new THREE.MeshStandardMaterial({
      color: '#384554',
      roughness: 0.42,
      metalness: 0.62,
    });
    const stainless = new THREE.MeshStandardMaterial({
      color: '#cbd5e1',
      roughness: 0.28,
      metalness: 0.82,
    });
    const acBox = new THREE.MeshStandardMaterial({
      color: '#e6eaef',
      roughness: 0.55,
      metalness: 0.15,
    });
    const paverMat = new THREE.MeshStandardMaterial({
      color: textures.courtyardPaver ? '#ffffff' : '#d5dae0',
      map: textures.courtyardPaver ?? undefined,
      roughness: 0.88,
      metalness: 0.02,
    });
    const lawnMat = new THREE.MeshStandardMaterial({
      color: textures.lawnTurf ? '#ffffff' : '#587842',
      map: textures.lawnTurf ?? undefined,
      roughness: 0.94,
    });
    const hedgeGolden = new THREE.MeshStandardMaterial({
      color: '#88a83b',
      roughness: 0.86,
    });
    const hedgeDeep = new THREE.MeshStandardMaterial({
      color: '#466a35',
      roughness: 0.88,
    });
    const woodDark = new THREE.MeshStandardMaterial({
      color: '#6e4a32',
      roughness: 0.8,
    });
    const asphalt = new THREE.MeshStandardMaterial({
      color: '#4a5058',
      roughness: 0.92,
    });
    const sconceGlow = new THREE.MeshStandardMaterial({
      color: '#fef3c7',
      emissive: '#fbbf24',
      emissiveIntensity: 0.55,
      roughness: 0.3,
    });
    const gate6SignMat = new THREE.MeshStandardMaterial({
      color: textures.gate6Sign ? '#ffffff' : '#18222e',
      map: textures.gate6Sign ?? undefined,
      roughness: 0.45,
      metalness: 0.2,
    });

    return {
      whiteWall,
      warmWhite,
      slatePilaster,
      darkSlateTrim,
      blackSteel,
      crimsonAcp,
      crimsonFascia,
      crimsonRoof,
      slateRoof,
      soffitCream,
      curtainGlass,
      darkWindow,
      corridorShadow,
      metalRailing,
      stainless,
      acBox,
      paverMat,
      lawnMat,
      hedgeGolden,
      hedgeDeep,
      woodDark,
      asphalt,
      sconceGlow,
      gate6SignMat,
    };
  }, [textures]);

  // Mutate selection emissive in place so materials never recreate (prevents InstancedMesh resets)
  useEffect(() => {
    mats.whiteWall.emissive.set(
      isSelected ? '#9b1c2e' : isHovered ? '#64748b' : '#000000',
    );
    mats.whiteWall.emissiveIntensity = isSelected ? 0.1 : isHovered ? 0.05 : 0;
  }, [isHovered, isSelected, mats]);

  useEffect(() => {
    return () => {
      Object.values(mats).forEach((m) => m.dispose());
    };
  }, [mats]);

  /**
   * Precompute GPU-instanced batches for all repeated architectural details across
   * front, inner return wings, wing end-caps, and the 5-storey rear elevation + Gate 6.
   */
  const batches = useMemo(() => {
    const whiteBoxes: BoxInstanceSpec[] = [];
    const pilasterBoxes: BoxInstanceSpec[] = [];
    const windowBoxes: BoxInstanceSpec[] = [];
    const railingBoxes: BoxInstanceSpec[] = [];
    const blackFenceBoxes: BoxInstanceSpec[] = [];
    const acBoxes: BoxInstanceSpec[] = [];
    const crimsonBoxes: BoxInstanceSpec[] = [];
    const slabBoxes: BoxInstanceSpec[] = [];

    const upperSpineBays = [-21.3, -16.3, -11.3, -6.3, 6.3, 11.3, 16.3, 21.3];
    const upperFloorYs = [8.4, 11.7, 15.0];
    const returnBayZs = [-1.4, 3.6, 8.6];

    // --- A. FRONT UPPER STOREYS (FLOORS 3-5) ---
    for (const y of [8.4, 11.7, 15.0, 18.3]) {
      slabBoxes.push({ pos: [0, y, -5.3], size: [50.0, 0.34, 2.8] });
      // Return wing slabs tightened flush to inner pilasters (eliminates corner overhang gap)
      slabBoxes.push({ pos: [-23.45, y, 3.6], size: [2.1, 0.34, 15.0] });
      slabBoxes.push({ pos: [23.45, y, 3.6], size: [2.1, 0.34, 15.0] });
    }

    // Main spine bays (4 left + 4 right across Floors 3-5)
    for (const fy of upperFloorYs) {
      for (const bx of upperSpineBays) {
        windowBoxes.push({ pos: [bx, fy + 1.85, -6.55], size: [3.9, 1.35, 0.16] });
        whiteBoxes.push({ pos: [bx - 1.65, fy + 0.62, -3.95], size: [1.15, 1.02, 0.24] });
        whiteBoxes.push({ pos: [bx + 1.65, fy + 0.62, -3.95], size: [1.15, 1.02, 0.24] });
        whiteBoxes.push({ pos: [bx, fy + 0.24, -3.95], size: [2.2, 0.26, 0.24] });
        railingBoxes.push({ pos: [bx, fy + 1.08, -3.95], size: [2.25, 0.08, 0.08] });
        for (const px of [-0.85, -0.42, 0, 0.42, 0.85]) {
          railingBoxes.push({ pos: [bx + px, fy + 0.68, -3.95], size: [0.05, 0.74, 0.05] });
        }
      }
    }

    // Main spine blue-gray pilasters (Floors 3-5)
    for (const px of [-23.8, -18.8, -13.8, -8.8, -3.95, 3.95, 8.8, 13.8, 18.8, 23.8]) {
      pilasterBoxes.push({ pos: [px, 13.45, -3.92], size: [0.72, 10.2, 0.48] });
    }

    // Left & Right Return Wings (3 inner bays + Floor 5 enclosed + flush front corner stacked balconies)
    for (const side of [-1, 1] as const) {
      const faceX = side * 22.45;
      const backWallX = side * 24.45;

      for (const pz of [-3.9, 1.1, 6.1, 11.1]) {
        pilasterBoxes.push({ pos: [faceX, 13.45, pz], size: [0.48, 10.2, 0.72] });
      }

      for (const fy of [8.4, 11.7]) {
        for (const bz of returnBayZs) {
          windowBoxes.push({ pos: [backWallX, fy + 1.85, bz], size: [0.18, 1.35, 3.8] });
          whiteBoxes.push({ pos: [faceX, fy + 0.62, bz - 1.6], size: [0.24, 1.02, 1.1] });
          whiteBoxes.push({ pos: [faceX, fy + 0.62, bz + 1.6], size: [0.24, 1.02, 1.1] });
          whiteBoxes.push({ pos: [faceX, fy + 0.24, bz], size: [0.24, 0.26, 2.2] });
          railingBoxes.push({ pos: [faceX, fy + 1.08, bz], size: [0.08, 0.08, 2.2] });
          for (const pz of [-0.75, -0.25, 0.25, 0.75]) {
            railingBoxes.push({ pos: [faceX, fy + 0.68, bz + pz], size: [0.05, 0.74, 0.05] });
          }
        }
      }

      // Floor 5 enclosed facade along return wings + dark recessed horizontal windows
      whiteBoxes.push({ pos: [faceX + side * 0.14, 16.65, 3.6], size: [0.36, 3.3, 15.0] });
      for (const wz of [3.6, 8.6]) {
        windowBoxes.push({ pos: [faceX - side * 0.05, 17.0, wz], size: [0.16, 1.35, 3.4] });
      }

      // Front Stacked Corner Balconies + Exposed Zigzag Exterior Stair Flights (EV-004!)
      const cx = side * 28.05;
      for (const by of [0.6, 4.1, 7.6, 11.2, 14.8]) {
        whiteBoxes.push({ pos: [cx, by + 0.55, 15.2], size: [7.6, 1.05, 0.28] });
        whiteBoxes.push({ pos: [cx + side * 3.7, by + 0.55, 13.85], size: [0.28, 1.05, 2.8] });
        whiteBoxes.push({ pos: [cx - side * 3.65, by + 0.55, 13.85], size: [0.28, 1.05, 2.8] });
        slabBoxes.push({ pos: [cx, by, 13.85], size: [7.6, 0.28, 2.8] });
        // Diagonal exposed dark stairwell flight visible behind front corner balustrades
        railingBoxes.push({
          pos: [cx, by + 1.95, 14.65],
          size: [5.4, 0.35, 1.1],
          rot: [0, 0, side * 0.46],
        });
      }
      pilasterBoxes.push({ pos: [cx + side * 3.65, 9.15, 15.1], size: [0.55, 18.3, 0.55] });
      pilasterBoxes.push({ pos: [cx - side * 3.55, 9.15, 15.1], size: [0.55, 18.3, 0.55] });

      // Outer West & East Side Wing Elevations — classroom windows & blue-gray pilasters (EV-004 Image 2!)
      const outerX = side * 31.95;
      for (const sz of [-11.5, -5.5, 0.5, 6.5, 11.5]) {
        pilasterBoxes.push({ pos: [outerX, 9.15, sz], size: [0.36, 18.3, 0.65] });
      }
      for (const fy of [1.8, 5.2, 8.8, 12.1, 15.5]) {
        for (const wz of [-8.5, -2.5, 3.5, 9.0]) {
          windowBoxes.push({ pos: [outerX + side * 0.04, fy, wz], size: [0.14, 1.5, 4.4] });
          whiteBoxes.push({ pos: [outerX + side * 0.14, fy - 0.9, wz], size: [0.42, 0.18, 4.8] });
        }
      }
    }

    // Continuous 4-bar horizontal slatted roof-edge parapet screen (front + returns + ends)
    for (const ry of [18.55, 18.82, 19.09, 19.36]) {
      railingBoxes.push({ pos: [-13.8, ry, -3.9], size: [20.2, 0.08, 0.08] });
      railingBoxes.push({ pos: [13.8, ry, -3.9], size: [20.2, 0.08, 0.08] });
      railingBoxes.push({ pos: [-22.45, ry, 3.6], size: [0.08, 0.08, 15.2] });
      railingBoxes.push({ pos: [22.45, ry, 3.6], size: [0.08, 0.08, 15.2] });
      railingBoxes.push({ pos: [-28.05, ry, 15.2], size: [7.6, 0.08, 0.08] });
      railingBoxes.push({ pos: [28.05, ry, 15.2], size: [7.6, 0.08, 0.08] });
    }

    // --- B. FRONT 2-STOREY PODIUM PILASTERS, WINDOWS, FASCIA & LOUVERS ---
    for (const px of [-18.4, -13.6, -8.8, 8.8, 13.6, 18.4]) {
      pilasterBoxes.push({ pos: [px, 3.75, 2.92], size: [0.76, 7.5, 0.42] });
    }
    whiteBoxes.push({ pos: [-11.5, 3.85, 3.05], size: [14.2, 0.22, 0.58] });
    whiteBoxes.push({ pos: [11.5, 3.85, 3.05], size: [14.2, 0.22, 0.58] });

    for (const wx of [-16.0, -11.2, -6.7, 6.7, 11.2, 16.0]) {
      windowBoxes.push({ pos: [wx, 5.22, 2.86], size: [3.7, 1.48, 0.16] });
      windowBoxes.push({ pos: [wx, 2.05, 2.86], size: [3.5, 1.6, 0.16] });
    }

    for (const side of [-1, 1] as const) {
      whiteBoxes.push({ pos: [side * 18.1, 3.85, 8.75], size: [0.55, 0.22, 11.8] });
      pilasterBoxes.push({ pos: [side * 18.2, 3.75, 8.7], size: [0.42, 7.5, 0.72] });
      for (const wz of [5.8, 11.6]) {
        windowBoxes.push({ pos: [side * 18.25, 5.2, wz], size: [0.16, 1.5, 4.1] });
        windowBoxes.push({ pos: [side * 18.25, 2.0, wz], size: [0.16, 1.55, 3.6] });
      }
      // Podium end-wall framing pilasters + base plinth
      const ex = side * 21.2;
      pilasterBoxes.push({ pos: [ex, 0.45, 14.82], size: [5.9, 0.9, 0.25] });
      pilasterBoxes.push({ pos: [ex - 2.85, 3.75, 14.72], size: [0.55, 7.5, 0.42] });
      pilasterBoxes.push({ pos: [ex + 2.85, 3.75, 14.72], size: [0.55, 7.5, 0.42] });
    }

    // Front & rear portal horizontal gray louver blades (10 blades each)
    for (let i = 0; i < 10; i++) {
      const ly = 5.38 + i * 0.13;
      pilasterBoxes.push({ pos: [0, ly, 5.25], size: [7.2, 0.06, 0.42] });
      // Matching rear Gate 6 crimson portal louvers (EV-002e)
      pilasterBoxes.push({ pos: [0, 4.95 + i * 0.13, -17.35], size: [6.8, 0.06, 0.42] });
    }

    // Front podium AC condenser units
    for (const ax of [-16.3, -11.3, -6.6, 6.8, 11.6, 16.2]) {
      acBoxes.push({ pos: [ax, 4.35, 3.02], size: [0.85, 0.56, 0.36] });
    }
    for (const side of [-1, 1] as const) {
      for (const az of [6.2, 11.2]) {
        acBoxes.push({ pos: [side * 18.18, 4.35, az], size: [0.36, 0.56, 0.85] });
      }
    }

    // --- C. COMPLETE 5-STOREY REAR ELEVATION + GATE 6 (EV-002e, z = -15.48 facing -Z) ---
    const rearZ = -15.48;
    const rearFloorYs = [0.6, 4.1, 7.6, 11.1, 14.6]; // All 5 full flush rear storeys

    // Vertical flush off-white wall pilasters dividing rear facade into crisp structural bays
    for (const rpx of [-31.7, -23.6, -15.2, -7.2, 7.2, 15.2, 23.6, 31.7]) {
      whiteBoxes.push({ pos: [rpx, 9.2, rearZ - 0.14], size: [0.85, 18.4, 0.36] });
    }

    // Rear central crimson vertical framing piers rising above the rear portal (Floors 3-5)
    crimsonBoxes.push({ pos: [-3.9, 12.6, rearZ - 0.42], size: [0.95, 11.2, 0.82] });
    crimsonBoxes.push({ pos: [3.9, 12.6, rearZ - 0.42], size: [0.95, 11.2, 0.82] });

    // Rear central upper glass curtain-wall sunshade ledges (Floors 3-5) + overhanging white top canopy
    for (const cy of [10.6, 14.1, 17.6]) {
      whiteBoxes.push({ pos: [0, cy, rearZ - 0.55], size: [7.1, 0.24, 1.05] });
    }
    whiteBoxes.push({ pos: [0, 18.35, rearZ - 1.15], size: [10.2, 0.42, 2.4] });

    // Symmetrical Rear Bays across ALL 5 Storeys (Left & Right of Center Crimson Core)
    for (const fy of rearFloorYs) {
      // 1. Inner classroom window bays (x = ±11.2) — dark horizontal awning windows + white sunshade + AC unit
      for (const side of [-1, 1] as const) {
        const bx = side * 11.2;
        windowBoxes.push({ pos: [bx, fy + 1.75, rearZ - 0.04], size: [6.4, 1.55, 0.14] });
        whiteBoxes.push({ pos: [bx, fy + 0.72, rearZ - 0.36], size: [7.1, 0.22, 0.72] });
        // Window-type AC box tucked at inner/outer bay edge (matches EV-002e)
        acBoxes.push({ pos: [bx + side * 3.05, fy + 1.15, rearZ - 0.25], size: [0.72, 0.48, 0.44] });
      }

      // 2. Signature Exterior Dark-Gray Steel Louver Sunscreen Bays (x = ±19.4, all 5 storeys — EV-002e!)
      for (const side of [-1, 1] as const) {
        const bx = side * 19.4;
        // Full-width recessed glazed bay behind steel sunscreen
        windowBoxes.push({ pos: [bx, fy + 1.65, rearZ - 0.04], size: [7.2, 2.2, 0.14] });
        // Projecting white horizontal concrete sunshade ledge
        whiteBoxes.push({ pos: [bx, fy + 0.38, rearZ - 0.45], size: [7.6, 0.24, 0.9] });
        // Twin projecting vertical dark-steel mounting fins framing the 3-section sunscreen
        for (const finOff of [-3.4, -1.45, 1.45, 3.4]) {
          railingBoxes.push({ pos: [bx + finOff, fy + 1.65, rearZ - 0.48], size: [0.16, 2.55, 0.56] });
        }
        // Horizontal steel sunscreen louver slats across left, right, and upper-center sections
        for (let s = 0; s < 6; s++) {
          const sy = fy + 0.72 + s * 0.36;
          // Left & right full-height louver panels
          railingBoxes.push({ pos: [bx - 2.42, sy, rearZ - 0.58], size: [1.85, 0.1, 0.22] });
          railingBoxes.push({ pos: [bx + 2.42, sy, rearZ - 0.58], size: [1.85, 0.1, 0.22] });
          // Upper-half louvers over center glazing (lower half remains clear window per EV-002e!)
          if (s >= 3) {
            railingBoxes.push({ pos: [bx, sy, rearZ - 0.58], size: [2.75, 0.1, 0.22] });
          }
        }
      }

      // 3. Outer Rear Wing Bays (x = ±27.6) — dark horizontal classroom windows + white sunshade
      for (const side of [-1, 1] as const) {
        const bx = side * 27.6;
        windowBoxes.push({ pos: [bx, fy + 1.75, rearZ - 0.04], size: [6.4, 1.55, 0.14] });
        whiteBoxes.push({ pos: [bx, fy + 0.72, rearZ - 0.36], size: [7.1, 0.22, 0.72] });
      }
    }

    // --- D. REAR BLACK VERTICAL STEEL PERIMETER FENCE & CENTERED GATE 6 (z = -19.8) ---
    const fenceZ = -19.8;
    // Left & right continuous horizontal fence rails (leaving x = -3.8..+3.8 open for Gate 6!)
    for (const side of [-1, 1] as const) {
      const midX = side * 18.4;
      const span = 29.2;
      blackFenceBoxes.push({ pos: [midX, 0.65, fenceZ], size: [span, 0.08, 0.08] });
      blackFenceBoxes.push({ pos: [midX, 1.85, fenceZ], size: [span, 0.08, 0.08] });
      blackFenceBoxes.push({ pos: [midX, 2.38, fenceZ], size: [span, 0.08, 0.08] });
      // Low concrete curb under perimeter fence
      whiteBoxes.push({ pos: [midX, 0.22, fenceZ], size: [span, 0.44, 0.28] });
    }
    // Instanced vertical black spear-top fence pickets (every 0.65m along full rear width)
    for (let x = -32.8; x <= 32.8; x += 0.65) {
      if (Math.abs(x) < 3.75) continue; // Gate 6 central opening
      blackFenceBoxes.push({ pos: [x, 1.48, fenceZ], size: [0.06, 2.35, 0.06] });
    }
    // Structural steel fence posts every 4.8m + heavy Gate 6 jamb posts at x = ±3.85
    for (const postX of [-32.8, -28.0, -23.2, -18.4, -13.6, -8.8, -3.85, 3.85, 8.8, 13.6, 18.4, 23.2, 28.0, 32.8]) {
      const isGatePost = Math.abs(Math.abs(postX) - 3.85) < 0.05;
      blackFenceBoxes.push({
        pos: [postX, isGatePost ? 1.85 : 1.38, fenceZ],
        size: isGatePost ? [0.24, 3.7, 0.24] : [0.14, 2.6, 0.14],
      });
    }
    // Gate 6 overhead black steel portal beam + partially open double-leaf steel gate wings
    blackFenceBoxes.push({ pos: [0, 3.62, fenceZ], size: [8.0, 0.22, 0.24] });
    // Left & right Gate 6 swing leaves (swung slightly inward toward building as welcoming open gate)
    for (const side of [-1, 1] as const) {
      for (let p = 0; p < 5; p++) {
        const offset = 0.45 + p * 0.42;
        blackFenceBoxes.push({
          pos: [side * (3.65 - offset * 0.35), 1.38, fenceZ + offset * 0.92],
          size: [0.05, 2.35, 0.05],
        });
      }
      blackFenceBoxes.push({
        pos: [side * 3.15, 2.28, fenceZ + 1.1],
        size: [0.08, 0.08, 2.35],
        rot: [0, -side * 0.36, 0],
      });
      blackFenceBoxes.push({
        pos: [side * 3.15, 0.65, fenceZ + 1.1],
        size: [0.08, 0.08, 2.35],
        rot: [0, -side * 0.36, 0],
      });
    }

    return {
      whiteBoxes,
      pilasterBoxes,
      windowBoxes,
      railingBoxes,
      blackFenceBoxes,
      acBoxes,
      crimsonBoxes,
      slabBoxes,
    };
  }, []);

  return (
    <group name="norbert-building-assembly">
      {/* =================================================================== */}
      {/* 1. PRIMARY ARCHITECTURAL MASSES (5-STOREY U-PLAN + REAR FACADE)     */}
      {/* =================================================================== */}
      <group name="norbert-primary-masses">
        {/* Main Back Spine Core Mass (Floors 1-5 flush to rear z = -15.4) */}
        <mesh position={[0, 9.15, -11.0]} material={mats.whiteWall} castShadow receiveShadow>
          <boxGeometry args={[63.6, 18.3, 8.8]} />
        </mesh>

        {/* Left & Right U-Wing Outer Cores (Floors 1-5 continuous, sealed flush to z = +14.8) */}
        <mesh position={[-28.2, 9.15, -0.3]} material={mats.whiteWall} castShadow receiveShadow>
          <boxGeometry args={[7.4, 18.3, 30.2]} />
        </mesh>
        <mesh position={[28.2, 9.15, -0.3]} material={mats.whiteWall} castShadow receiveShadow>
          <boxGeometry args={[7.4, 18.3, 30.2]} />
        </mesh>

        {/* Recessed dark hallway cores inside front wing corner balconies */}
        <mesh position={[-28.05, 9.15, 13.5]} material={mats.darkSlateTrim}>
          <boxGeometry args={[6.4, 18.0, 2.4]} />
        </mesh>
        <mesh position={[28.05, 9.15, 13.5]} material={mats.darkSlateTrim}>
          <boxGeometry args={[6.4, 18.0, 2.4]} />
        </mesh>

        {/* Bright Crimson-Red Pitched Metal Roofs spanning Main Spine & Both U-Wings */}
        <mesh
          position={[0, 19.45, -7.2]}
          rotation={[0.24, 0, 0]}
          material={mats.crimsonRoof}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[63.4, 0.28, 7.6]} />
        </mesh>
        <mesh
          position={[0, 19.45, -13.4]}
          rotation={[-0.24, 0, 0]}
          material={mats.crimsonRoof}
          castShadow
        >
          <boxGeometry args={[63.4, 0.28, 6.8]} />
        </mesh>
        {[-27.9, 27.9].map((wx) => (
          <group key={`wing-roof-${wx}`} position={[wx, 19.35, 3.2]}>
            <mesh position={[-1.9, 0, 0]} rotation={[0, 0, 0.22]} material={mats.crimsonRoof} castShadow>
              <boxGeometry args={[4.4, 0.26, 23.4]} />
            </mesh>
            <mesh position={[1.9, 0, 0]} rotation={[0, 0, -0.22]} material={mats.crimsonRoof} castShadow>
              <boxGeometry args={[4.4, 0.26, 23.4]} />
            </mesh>
          </group>
        ))}
      </group>

      {/* =================================================================== */}
      {/* 2. CENTRAL CRIMSON-FRAMED GLASS CORE TOWER & PENTHOUSE (FRONT/REAR) */}
      {/* =================================================================== */}
      <group name="norbert-central-core-tower">
        {/* Front core tower */}
        <mesh position={[0, 13.7, -5.2]} material={mats.darkSlateTrim} castShadow>
          <boxGeometry args={[7.8, 12.2, 4.2]} />
        </mesh>
        <mesh position={[-3.68, 13.7, -3.1]} material={mats.crimsonAcp} castShadow>
          <boxGeometry args={[0.92, 12.4, 0.95]} />
        </mesh>
        <mesh position={[3.68, 13.7, -3.1]} material={mats.crimsonAcp} castShadow>
          <boxGeometry args={[0.92, 12.4, 0.95]} />
        </mesh>
        <mesh position={[0, 19.65, -3.1]} material={mats.crimsonAcp} castShadow>
          <boxGeometry args={[8.28, 0.62, 0.98]} />
        </mesh>
        <mesh position={[0, 13.7, -3.18]} material={mats.curtainGlass}>
          <boxGeometry args={[6.48, 11.4, 0.22]} />
        </mesh>
        {[9.4, 12.7, 16.0, 18.8].map((sy) => (
          <mesh key={`tower-spandrel-${sy}`} position={[0, sy, -3.02]} material={mats.whiteWall}>
            <boxGeometry args={[6.52, 0.56, 0.14]} />
          </mesh>
        ))}
        {/* Mechanical Penthouse Clerestory + Crimson Cap Roof */}
        <mesh position={[0, 20.45, -4.4]} material={mats.whiteWall} castShadow>
          <boxGeometry args={[8.4, 1.5, 4.8]} />
        </mesh>
        <mesh position={[0, 20.45, -2.02]} material={mats.darkWindow}>
          <boxGeometry args={[6.6, 0.95, 0.15]} />
        </mesh>
        <mesh position={[0, 21.45, -4.4]} material={mats.crimsonRoof} castShadow>
          <boxGeometry args={[9.2, 0.55, 5.8]} />
        </mesh>

        {/* Rear Center Upper Curtain Wall Glass Bay (Floors 3-5 above Gate 6 Portal — EV-002e) */}
        <mesh position={[0, 12.6, -15.54]} material={mats.curtainGlass}>
          <boxGeometry args={[6.95, 10.9, 0.22]} />
        </mesh>
      </group>

      {/* =================================================================== */}
      {/* 3. TWO-STOREY PROJECTING FRONT U-PODIUM + SLATE SLOPED ROOF         */}
      {/* =================================================================== */}
      <group name="norbert-two-storey-podium">
        <mesh position={[0, 3.7, -0.6]} material={mats.whiteWall} castShadow receiveShadow>
          <boxGeometry args={[47.2, 7.4, 6.8]} />
        </mesh>
        <mesh position={[-21.2, 3.7, 8.7]} material={mats.whiteWall} castShadow receiveShadow>
          <boxGeometry args={[5.8, 7.4, 12.0]} />
        </mesh>
        <mesh position={[21.2, 3.7, 8.7]} material={mats.whiteWall} castShadow receiveShadow>
          <boxGeometry args={[5.8, 7.4, 12.0]} />
        </mesh>

        {/* Continuous Crimson-Red Top Fascia around Entire Front U-Podium & End Walls */}
        <mesh position={[0, 6.95, 2.86]} material={mats.crimsonFascia} castShadow>
          <boxGeometry args={[47.4, 1.18, 0.22]} />
        </mesh>
        <mesh position={[-18.24, 6.95, 8.75]} material={mats.crimsonFascia} castShadow>
          <boxGeometry args={[0.22, 1.18, 12.1]} />
        </mesh>
        <mesh position={[18.24, 6.95, 8.75]} material={mats.crimsonFascia} castShadow>
          <boxGeometry args={[0.22, 1.18, 12.1]} />
        </mesh>
        <mesh position={[-21.2, 6.95, 14.76]} material={mats.crimsonFascia} castShadow>
          <boxGeometry args={[6.0, 1.18, 0.24]} />
        </mesh>
        <mesh position={[21.2, 6.95, 14.76]} material={mats.crimsonFascia} castShadow>
          <boxGeometry args={[6.0, 1.18, 0.24]} />
        </mesh>

        {/* Continuous Dark Slate-Gray Sloped Podium Roof + Warm Cream Soffits */}
        <group position={[0, 8.35, -0.3]} rotation={[0.16, 0, 0]}>
          <mesh material={mats.slateRoof} castShadow receiveShadow>
            <boxGeometry args={[49.2, 0.26, 9.2]} />
          </mesh>
          <mesh position={[0, -0.17, 0.1]} material={mats.soffitCream}>
            <boxGeometry args={[48.8, 0.1, 8.9]} />
          </mesh>
          <mesh position={[0, -0.05, 4.62]} material={mats.soffitCream}>
            <boxGeometry args={[49.2, 0.34, 0.14]} />
          </mesh>
        </group>

        {[-1, 1].map((side) => (
          <group
            key={`pod-wing-roof-${side}`}
            position={[side * 20.6, 8.3, 8.9]}
            rotation={[0, 0, -side * 0.15]}
          >
            <mesh material={mats.slateRoof} castShadow receiveShadow>
              <boxGeometry args={[8.1, 0.26, 13.6]} />
            </mesh>
            <mesh position={[0, -0.17, 0]} material={mats.soffitCream}>
              <boxGeometry args={[7.9, 0.1, 13.4]} />
            </mesh>
          </group>
        ))}
      </group>

      {/* =================================================================== */}
      {/* 4. FRONT CRIMSON ENTRANCE PORTAL, ACCESSIBLE RAMP & RIGHT CANOPY    */}
      {/* =================================================================== */}
      <group name="norbert-front-portal">
        <mesh position={[-4.25, 4.15, 4.35]} material={mats.crimsonAcp} castShadow receiveShadow>
          <boxGeometry args={[1.32, 7.6, 2.85]} />
        </mesh>
        <mesh position={[4.25, 4.15, 4.35]} material={mats.crimsonAcp} castShadow receiveShadow>
          <boxGeometry args={[1.32, 7.6, 2.85]} />
        </mesh>
        <mesh position={[-4.25, 0.45, 4.4]} material={mats.slatePilaster} castShadow>
          <boxGeometry args={[1.44, 0.9, 2.98]} />
        </mesh>
        <mesh position={[4.25, 0.45, 4.4]} material={mats.slatePilaster} castShadow>
          <boxGeometry args={[1.44, 0.9, 2.98]} />
        </mesh>
        <mesh position={[0, 7.28, 4.35]} material={mats.crimsonAcp} castShadow>
          <boxGeometry args={[9.82, 1.38, 2.9]} />
        </mesh>
        <mesh position={[0, 7.98, 4.1]} material={mats.warmWhite}>
          <boxGeometry args={[9.4, 0.16, 3.2]} />
        </mesh>

        {/* Cylindrical Wall-Sconce Lamps on Front Crimson Piers */}
        {[-4.25, 4.25].map((sx) => (
          <group key={`sconce-${sx}`} position={[sx, 2.55, 5.84]}>
            <mesh material={mats.darkSlateTrim}>
              <cylinderGeometry args={[0.11, 0.11, 0.36, 10]} />
            </mesh>
            <mesh position={[0, 0.18, 0]} material={mats.sconceGlow}>
              <cylinderGeometry args={[0.09, 0.09, 0.06, 10]} />
            </mesh>
            <mesh position={[0, -0.18, 0]} material={mats.sconceGlow}>
              <cylinderGeometry args={[0.09, 0.09, 0.06, 10]} />
            </mesh>
          </group>
        ))}

        {/* Double-Height Dark Reflective Glass Atrium Lobby & Entry Doors */}
        <mesh position={[0, 3.7, 3.15]} material={mats.curtainGlass}>
          <boxGeometry args={[7.25, 6.7, 0.24]} />
        </mesh>
        <mesh position={[0, 3.45, 3.3]} material={mats.whiteWall}>
          <boxGeometry args={[7.28, 0.42, 0.14]} />
        </mesh>
        <mesh position={[0, 1.55, 3.32]} material={mats.darkSlateTrim}>
          <boxGeometry args={[2.8, 2.5, 0.14]} />
        </mesh>
        <mesh position={[0, 1.5, 3.37]} material={mats.darkWindow}>
          <boxGeometry args={[2.5, 2.35, 0.08]} />
        </mesh>
        <mesh position={[0, 1.5, 3.42]} material={mats.stainless}>
          <boxGeometry args={[0.06, 2.35, 0.06]} />
        </mesh>

        {/* Entry Steps & Wheelchair-Accessible Left Ramp */}
        <mesh position={[0, 0.34, 4.35]} material={mats.warmWhite} receiveShadow>
          <boxGeometry args={[7.4, 0.68, 2.6]} />
        </mesh>
        <mesh position={[0, 0.17, 5.95]} material={mats.warmWhite} receiveShadow>
          <boxGeometry args={[7.8, 0.34, 0.8]} />
        </mesh>

        <group position={[-6.8, 0, 5.1]}>
          <mesh position={[0, 0.22, 0]} rotation={[0, 0, 0.11]} material={mats.warmWhite} receiveShadow>
            <boxGeometry args={[4.4, 0.32, 1.45]} />
          </mesh>
          <mesh position={[0, 1.18, 0.65]} rotation={[0, 0, 0.11]} material={mats.stainless}>
            <boxGeometry args={[4.2, 0.05, 0.05]} />
          </mesh>
          <mesh position={[0, 0.88, 0.65]} rotation={[0, 0, 0.11]} material={mats.stainless}>
            <boxGeometry args={[4.2, 0.04, 0.04]} />
          </mesh>
        </group>

        {/* Right-Side Ground-Floor Covered Service Veranda Canopy */}
        <group name="norbert-right-canopy">
          <mesh
            position={[11.4, 3.68, 4.95]}
            rotation={[0.07, 0, 0]}
            material={mats.warmWhite}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[12.8, 0.26, 4.4]} />
          </mesh>
          <mesh position={[11.4, 3.55, 7.12]} material={mats.soffitCream}>
            <boxGeometry args={[12.8, 0.24, 0.14]} />
          </mesh>
          {[5.6, 9.5, 13.4, 17.2].map((cx) => (
            <mesh key={`canopy-col-${cx}`} position={[cx, 1.85, 6.75]} material={mats.whiteWall} castShadow>
              <boxGeometry args={[0.24, 3.4, 0.24]} />
            </mesh>
          ))}
          <mesh position={[11.4, 0.24, 4.95]} material={mats.paverMat} receiveShadow>
            <boxGeometry args={[12.6, 0.48, 4.1]} />
          </mesh>
        </group>
      </group>

      {/* =================================================================== */}
      {/* 5. REAR CENTER CRIMSON PORTAL & GATE 6 ENTRANCE SIGNAGE (EV-002e)   */}
      {/* =================================================================== */}
      <group name="norbert-rear-gate6-portal">
        {/* Projecting 2-Storey Crimson ACP Rear Portal Frame (aligned with Gate 6) */}
        <mesh position={[-4.05, 3.7, -16.55]} material={mats.crimsonAcp} castShadow receiveShadow>
          <boxGeometry args={[1.35, 7.4, 2.4]} />
        </mesh>
        <mesh position={[4.05, 3.7, -16.55]} material={mats.crimsonAcp} castShadow receiveShadow>
          <boxGeometry args={[1.35, 7.4, 2.4]} />
        </mesh>
        <mesh position={[0, 6.82, -16.55]} material={mats.crimsonAcp} castShadow>
          <boxGeometry args={[9.45, 1.35, 2.45]} />
        </mesh>
        {/* Recessed Rear Glass Entrance Lobby & Double Doors */}
        <mesh position={[0, 2.45, -15.55]} material={mats.curtainGlass}>
          <boxGeometry args={[6.8, 4.9, 0.24]} />
        </mesh>
        <mesh position={[0, 1.35, -15.72]} material={mats.darkWindow}>
          <boxGeometry args={[2.8, 2.5, 0.1]} />
        </mesh>
        {/* Rear Paved Apron & Gate 6 Sidewalk */}
        <mesh position={[0, 0.04, -18.8]} material={mats.paverMat} receiveShadow>
          <boxGeometry args={[66.0, 0.08, 6.8]} />
        </mesh>
        {/* Rear Access Road outside Gate 6 Fence */}
        <mesh position={[0, 0.015, -24.5]} material={mats.asphalt} receiveShadow>
          <boxGeometry args={[72.0, 0.03, 5.2]} />
        </mesh>
        {/* Overhead "GATE 6" Architectural Sign Plaque on the Steel Gate Portal */}
        <mesh position={[0, 3.62, -19.95]} rotation={[0, Math.PI, 0]} material={mats.gate6SignMat}>
          <planeGeometry args={[4.2, 1.05]} />
        </mesh>
        <mesh position={[0, 3.62, -19.65]} material={mats.gate6SignMat}>
          <planeGeometry args={[4.2, 1.05]} />
        </mesh>
      </group>

      {/* =================================================================== */}
      {/* 6. GPU-INSTANCED ARCHITECTURAL DETAIL BATCHES (LOW DRAW CALLS!)     */}
      {/* =================================================================== */}
      <InstancedBoxBatch items={batches.whiteBoxes} material={mats.whiteWall} castShadow receiveShadow />
      <InstancedBoxBatch items={batches.slabBoxes} material={mats.corridorShadow} castShadow receiveShadow />
      <InstancedBoxBatch items={batches.pilasterBoxes} material={mats.slatePilaster} castShadow />
      <InstancedBoxBatch items={batches.windowBoxes} material={mats.darkWindow} />
      <InstancedBoxBatch items={batches.railingBoxes} material={mats.metalRailing} />
      <InstancedBoxBatch items={batches.blackFenceBoxes} material={mats.blackSteel} castShadow />
      <InstancedBoxBatch items={batches.acBoxes} material={mats.acBox} castShadow />
      <InstancedBoxBatch items={batches.crimsonBoxes} material={mats.crimsonAcp} castShadow />

      {/* =================================================================== */}
      {/* 7. FRONT COURTYARD, GARDENS, GAZEBO & BOLLARD PROMENADE             */}
      {/* =================================================================== */}
      <group name="norbert-courtyard">
        <mesh position={[0, 0.04, 12.2]} material={mats.paverMat} receiveShadow>
          <boxGeometry args={[9.2, 0.08, 13.8]} />
        </mesh>
        <mesh position={[0, 0.04, 17.8]} material={mats.paverMat} receiveShadow>
          <boxGeometry args={[64.5, 0.08, 3.6]} />
        </mesh>
        <mesh position={[0, 0.015, 23.0]} material={mats.asphalt} receiveShadow>
          <boxGeometry args={[72.0, 0.03, 6.8]} />
        </mesh>

        <InstancedSidewalkBollards stripeMap={textures.bollardStripe} />

        {/* Left Courtyard Garden Quad */}
        <group position={[-11.4, 0, 11.4]}>
          <mesh position={[0, 0.1, 0]} material={mats.warmWhite} receiveShadow>
            <boxGeometry args={[12.4, 0.2, 9.2]} />
          </mesh>
          <mesh position={[0, 0.16, 0]} material={mats.lawnMat} receiveShadow>
            <boxGeometry args={[11.8, 0.14, 8.6]} />
          </mesh>
          <mesh position={[1.8, 0.24, -1.2]} material={mats.warmWhite} receiveShadow>
            <cylinderGeometry args={[2.1, 2.2, 0.14, 24]} />
          </mesh>
          <mesh position={[1.8, 0.34, -1.2]} material={mats.hedgeGolden} castShadow>
            <cylinderGeometry args={[1.35, 1.5, 0.45, 20]} />
          </mesh>
          <mesh position={[-3.2, 0.24, 1.8]} material={mats.warmWhite} receiveShadow>
            <cylinderGeometry args={[1.85, 1.95, 0.14, 24]} />
          </mesh>
          <mesh position={[-3.2, 0.34, 1.8]} material={mats.hedgeDeep} castShadow>
            <cylinderGeometry args={[1.1, 1.25, 0.42, 20]} />
          </mesh>
          <mesh position={[0, 0.52, -3.5]} material={mats.hedgeGolden} castShadow>
            <boxGeometry args={[9.6, 0.72, 1.3]} />
          </mesh>
          <mesh position={[-4.8, 0.48, -0.5]} material={mats.hedgeDeep} castShadow>
            <boxGeometry args={[1.4, 0.64, 5.2]} />
          </mesh>
          <mesh position={[2.2, 0.45, 3.1]} material={mats.hedgeGolden} castShadow>
            <boxGeometry args={[6.4, 0.58, 1.1]} />
          </mesh>
        </group>

        {/* Right Courtyard Garden Quad + Timber Hipped-Roof Gazebo */}
        <group position={[11.4, 0, 11.4]}>
          <mesh position={[0, 0.1, 0]} material={mats.warmWhite} receiveShadow>
            <boxGeometry args={[12.4, 0.2, 9.2]} />
          </mesh>
          <mesh position={[0, 0.16, 0]} material={mats.lawnMat} receiveShadow>
            <boxGeometry args={[11.8, 0.14, 8.6]} />
          </mesh>
          <mesh position={[-1.4, 0.45, 3.4]} material={mats.woodDark} castShadow>
            <boxGeometry args={[3.2, 0.14, 0.65]} />
          </mesh>
          <mesh position={[-2.6, 0.25, 3.4]} material={mats.warmWhite}>
            <boxGeometry args={[0.25, 0.36, 0.55]} />
          </mesh>
          <mesh position={[-0.2, 0.25, 3.4]} material={mats.warmWhite}>
            <boxGeometry args={[0.25, 0.36, 0.55]} />
          </mesh>

          <group position={[3.3, 0.2, 2.2]}>
            <mesh position={[0, 0.08, 0]} material={mats.paverMat} receiveShadow>
              <boxGeometry args={[3.8, 0.16, 3.4]} />
            </mesh>
            {[
              [-1.45, -1.25],
              [1.45, -1.25],
              [-1.45, 1.25],
              [1.45, 1.25],
            ].map(([gx, gz]) => (
              <mesh key={`gpost-${gx}-${gz}`} position={[gx, 1.25, gz]} material={mats.woodDark} castShadow>
                <boxGeometry args={[0.16, 2.3, 0.16]} />
              </mesh>
            ))}
            <mesh position={[0, 0.52, -1.22]} material={mats.woodDark} castShadow>
              <boxGeometry args={[2.9, 0.12, 0.42]} />
            </mesh>
            <mesh position={[1.42, 0.52, 0]} material={mats.woodDark} castShadow>
              <boxGeometry args={[0.42, 0.12, 2.4]} />
            </mesh>
            <mesh position={[0, 2.95, 0]} rotation={[0, Math.PI / 4, 0]} material={mats.woodDark} castShadow>
              <coneGeometry args={[3.05, 1.45, 4]} />
            </mesh>
          </group>

          <mesh position={[0, 0.44, -3.6]} material={mats.hedgeDeep} castShadow>
            <boxGeometry args={[9.4, 0.56, 0.95]} />
          </mesh>
        </group>
      </group>

      {/* SELECTION / HOVER ARCHITECTURAL PERIMETER HIGHLIGHT */}
      {(isSelected || isHovered) && (
        <mesh position={[0, 0.09, -1.0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[36.5, 37.4, 64]} />
          <meshBasicMaterial
            color={isSelected ? '#9b1c2e' : '#475569'}
            transparent
            opacity={isSelected ? 0.85 : 0.45}
          />
        </mesh>
      )}
    </group>
  );
}
