import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import {
  PROVISIONAL_CANOPY_TREES,
  PROVISIONAL_PALM_PLACEMENTS,
  PROVISIONAL_PLANTING_BEDS,
  PROVISIONAL_VISUAL_WALKWAYS,
} from '../campus-data/provisionalCampus';
import { useCampusStore } from '../state/useCampusStore';

/**
 * GPU-instanced tropical palm trees (prominent cluster between Norbert, central drive & DTVET).
 */
function InstancedPalms() {
  const trunkRef = useRef<THREE.InstancedMesh>(null);
  const crownRef = useRef<THREE.InstancedMesh>(null);
  const frondCountPerPalm = 6;
  const totalFronds = PROVISIONAL_PALM_PLACEMENTS.length * frondCountPerPalm;
  const frondRef = useRef<THREE.InstancedMesh>(null);

  const geometries = useMemo(() => {
    const trunk = new THREE.CylinderGeometry(0.16, 0.28, 6.2, 7);
    const crown = new THREE.SphereGeometry(0.54, 8, 6);
    const frond = new THREE.ConeGeometry(0.46, 2.6, 5);
    frond.scale(1, 1, 0.28);
    return { trunk, crown, frond };
  }, []);

  const materials = useMemo(() => {
    const trunk = new THREE.MeshStandardMaterial({
      color: '#7c6a58',
      roughness: 0.92,
      metalness: 0.02,
    });
    const foliage = new THREE.MeshStandardMaterial({
      color: '#3f7a38',
      roughness: 0.8,
      metalness: 0.02,
    });
    return { trunk, foliage };
  }, []);

  useEffect(() => {
    const dummy = new THREE.Object3D();

    if (trunkRef.current && crownRef.current && frondRef.current) {
      let frondIdx = 0;

      PROVISIONAL_PALM_PLACEMENTS.forEach((palm, idx) => {
        const s = palm.scale;

        dummy.position.set(palm.position.x, 3.1 * s, palm.position.z);
        dummy.rotation.set(0.03, palm.rotationYRad, 0.02);
        dummy.scale.set(s, s, s);
        dummy.updateMatrix();
        trunkRef.current?.setMatrixAt(idx, dummy.matrix);

        dummy.position.set(palm.position.x, 6.15 * s, palm.position.z);
        dummy.rotation.set(0, palm.rotationYRad, 0);
        dummy.scale.set(s, s * 0.75, s);
        dummy.updateMatrix();
        crownRef.current?.setMatrixAt(idx, dummy.matrix);

        for (let f = 0; f < frondCountPerPalm; f++) {
          const angle = palm.rotationYRad + (f / frondCountPerPalm) * Math.PI * 2;
          const radius = 1.15 * s;
          dummy.position.set(
            palm.position.x + Math.cos(angle) * radius,
            6.15 * s,
            palm.position.z + Math.sin(angle) * radius,
          );
          dummy.rotation.set(0, -angle, -1.18);
          dummy.scale.set(s, s, s);
          dummy.updateMatrix();
          frondRef.current?.setMatrixAt(frondIdx, dummy.matrix);
          frondIdx += 1;
        }
      });

      trunkRef.current.instanceMatrix.needsUpdate = true;
      crownRef.current.instanceMatrix.needsUpdate = true;
      frondRef.current.instanceMatrix.needsUpdate = true;
    }
  }, []);

  useEffect(() => {
    return () => {
      geometries.trunk.dispose();
      geometries.crown.dispose();
      geometries.frond.dispose();
      materials.trunk.dispose();
      materials.foliage.dispose();
    };
  }, [geometries, materials]);

  return (
    <group name="instanced-palms">
      <instancedMesh
        ref={trunkRef}
        args={[geometries.trunk, undefined, PROVISIONAL_PALM_PLACEMENTS.length]}
        material={materials.trunk}
        frustumCulled={false}
        castShadow
        receiveShadow
      />
      <instancedMesh
        ref={crownRef}
        args={[geometries.crown, undefined, PROVISIONAL_PALM_PLACEMENTS.length]}
        material={materials.foliage}
        frustumCulled={false}
        castShadow
      />
      <instancedMesh
        ref={frondRef}
        args={[geometries.frond, undefined, totalFronds]}
        material={materials.foliage}
        frustumCulled={false}
        castShadow
      />
    </group>
  );
}

/**
 * GPU-instanced lush tropical broad-leaf canopy trees lining the west promenade,
 * foreground pavilion perimeter, and east solar corridor (EV-004).
 */
function InstancedCanopyTrees() {
  const trunkRef = useRef<THREE.InstancedMesh>(null);
  const lowerCrownRef = useRef<THREE.InstancedMesh>(null);
  const upperCrownRef = useRef<THREE.InstancedMesh>(null);
  const count = PROVISIONAL_CANOPY_TREES.length;

  const geometries = useMemo(() => {
    const trunk = new THREE.CylinderGeometry(0.26, 0.42, 4.2, 7);
    const lowerCrown = new THREE.DodecahedronGeometry(3.4, 1);
    const upperCrown = new THREE.DodecahedronGeometry(2.5, 1);
    return { trunk, lowerCrown, upperCrown };
  }, []);

  const materials = useMemo(() => {
    const trunk = new THREE.MeshStandardMaterial({ color: '#6b5542', roughness: 0.94 });
    const deepGreen = new THREE.MeshStandardMaterial({ color: '#39742f', roughness: 0.86 });
    const brightGreen = new THREE.MeshStandardMaterial({ color: '#53943a', roughness: 0.84 });
    return { trunk, deepGreen, brightGreen };
  }, []);

  useEffect(() => {
    if (!trunkRef.current || !lowerCrownRef.current || !upperCrownRef.current) return;
    const dummy = new THREE.Object3D();

    PROVISIONAL_CANOPY_TREES.forEach((tree, idx) => {
      const s = tree.scale;
      dummy.position.set(tree.position.x, 2.1 * s, tree.position.z);
      dummy.rotation.set(0, idx * 0.8, 0);
      dummy.scale.set(s, s, s);
      dummy.updateMatrix();
      trunkRef.current?.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(tree.position.x, 5.2 * s, tree.position.z);
      dummy.rotation.set(0.1, idx * 1.1, 0.05);
      dummy.scale.set(s * 1.15, s * 0.82, s * 1.1);
      dummy.updateMatrix();
      lowerCrownRef.current?.setMatrixAt(idx, dummy.matrix);

      dummy.position.set(tree.position.x + 0.6 * s, 6.9 * s, tree.position.z - 0.5 * s);
      dummy.rotation.set(0.05, idx * 1.7, 0.1);
      dummy.scale.set(s * 1.05, s * 0.8, s * 1.0);
      dummy.updateMatrix();
      upperCrownRef.current?.setMatrixAt(idx, dummy.matrix);
    });

    trunkRef.current.instanceMatrix.needsUpdate = true;
    lowerCrownRef.current.instanceMatrix.needsUpdate = true;
    upperCrownRef.current.instanceMatrix.needsUpdate = true;
  }, []);

  useEffect(() => {
    return () => {
      geometries.trunk.dispose();
      geometries.lowerCrown.dispose();
      geometries.upperCrown.dispose();
      materials.trunk.dispose();
      materials.deepGreen.dispose();
      materials.brightGreen.dispose();
    };
  }, [geometries, materials]);

  return (
    <group name="instanced-canopy-trees">
      <instancedMesh
        ref={trunkRef}
        args={[geometries.trunk, undefined, count]}
        material={materials.trunk}
        frustumCulled={false}
        castShadow
      />
      <instancedMesh
        ref={lowerCrownRef}
        args={[geometries.lowerCrown, undefined, count]}
        material={materials.deepGreen}
        frustumCulled={false}
        castShadow
        receiveShadow
      />
      <instancedMesh
        ref={upperCrownRef}
        args={[geometries.upperCrown, undefined, count]}
        material={materials.brightGreen}
        frustumCulled={false}
        castShadow
      />
    </group>
  );
}

/**
 * Red-and-white lattice telecom tower landmark visible outside Norbert Building's
 * northwest corner in both EV-004 Image 2 and EV-002e (non-selectable context landmark).
 */
function NorthwestTelecomTower() {
  const tiers = [
    { y: 4, rTop: 2.2, rBot: 2.8, red: true },
    { y: 12, rTop: 1.7, rBot: 2.2, red: false },
    { y: 20, rTop: 1.3, rBot: 1.7, red: true },
    { y: 28, rTop: 0.95, rBot: 1.3, red: false },
    { y: 36, rTop: 0.65, rBot: 0.95, red: true },
    { y: 43, rTop: 0.35, rBot: 0.65, red: false },
  ];

  return (
    <group name="context-telecom-tower" position={[-44, 0, -18]}>
      {tiers.map((t) => (
        <mesh key={t.y} position={[0, t.y, 0]} castShadow>
          <cylinderGeometry args={[t.rTop, t.rBot, 8, 4, 1, true]} />
          <meshStandardMaterial
            color={t.red ? '#c9332b' : '#eef1f4'}
            wireframe
            roughness={0.5}
          />
        </mesh>
      ))}
    </group>
  );
}

/**
 * Architectural campus terrain, internal paved roads, horizontal solar-panel covered walkways,
 * instanced tropical canopy trees, palm clusters, and context landmarks (EV-004).
 */
export function CampusEnvironment() {
  const layers = useCampusStore((s) => s.layers);

  const boundaryGeometry = useMemo(() => {
    const pts = [
      new THREE.Vector3(-62, 0.08, -38),
      new THREE.Vector3(106, 0.08, -38),
      new THREE.Vector3(106, 0.08, 102),
      new THREE.Vector3(-62, 0.08, 102),
      new THREE.Vector3(-62, 0.08, -38),
    ];
    return new THREE.BufferGeometry().setFromPoints(pts);
  }, []);

  useEffect(() => {
    return () => {
      boundaryGeometry.dispose();
    };
  }, [boundaryGeometry]);

  return (
    <>
      {/* TERRAIN GROUP */}
      <group name="terrain">
        {/* Surrounding neutral architectural context plane */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[22, -0.09, 32]} receiveShadow>
          <planeGeometry args={[520, 520]} />
          <meshStandardMaterial color="#cfd7df" roughness={0.96} metalness={0} />
        </mesh>

        {/* Provisional campus grounds pad */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[22, 0, 32]} receiveShadow>
          <planeGeometry args={[168, 140]} />
          <meshStandardMaterial color="#b4c89e" roughness={0.95} metalness={0} />
        </mesh>

        {/* Subtle 5-meter architectural scale grid */}
        <gridHelper
          args={[170, 34, '#8da184', '#a1b693']}
          position={[22, 0.012, 32]}
        />

        {/* Provisional boundary perimeter */}
        <lineLoop geometry={boundaryGeometry}>
          <lineBasicMaterial color="#9b1c2e" transparent opacity={0.4} />
        </lineLoop>

        <NorthwestTelecomTower />
      </group>

      {/* VISUAL WALKWAYS, ROADS & HORIZONTAL SOLAR CANOPIES */}
      {layers.walkways && (
        <group name="walkways">
          {PROVISIONAL_VISUAL_WALKWAYS.map((strip) => (
            <group
              key={strip.id}
              position={[strip.position.x, strip.position.y, strip.position.z]}
              rotation={[0, strip.rotationYRad, 0]}
            >
              <mesh receiveShadow>
                <boxGeometry args={[strip.size.width, 0.06, strip.size.depth]} />
                <meshStandardMaterial
                  color={strip.surface === 'asphalt' ? '#4a5058' : '#dadfe5'}
                  roughness={0.88}
                  metalness={0.02}
                />
              </mesh>
              <mesh position={[0, -0.015, 0]} receiveShadow>
                <boxGeometry
                  args={[strip.size.width + 0.35, 0.04, strip.size.depth + 0.35]}
                />
                <meshStandardMaterial color="#aeb7c2" roughness={0.9} metalness={0.02} />
              </mesh>
            </group>
          ))}
        </group>
      )}

      {/* VEGETATION GROUP (GPU-Instanced Tropical Canopy Trees + Palms + Planting Beds) */}
      {layers.vegetation && (
        <group name="vegetation">
          {PROVISIONAL_PLANTING_BEDS.map((bed) => (
            <group
              key={bed.id}
              position={[bed.position.x, bed.position.y, bed.position.z]}
              rotation={[0, bed.rotationYRad, 0]}
            >
              <mesh receiveShadow castShadow>
                <boxGeometry args={[bed.size.width, 0.28, bed.size.depth]} />
                <meshStandardMaterial color="#c9cfd6" roughness={0.85} />
              </mesh>
              <mesh position={[0, 0.22, 0]} receiveShadow castShadow>
                <boxGeometry
                  args={[bed.size.width - 0.45, 0.24, bed.size.depth - 0.45]}
                />
                <meshStandardMaterial color="#4e8243" roughness={0.86} />
              </mesh>
            </group>
          ))}

          <InstancedPalms />
          <InstancedCanopyTrees />
        </group>
      )}
    </>
  );
}
