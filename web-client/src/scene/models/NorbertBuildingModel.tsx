import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import { createNorbertTextures } from './architecturalTextures';

interface NorbertBuildingModelProps {
  isSelected: boolean;
  isHovered: boolean;
}

/** Shared horizontal bay center positions (4 symmetrical bays left & right of central core tower). */
const UPPER_SPINE_BAYS_LEFT = [-21.3, -16.3, -11.3, -6.3];
const UPPER_SPINE_BAYS_RIGHT = [6.3, 11.3, 16.3, 21.3];
const UPPER_FLOOR_BASES = [8.4, 11.7, 15.0]; // Floors 3, 4, 5
const RETURN_WING_BAY_ZS = [-1.4, 3.6, 8.6]; // 3 bays along each inner U-return wing

/**
 * GPU-instanced black-and-yellow safety bollards lining the front campus sidewalk curb
 * (visible in EV-002b & EV-002c).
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
      // Leave central pedestrian crosswalk opening aligned with entrance steps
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
      args={[geometry, material, positions.length]}
      castShadow
      receiveShadow
    />
  );
}

/**
 * GPU-instanced split-type exterior AC condenser units mounted under 2nd-floor windows
 * across the front and return podium faces (visible in EV-002a–d).
 */
function InstancedAcUnits() {
  const meshRef = useRef<THREE.InstancedMesh>(null);
  const placements = useMemo(
    () => [
      // Left front podium bays
      { pos: [-16.3, 4.35, 3.02] as const, rotY: 0 },
      { pos: [-11.3, 4.35, 3.02] as const, rotY: 0 },
      { pos: [-6.6, 4.35, 3.02] as const, rotY: 0 },
      // Right front podium bays
      { pos: [6.8, 4.35, 3.02] as const, rotY: 0 },
      { pos: [11.6, 4.35, 3.02] as const, rotY: 0 },
      { pos: [16.2, 4.35, 3.02] as const, rotY: 0 },
      // Left inner return podium
      { pos: [-18.18, 4.35, 6.2] as const, rotY: Math.PI / 2 },
      { pos: [-18.18, 4.35, 11.2] as const, rotY: Math.PI / 2 },
      // Right inner return podium
      { pos: [18.18, 4.35, 6.2] as const, rotY: -Math.PI / 2 },
      { pos: [18.18, 4.35, 11.2] as const, rotY: -Math.PI / 2 },
    ],
    [],
  );

  const geometry = useMemo(() => new THREE.BoxGeometry(0.85, 0.56, 0.36), []);
  const material = useMemo(
    () => new THREE.MeshStandardMaterial({ color: '#e6eaef', roughness: 0.55, metalness: 0.15 }),
    [],
  );

  useEffect(() => {
    if (!meshRef.current) return;
    const dummy = new THREE.Object3D();
    placements.forEach((p, idx) => {
      dummy.position.set(p.pos[0], p.pos[1], p.pos[2]);
      dummy.rotation.set(0, p.rotY, 0);
      dummy.updateMatrix();
      meshRef.current?.setMatrixAt(idx, dummy.matrix);
    });
    meshRef.current.instanceMatrix.needsUpdate = true;
  }, [placements]);

  useEffect(() => {
    return () => {
      geometry.dispose();
      material.dispose();
    };
  }, [geometry, material]);

  return (
    <instancedMesh
      ref={meshRef}
      args={[geometry, material, placements.length]}
      castShadow
    />
  );
}

/**
 * High-detail 5-storey architectural reconstruction of the Cor Jesu College
 * Norbert Building (`bldg-norbert`), faithfully modeled from the 4 owner-supplied photos
 * (docs/references/norbert-building/norbert-01..04.jpg).
 *
 * Units: 1 unit = 1 meter (visually proportioned estimates, `estimated: true`).
 * Front courtyard & entrance face +Z.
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

  const highlightEmissive = isSelected ? '#9b1c2e' : isHovered ? '#64748b' : '#000000';
  const highlightIntensity = isSelected ? 0.14 : isHovered ? 0.06 : 0;

  // Shared PBR material palette matching the 4 Norbert Building photos
  const mats = useMemo(() => {
    const whiteWall = new THREE.MeshStandardMaterial({
      color: '#f2f4f7',
      roughness: 0.78,
      metalness: 0.02,
      emissive: highlightEmissive,
      emissiveIntensity: highlightIntensity,
    });
    const warmWhite = new THREE.MeshStandardMaterial({
      color: '#eaecef',
      roughness: 0.82,
      metalness: 0.02,
    });
    const slatePilaster = new THREE.MeshStandardMaterial({
      color: '#73859a',
      roughness: 0.68,
      metalness: 0.08,
    });
    const darkSlateTrim = new THREE.MeshStandardMaterial({
      color: '#435364',
      roughness: 0.58,
      metalness: 0.25,
    });
    const crimsonAcp = new THREE.MeshStandardMaterial({
      color: textures.crimsonAcp ? '#ffffff' : '#c01f34',
      map: textures.crimsonAcp ?? undefined,
      roughness: 0.42,
      metalness: 0.18,
    });
    const crimsonFascia = new THREE.MeshStandardMaterial({
      color: '#c42136',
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
      color: '#ddd7c9',
      roughness: 0.82,
    });
    const curtainGlass = new THREE.MeshStandardMaterial({
      color: textures.curtainGlass ? '#ffffff' : '#182839',
      map: textures.curtainGlass ?? undefined,
      roughness: 0.18,
      metalness: 0.55,
    });
    const darkWindow = new THREE.MeshStandardMaterial({
      color: '#1e2c3b',
      roughness: 0.22,
      metalness: 0.48,
    });
    const corridorShadow = new THREE.MeshStandardMaterial({
      color: '#cfd5dd',
      roughness: 0.88,
    });
    const metalRailing = new THREE.MeshStandardMaterial({
      color: '#3c4957',
      roughness: 0.42,
      metalness: 0.65,
    });
    const stainless = new THREE.MeshStandardMaterial({
      color: '#cbd5e1',
      roughness: 0.28,
      metalness: 0.82,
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

    return {
      whiteWall,
      warmWhite,
      slatePilaster,
      darkSlateTrim,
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
      paverMat,
      lawnMat,
      hedgeGolden,
      hedgeDeep,
      woodDark,
      asphalt,
      sconceGlow,
    };
  }, [textures, highlightEmissive, highlightIntensity]);

  useEffect(() => {
    return () => {
      Object.values(mats).forEach((m) => m.dispose());
    };
  }, [mats]);

  return (
    <group name="norbert-building-assembly">
      {/* =================================================================== */}
      {/* 1. UPPER 3 STOREYS (FLOORS 3, 4, 5) — SYMMETRICAL U-SHAPED FRAME    */}
      {/* =================================================================== */}
      <group name="norbert-upper-storeys">
        {/* Main Back Spine Core Mass (Recessed behind open exterior corridors) */}
        <mesh position={[0, 13.35, -11.0]} material={mats.whiteWall} castShadow receiveShadow>
          <boxGeometry args={[63.6, 10.1, 8.8]} />
        </mesh>

        {/* Left & Right U-Wing Outer Cores (Floors 1-5 continuous outer walls) */}
        <mesh position={[-28.2, 9.15, 2.2]} material={mats.whiteWall} castShadow receiveShadow>
          <boxGeometry args={[7.4, 18.3, 25.0]} />
        </mesh>
        <mesh position={[28.2, 9.15, 2.2]} material={mats.whiteWall} castShadow receiveShadow>
          <boxGeometry args={[7.4, 18.3, 25.0]} />
        </mesh>

        {/* Continuous Open-Corridor Floor Slabs along Main Spine (Floors 3, 4, 5 + Roof Deck) */}
        {[8.4, 11.7, 15.0, 18.3].map((y) => (
          <group key={`slab-${y}`}>
            {/* Main back spine open corridor slab */}
            <mesh position={[0, y, -5.3]} material={mats.corridorShadow} castShadow receiveShadow>
              <boxGeometry args={[52.0, 0.34, 2.8]} />
            </mesh>
            {/* Left & right return wing inner corridor slabs */}
            <mesh position={[-23.6, y, 3.6]} material={mats.corridorShadow} castShadow receiveShadow>
              <boxGeometry args={[2.5, 0.34, 15.2]} />
            </mesh>
            <mesh position={[23.6, y, 3.6]} material={mats.corridorShadow} castShadow receiveShadow>
              <boxGeometry args={[2.5, 0.34, 15.2]} />
            </mesh>
          </group>
        ))}

        {/* Main Spine — 4 Bays Left & 4 Bays Right across Floors 3, 4, 5 */}
        {UPPER_FLOOR_BASES.map((floorY) => (
          <group key={`spine-floor-${floorY}`}>
            {[...UPPER_SPINE_BAYS_LEFT, ...UPPER_SPINE_BAYS_RIGHT].map((bayX) => (
              <group key={`bay-${floorY}-${bayX}`} position={[bayX, floorY, 0]}>
                {/* Recessed classroom dark window band on inner corridor wall */}
                <mesh position={[0, 1.85, -6.55]} material={mats.darkWindow}>
                  <boxGeometry args={[3.9, 1.35, 0.16]} />
                </mesh>
                {/* Solid white balcony parapet flanks */}
                <mesh position={[-1.65, 0.62, -3.95]} material={mats.whiteWall} castShadow>
                  <boxGeometry args={[1.15, 1.02, 0.24]} />
                </mesh>
                <mesh position={[1.65, 0.62, -3.95]} material={mats.whiteWall} castShadow>
                  <boxGeometry args={[1.15, 1.02, 0.24]} />
                </mesh>
                {/* Bottom parapet curb under centered railing cutout */}
                <mesh position={[0, 0.24, -3.95]} material={mats.whiteWall}>
                  <boxGeometry args={[2.2, 0.26, 0.24]} />
                </mesh>
                {/* Metal top handrail across centered cutout */}
                <mesh position={[0, 1.08, -3.95]} material={mats.metalRailing}>
                  <boxGeometry args={[2.25, 0.08, 0.08]} />
                </mesh>
                {/* Vertical metal railing pickets inside cutout */}
                {[-0.85, -0.42, 0, 0.42, 0.85].map((px) => (
                  <mesh key={px} position={[px, 0.68, -3.95]} material={mats.metalRailing}>
                    <boxGeometry args={[0.05, 0.74, 0.05]} />
                  </mesh>
                ))}
              </group>
            ))}
          </group>
        ))}

        {/* Bold Blue-Gray Vertical Structural Pilasters along Main Spine (Floors 3–5) */}
        {[-23.8, -18.8, -13.8, -8.8, -3.95, 3.95, 8.8, 13.8, 18.8, 23.8].map((px) => (
          <mesh key={`spine-pil-${px}`} position={[px, 13.45, -3.92]} material={mats.slatePilaster} castShadow>
            <boxGeometry args={[0.72, 10.2, 0.48]} />
          </mesh>
        ))}

        {/* Left & Right Return Wings — 3 Bays Deep (Floors 3–4 Open Corridors; Floor 5 Enclosed Windows per EV-002b) */}
        {[-1, 1].map((side) => {
          const faceX = side * 22.45;
          const backWallX = side * 24.45;
          return (
            <group key={`return-wing-${side}`}>
              {/* Return wing blue-gray vertical pilasters */}
              {[-3.9, 1.1, 6.1, 11.1].map((pz) => (
                <mesh
                  key={`ret-pil-${side}-${pz}`}
                  position={[faceX, 13.45, pz]}
                  material={mats.slatePilaster}
                  castShadow
                >
                  <boxGeometry args={[0.48, 10.2, 0.72]} />
                </mesh>
              ))}

              {/* Floors 3 & 4 open corridor parapets & railings */}
              {[8.4, 11.7].map((floorY) =>
                RETURN_WING_BAY_ZS.map((bayZ) => (
                  <group key={`ret-bay-${side}-${floorY}-${bayZ}`} position={[0, floorY, bayZ]}>
                    {/* Inner corridor wall dark window */}
                    <mesh position={[backWallX, 1.85, 0]} material={mats.darkWindow}>
                      <boxGeometry args={[0.18, 1.35, 3.8]} />
                    </mesh>
                    {/* Parapet flanks + centered railing cutout */}
                    <mesh position={[faceX, 0.62, -1.6]} material={mats.whiteWall} castShadow>
                      <boxGeometry args={[0.24, 1.02, 1.1]} />
                    </mesh>
                    <mesh position={[faceX, 0.62, 1.6]} material={mats.whiteWall} castShadow>
                      <boxGeometry args={[0.24, 1.02, 1.1]} />
                    </mesh>
                    <mesh position={[faceX, 0.24, 0]} material={mats.whiteWall}>
                      <boxGeometry args={[0.24, 0.26, 2.2]} />
                    </mesh>
                    <mesh position={[faceX, 1.08, 0]} material={mats.metalRailing}>
                      <boxGeometry args={[0.08, 0.08, 2.2]} />
                    </mesh>
                  </group>
                )),
              )}

              {/* Floor 5 Enclosed Facade with Recessed Dark Horizontal Windows (matches EV-002b!) */}
              <mesh position={[faceX + side * 0.12, 16.65, 3.6]} material={mats.whiteWall} castShadow>
                <boxGeometry args={[0.35, 3.3, 15.0]} />
              </mesh>
              {[3.6, 8.6].map((winZ) => (
                <mesh
                  key={`f5-win-${side}-${winZ}`}
                  position={[faceX - side * 0.04, 17.0, winZ]}
                  material={mats.darkWindow}
                >
                  <boxGeometry args={[0.16, 1.35, 3.4]} />
                </mesh>
              ))}

              {/* Front Stacked Corner Open Balconies at Far-Left & Far-Right Wing Ends (Floors 1–5 per EV-002b & EV-002c) */}
              <group position={[side * 28.0, 0, 14.8]}>
                {/* Recessed dark hallway end core */}
                <mesh position={[0, 9.15, -1.25]} material={mats.darkSlateTrim}>
                  <boxGeometry args={[6.4, 18.0, 2.2]} />
                </mesh>
                {/* Stacked horizontal white balcony wrap-around parapets (all 5 storeys) */}
                {[0.6, 4.1, 7.6, 11.2, 14.8].map((by) => (
                  <group key={`end-balc-${side}-${by}`}>
                    <mesh position={[0, by + 0.55, 0.8]} material={mats.whiteWall} castShadow>
                      <boxGeometry args={[7.6, 1.05, 0.28]} />
                    </mesh>
                    <mesh position={[side * 3.7, by + 0.55, -0.4]} material={mats.whiteWall} castShadow>
                      <boxGeometry args={[0.28, 1.05, 2.6]} />
                    </mesh>
                    {/* Floor slab */}
                    <mesh position={[0, by, -0.25]} material={mats.corridorShadow}>
                      <boxGeometry args={[7.6, 0.28, 2.4]} />
                    </mesh>
                  </group>
                ))}
                {/* Outer corner structural columns */}
                <mesh position={[side * 3.65, 9.15, 0.72]} material={mats.slatePilaster} castShadow>
                  <boxGeometry args={[0.55, 18.3, 0.55]} />
                </mesh>
                <mesh position={[-side * 3.45, 9.15, 0.72]} material={mats.slatePilaster} castShadow>
                  <boxGeometry args={[0.55, 18.3, 0.55]} />
                </mesh>
              </group>
            </group>
          );
        })}

        {/* Continuous Horizontal Dark-Gray Slatted Roof-Edge Parapet Screen (Signature EV-002c/d Detail) */}
        {[18.55, 18.82, 19.09, 19.36].map((railY) => (
          <group key={`roof-slat-${railY}`}>
            {/* Main spine front rail (left & right of central tower) */}
            <mesh position={[-13.8, railY, -3.9]} material={mats.metalRailing}>
              <boxGeometry args={[20.2, 0.08, 0.08]} />
            </mesh>
            <mesh position={[13.8, railY, -3.9]} material={mats.metalRailing}>
              <boxGeometry args={[20.2, 0.08, 0.08]} />
            </mesh>
            {/* Left & right return inner rails */}
            <mesh position={[-22.45, railY, 3.6]} material={mats.metalRailing}>
              <boxGeometry args={[0.08, 0.08, 15.2]} />
            </mesh>
            <mesh position={[22.45, railY, 3.6]} material={mats.metalRailing}>
              <boxGeometry args={[0.08, 0.08, 15.2]} />
            </mesh>
            {/* Front outer wing rails */}
            <mesh position={[-28.0, railY, 15.5]} material={mats.metalRailing}>
              <boxGeometry args={[7.6, 0.08, 0.08]} />
            </mesh>
            <mesh position={[28.0, railY, 15.5]} material={mats.metalRailing}>
              <boxGeometry args={[7.6, 0.08, 0.08]} />
            </mesh>
          </group>
        ))}

        {/* Bright Crimson-Red Pitched Metal Roofs spanning Main Spine & Both U-Wings */}
        {/* Main back spine front slope */}
        <mesh
          position={[0, 19.45, -7.2]}
          rotation={[0.24, 0, 0]}
          material={mats.crimsonRoof}
          castShadow
          receiveShadow
        >
          <boxGeometry args={[63.4, 0.28, 7.6]} />
        </mesh>
        {/* Main back spine rear slope */}
        <mesh
          position={[0, 19.45, -13.8]}
          rotation={[-0.24, 0, 0]}
          material={mats.crimsonRoof}
          castShadow
        >
          <boxGeometry args={[63.4, 0.28, 7.6]} />
        </mesh>
        {/* Left & Right U-Wing crimson pitched roofs */}
        {[-27.8, 27.8].map((wx) => (
          <group key={`wing-roof-${wx}`} position={[wx, 19.35, 3.5]}>
            <mesh position={[-1.9, 0, 0]} rotation={[0, 0, 0.22]} material={mats.crimsonRoof} castShadow>
              <boxGeometry args={[4.4, 0.26, 22.8]} />
            </mesh>
            <mesh position={[1.9, 0, 0]} rotation={[0, 0, -0.22]} material={mats.crimsonRoof} castShadow>
              <boxGeometry args={[4.4, 0.26, 22.8]} />
            </mesh>
          </group>
        ))}
      </group>

      {/* =================================================================== */}
      {/* 2. CENTRAL CRIMSON-FRAMED GLASS CORE TOWER & PENTHOUSE (x = 0)      */}
      {/* =================================================================== */}
      <group name="norbert-central-core-tower">
        {/* Main tower volume behind glass */}
        <mesh position={[0, 13.7, -5.2]} material={mats.darkSlateTrim} castShadow>
          <boxGeometry args={[7.8, 12.2, 4.2]} />
        </mesh>
        {/* Bold Vertical Crimson-Red ACP Edge Piers framing the Core Tower */}
        <mesh position={[-3.68, 13.7, -3.1]} material={mats.crimsonAcp} castShadow>
          <boxGeometry args={[0.92, 12.4, 0.95]} />
        </mesh>
        <mesh position={[3.68, 13.7, -3.1]} material={mats.crimsonAcp} castShadow>
          <boxGeometry args={[0.92, 12.4, 0.95]} />
        </mesh>
        {/* Top crimson lintel cap */}
        <mesh position={[0, 19.65, -3.1]} material={mats.crimsonAcp} castShadow>
          <boxGeometry args={[8.28, 0.62, 0.98]} />
        </mesh>
        {/* Dark Reflective Curtain-Wall Glass Panel */}
        <mesh position={[0, 13.7, -3.18]} material={mats.curtainGlass}>
          <boxGeometry args={[6.48, 11.4, 0.22]} />
        </mesh>
        {/* Crisp White Horizontal Floor Spandrel Stripes across Glass Tower */}
        {[9.4, 12.7, 16.0, 18.8].map((sy) => (
          <mesh key={`tower-spandrel-${sy}`} position={[0, sy, -3.02]} material={mats.whiteWall}>
            <boxGeometry args={[6.52, 0.56, 0.14]} />
          </mesh>
        ))}
        {/* Mechanical Penthouse Clerestory Box + Raised Crimson Cap Roof */}
        <mesh position={[0, 20.45, -4.4]} material={mats.whiteWall} castShadow>
          <boxGeometry args={[8.4, 1.5, 4.8]} />
        </mesh>
        <mesh position={[0, 20.45, -2.02]} material={mats.darkWindow}>
          <boxGeometry args={[6.6, 0.95, 0.15]} />
        </mesh>
        <mesh position={[0, 21.45, -4.4]} material={mats.crimsonRoof} castShadow>
          <boxGeometry args={[9.2, 0.55, 5.8]} />
        </mesh>
      </group>

      {/* =================================================================== */}
      {/* 3. TWO-STOREY PROJECTING FRONT U-PODIUM (FLOORS 1–2)                */}
      {/* =================================================================== */}
      <group name="norbert-two-storey-podium">
        {/* Main Front Podium Mass */}
        <mesh position={[0, 3.7, -0.6]} material={mats.whiteWall} castShadow receiveShadow>
          <boxGeometry args={[47.2, 7.4, 6.8]} />
        </mesh>
        {/* Left & Right Inner Return Podium Wings (terminating in iconic windowless white/red end walls at z = +14.6) */}
        <mesh position={[-21.2, 3.7, 8.7]} material={mats.whiteWall} castShadow receiveShadow>
          <boxGeometry args={[5.8, 7.4, 12.0]} />
        </mesh>
        <mesh position={[21.2, 3.7, 8.7]} material={mats.whiteWall} castShadow receiveShadow>
          <boxGeometry args={[5.8, 7.4, 12.0]} />
        </mesh>

        {/* Continuous Bold Crimson-Red Top Fascia Cladding around the Entire U-Podium */}
        <mesh position={[0, 6.95, 2.86]} material={mats.crimsonFascia} castShadow>
          <boxGeometry args={[47.4, 1.18, 0.22]} />
        </mesh>
        {/* Left & Right Inner Return Crimson Fascia */}
        <mesh position={[-18.24, 6.95, 8.75]} material={mats.crimsonFascia} castShadow>
          <boxGeometry args={[0.22, 1.18, 12.1]} />
        </mesh>
        <mesh position={[18.24, 6.95, 8.75]} material={mats.crimsonFascia} castShadow>
          <boxGeometry args={[0.22, 1.18, 12.1]} />
        </mesh>
        {/* Left & Right Windowless Front End-Wall Crimson Top Caps + Recessed Plinths (EV-002a & EV-002c) */}
        {[-21.2, 21.2].map((ex) => (
          <group key={`podium-end-${ex}`}>
            <mesh position={[ex, 6.95, 14.76]} material={mats.crimsonFascia} castShadow>
              <boxGeometry args={[6.0, 1.18, 0.24]} />
            </mesh>
            {/* Clean architectural horizontal reveal + dark recessed steps at end-wall base */}
            <mesh position={[ex, 0.45, 14.82]} material={mats.slatePilaster}>
              <boxGeometry args={[5.9, 0.9, 0.25]} />
            </mesh>
            {/* Corner vertical blue-gray pilasters */}
            <mesh position={[ex - 2.85, 3.75, 14.72]} material={mats.slatePilaster} castShadow>
              <boxGeometry args={[0.55, 7.5, 0.42]} />
            </mesh>
            <mesh position={[ex + 2.85, 3.75, 14.72]} material={mats.slatePilaster} castShadow>
              <boxGeometry args={[0.55, 7.5, 0.42]} />
            </mesh>
          </group>
        ))}

        {/* Blue-Gray Podium Pilasters & Horizontal White Rain-Brow Ledges */}
        {[-18.4, -13.6, -8.8, 8.8, 13.6, 18.4].map((px) => (
          <mesh key={`pod-pil-${px}`} position={[px, 3.75, 2.92]} material={mats.slatePilaster} castShadow>
            <boxGeometry args={[0.76, 7.5, 0.42]} />
          </mesh>
        ))}
        {/* Horizontal white mid-level brow ledge */}
        <mesh position={[-11.5, 3.85, 3.05]} material={mats.whiteWall} castShadow>
          <boxGeometry args={[14.2, 0.22, 0.58]} />
        </mesh>
        <mesh position={[11.5, 3.85, 3.05]} material={mats.whiteWall} castShadow>
          <boxGeometry args={[14.2, 0.22, 0.58]} />
        </mesh>
        {/* Return podium horizontal brow ledges + pilasters */}
        {[-1, 1].map((side) => (
          <group key={`ret-pod-${side}`}>
            <mesh position={[side * 18.1, 3.85, 8.75]} material={mats.whiteWall} castShadow>
              <boxGeometry args={[0.55, 0.22, 11.8]} />
            </mesh>
            {[8.7].map((pz) => (
              <mesh key={pz} position={[side * 18.2, 3.75, pz]} material={mats.slatePilaster} castShadow>
                <boxGeometry args={[0.42, 7.5, 0.72]} />
              </mesh>
            ))}
            {/* Return podium 2nd-floor & ground-floor dark ribbon windows */}
            {[5.8, 11.6].map((wz) => (
              <group key={`ret-win-${side}-${wz}`}>
                <mesh position={[side * 18.25, 5.2, wz]} material={mats.darkWindow}>
                  <boxGeometry args={[0.16, 1.5, 4.1]} />
                </mesh>
                <mesh position={[side * 18.25, 2.0, wz]} material={mats.darkWindow}>
                  <boxGeometry args={[0.16, 1.55, 3.6]} />
                </mesh>
              </group>
            ))}
          </group>
        ))}

        {/* Front Podium Ribbon Windows (Left & Right of Central Portal) */}
        {[-16.0, -11.2, -6.7, 6.7, 11.2, 16.0].map((wx) => (
          <group key={`front-pod-win-${wx}`}>
            {/* 2nd-floor wide multi-pane dark window */}
            <mesh position={[wx, 5.22, 2.86]} material={mats.darkWindow}>
              <boxGeometry args={[3.7, 1.48, 0.16]} />
            </mesh>
            {/* Ground-floor window */}
            <mesh position={[wx, 2.05, 2.86]} material={mats.darkWindow}>
              <boxGeometry args={[3.5, 1.6, 0.16]} />
            </mesh>
          </group>
        ))}

        {/* Instanced Exterior Split-Type AC Condenser Units */}
        <InstancedAcUnits />

        {/* CONTINUOUS DARK SLATE-GRAY SLOPED PODIUM ROOF (Wrapping Inner U-Courtyard) */}
        {/* Central main podium roof slope + light cream soffit underside */}
        <group position={[0, 8.35, -0.3]} rotation={[0.16, 0, 0]}>
          <mesh material={mats.slateRoof} castShadow receiveShadow>
            <boxGeometry args={[49.2, 0.26, 9.2]} />
          </mesh>
          <mesh position={[0, -0.17, 0.1]} material={mats.soffitCream}>
            <boxGeometry args={[48.8, 0.1, 8.9]} />
          </mesh>
          {/* Exposed underside structural fascia trim */}
          <mesh position={[0, -0.05, 4.62]} material={mats.soffitCream}>
            <boxGeometry args={[49.2, 0.34, 0.14]} />
          </mesh>
        </group>

        {/* Left & Right U-Return Podium Roof Slopes */}
        {[-1, 1].map((side) => (
          <group
            key={`pod-wing-roof-${side}`}
            position={[side * 20.8, 8.3, 8.9]}
            rotation={[0, 0, -side * 0.15]}
          >
            <mesh material={mats.slateRoof} castShadow receiveShadow>
              <boxGeometry args={[8.4, 0.26, 13.6]} />
            </mesh>
            <mesh position={[0, -0.17, 0]} material={mats.soffitCream}>
              <boxGeometry args={[8.2, 0.1, 13.4]} />
            </mesh>
          </group>
        ))}
      </group>

      {/* =================================================================== */}
      {/* 4. GRAND CENTRAL CRIMSON ENTRANCE PORTAL & ACCESSIBLE RAMP (EV-002d)*/}
      {/* =================================================================== */}
      <group name="norbert-entrance-portal">
        {/* Left & Right Massive Crimson-Red ACP Portal Piers */}
        <mesh position={[-4.25, 4.15, 4.35]} material={mats.crimsonAcp} castShadow receiveShadow>
          <boxGeometry args={[1.32, 7.6, 2.85]} />
        </mesh>
        <mesh position={[4.25, 4.15, 4.35]} material={mats.crimsonAcp} castShadow receiveShadow>
          <boxGeometry args={[1.32, 7.6, 2.85]} />
        </mesh>
        {/* Dark Slate Base Plinth Pedestals under Portal Piers */}
        <mesh position={[-4.25, 0.45, 4.4]} material={mats.slatePilaster} castShadow>
          <boxGeometry args={[1.44, 0.9, 2.98]} />
        </mesh>
        <mesh position={[4.25, 0.45, 4.4]} material={mats.slatePilaster} castShadow>
          <boxGeometry args={[1.44, 0.9, 2.98]} />
        </mesh>
        {/* Massive Crimson-Red ACP Portal Header Beam */}
        <mesh position={[0, 7.28, 4.35]} material={mats.crimsonAcp} castShadow>
          <boxGeometry args={[9.82, 1.38, 2.9]} />
        </mesh>
        {/* Recessed Portal Roof Deck Top */}
        <mesh position={[0, 7.98, 4.1]} material={mats.warmWhite}>
          <boxGeometry args={[9.4, 0.16, 3.2]} />
        </mesh>

        {/* Cylindrical Exterior Architectural Wall-Sconce Lights on Both Red Piers */}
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

        {/* Horizontal Gray Sun-Shading Louver Assembly across Portal Header (10 Blades — EV-002d) */}
        {Array.from({ length: 10 }, (_, idx) => 5.38 + idx * 0.13).map((ly) => (
          <mesh key={`louver-${ly}`} position={[0, ly, 5.25]} material={mats.slatePilaster} castShadow>
            <boxGeometry args={[7.2, 0.06, 0.42]} />
          </mesh>
        ))}

        {/* Recessed Double-Height Dark Reflective Glass Atrium Lobby */}
        <mesh position={[0, 3.7, 3.15]} material={mats.curtainGlass}>
          <boxGeometry args={[7.25, 6.7, 0.24]} />
        </mesh>
        {/* White Mid-Level Atrium Transom Stripe */}
        <mesh position={[0, 3.45, 3.3]} material={mats.whiteWall}>
          <boxGeometry args={[7.28, 0.42, 0.14]} />
        </mesh>
        {/* Ground-Level Double Entrance Door Frame & Glass */}
        <mesh position={[0, 1.55, 3.32]} material={mats.darkSlateTrim}>
          <boxGeometry args={[2.8, 2.5, 0.14]} />
        </mesh>
        <mesh position={[0, 1.5, 3.37]} material={mats.darkWindow}>
          <boxGeometry args={[2.5, 2.35, 0.08]} />
        </mesh>
        {/* Center door mullion */}
        <mesh position={[0, 1.5, 3.42]} material={mats.stainless}>
          <boxGeometry args={[0.06, 2.35, 0.06]} />
        </mesh>

        {/* Entrance Lobby Steps */}
        <mesh position={[0, 0.34, 4.35]} material={mats.warmWhite} receiveShadow>
          <boxGeometry args={[7.4, 0.68, 2.6]} />
        </mesh>
        <mesh position={[0, 0.17, 5.95]} material={mats.warmWhite} receiveShadow>
          <boxGeometry args={[7.8, 0.34, 0.8]} />
        </mesh>

        {/* Wheelchair-Accessible Ramp + Dual Stainless Handrails on Left Side of Portal (EV-002d) */}
        <group position={[-6.8, 0, 5.1]}>
          <mesh
            position={[0, 0.22, 0]}
            rotation={[0, 0, 0.11]}
            material={mats.warmWhite}
            receiveShadow
          >
            <boxGeometry args={[4.4, 0.32, 1.45]} />
          </mesh>
          {/* Stainless steel handrail posts & top rail */}
          {[-1.9, -0.6, 0.7, 1.9].map((rx) => (
            <mesh key={`rpost-${rx}`} position={[rx, 0.78 + rx * 0.11, 0.65]} material={mats.stainless}>
              <cylinderGeometry args={[0.03, 0.03, 0.92, 6]} />
            </mesh>
          ))}
          <mesh position={[0, 1.18, 0.65]} rotation={[0, 0, 0.11]} material={mats.stainless}>
            <boxGeometry args={[4.2, 0.05, 0.05]} />
          </mesh>
          <mesh position={[0, 0.88, 0.65]} rotation={[0, 0, 0.11]} material={mats.stainless}>
            <boxGeometry args={[4.2, 0.04, 0.04]} />
          </mesh>
        </group>

        {/* Right-Side Ground-Floor Covered Service Veranda Canopy (EV-002a–d) */}
        <group name="norbert-right-canopy">
          {/* Slightly sloped flat cream-white steel canopy roof */}
          <mesh
            position={[11.4, 3.68, 4.95]}
            rotation={[0.07, 0, 0]}
            material={mats.warmWhite}
            castShadow
            receiveShadow
          >
            <boxGeometry args={[12.8, 0.26, 4.4]} />
          </mesh>
          {/* Crisp canopy fascia edge */}
          <mesh position={[11.4, 3.55, 7.12]} material={mats.soffitCream}>
            <boxGeometry args={[12.8, 0.24, 0.14]} />
          </mesh>
          {/* Slender white support columns along veranda edge */}
          {[5.6, 9.5, 13.4, 17.2].map((cx) => (
            <mesh key={`canopy-col-${cx}`} position={[cx, 1.85, 6.75]} material={mats.whiteWall} castShadow>
              <boxGeometry args={[0.24, 3.4, 0.24]} />
            </mesh>
          ))}
          {/* Raised shaded veranda walkway floor */}
          <mesh position={[11.4, 0.24, 4.95]} material={mats.paverMat} receiveShadow>
            <boxGeometry args={[12.6, 0.48, 4.1]} />
          </mesh>
        </group>
      </group>

      {/* =================================================================== */}
      {/* 5. AUTHENTIC FRONT COURTYARD, GARDENS, GAZEBO & BOLLARD PROMENADE   */}
      {/* =================================================================== */}
      <group name="norbert-courtyard">
        {/* Central Axial Patterned Paver Plaza leading into Entrance Portal */}
        <mesh position={[0, 0.04, 12.2]} material={mats.paverMat} receiveShadow>
          <boxGeometry args={[9.2, 0.08, 13.8]} />
        </mesh>

        {/* Full-Width Front Pedestrian Promenade along Courtyard Perimeter */}
        <mesh position={[0, 0.04, 17.8]} material={mats.paverMat} receiveShadow>
          <boxGeometry args={[64.5, 0.08, 3.6]} />
        </mesh>

        {/* Asphalt Campus Drive Lane directly in front of Bollard Curb */}
        <mesh position={[0, 0.015, 23.0]} material={mats.asphalt} receiveShadow>
          <boxGeometry args={[72.0, 0.03, 6.8]} />
        </mesh>

        {/* Instanced Black-and-Yellow Safety Bollards along Promenade Edge */}
        <InstancedSidewalkBollards stripeMap={textures.bollardStripe} />

        {/* LEFT COURTYARD GARDEN QUAD (Curved Path + Circular Planter/Seating Rings + Golden Hedges — EV-002a & EV-002c) */}
        <group position={[-11.4, 0, 11.4]}>
          {/* Raised concrete border curb */}
          <mesh position={[0, 0.1, 0]} material={mats.warmWhite} receiveShadow>
            <boxGeometry args={[12.4, 0.2, 9.2]} />
          </mesh>
          {/* Green manicured courtyard turf */}
          <mesh position={[0, 0.16, 0]} material={mats.lawnMat} receiveShadow>
            <boxGeometry args={[11.8, 0.14, 8.6]} />
          </mesh>
          {/* Two circular paved planter/seating rings matching EV-002c */}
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
          {/* Golden-green landscaped perimeter hedge clusters (EV-002a) */}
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

        {/* RIGHT COURTYARD GARDEN QUAD + TIMBER HIPPED-ROOF GAZEBO (EV-002a, EV-002b, EV-002c) */}
        <group position={[11.4, 0, 11.4]}>
          {/* Raised concrete border curb */}
          <mesh position={[0, 0.1, 0]} material={mats.warmWhite} receiveShadow>
            <boxGeometry args={[12.4, 0.2, 9.2]} />
          </mesh>
          {/* Manicured lawn quad */}
          <mesh position={[0, 0.16, 0]} material={mats.lawnMat} receiveShadow>
            <boxGeometry args={[11.8, 0.14, 8.6]} />
          </mesh>
          {/* Low front courtyard bench */}
          <mesh position={[-1.4, 0.45, 3.4]} material={mats.woodDark} castShadow>
            <boxGeometry args={[3.2, 0.14, 0.65]} />
          </mesh>
          <mesh position={[-2.6, 0.25, 3.4]} material={mats.warmWhite}>
            <boxGeometry args={[0.25, 0.36, 0.55]} />
          </mesh>
          <mesh position={[-0.2, 0.25, 3.4]} material={mats.warmWhite}>
            <boxGeometry args={[0.25, 0.36, 0.55]} />
          </mesh>

          {/* Iconic Dark-Timber Student Gazebo / Kubo Pavilion at Front-Right Corner */}
          <group position={[3.3, 0.2, 2.2]}>
            {/* Gazebo paved pad */}
            <mesh position={[0, 0.08, 0]} material={mats.paverMat} receiveShadow>
              <boxGeometry args={[3.8, 0.16, 3.4]} />
            </mesh>
            {/* 4 timber corner posts */}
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
            {/* Perimeter timber seating benches */}
            <mesh position={[0, 0.52, -1.22]} material={mats.woodDark} castShadow>
              <boxGeometry args={[2.9, 0.12, 0.42]} />
            </mesh>
            <mesh position={[1.42, 0.52, 0]} material={mats.woodDark} castShadow>
              <boxGeometry args={[0.42, 0.12, 2.4]} />
            </mesh>
            {/* Hipped dark-brown timber/thatch gazebo roof */}
            <mesh position={[0, 2.95, 0]} rotation={[0, Math.PI / 4, 0]} material={mats.woodDark} castShadow>
              <coneGeometry args={[3.05, 1.45, 4]} />
            </mesh>
          </group>

          {/* Perimeter shrubs */}
          <mesh position={[0, 0.44, -3.6]} material={mats.hedgeDeep} castShadow>
            <boxGeometry args={[9.4, 0.56, 0.95]} />
          </mesh>
        </group>
      </group>

      {/* SELECTION / HOVER ARCHITECTURAL PERIMETER HIGHLIGHT */}
      {(isSelected || isHovered) && (
        <mesh position={[0, 0.09, 2.0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[35.5, 36.4, 64]} />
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
