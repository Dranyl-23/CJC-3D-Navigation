import { useEffect, useMemo, useRef } from 'react';
import * as THREE from 'three';
import {
  PROVISIONAL_PALM_PLACEMENTS,
  PROVISIONAL_PLANTING_BEDS,
  PROVISIONAL_VISUAL_WALKWAYS,
} from '../campus-data/provisionalCampus';
import { useCampusStore } from '../state/useCampusStore';

/**
 * GPU-instanced tropical palm trees supporting the EV-003 landscaping direction
 * while minimizing draw calls for mid-range mobile devices.
 */
function InstancedPalms() {
  const trunkRef = useRef<THREE.InstancedMesh>(null);
  const crownRef = useRef<THREE.InstancedMesh>(null);
  const frondCountPerPalm = 6;
  const totalFronds = PROVISIONAL_PALM_PLACEMENTS.length * frondCountPerPalm;
  const frondRef = useRef<THREE.InstancedMesh>(null);

  const geometries = useMemo(() => {
    const trunk = new THREE.CylinderGeometry(0.14, 0.24, 5.4, 7);
    const crown = new THREE.SphereGeometry(0.48, 8, 6);
    const frond = new THREE.ConeGeometry(0.42, 2.35, 5);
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
      color: '#4e7d4a',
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

        // Trunk
        dummy.position.set(palm.position.x, 2.7 * s, palm.position.z);
        dummy.rotation.set(0.03, palm.rotationYRad, 0.02);
        dummy.scale.set(s, s, s);
        dummy.updateMatrix();
        trunkRef.current?.setMatrixAt(idx, dummy.matrix);

        // Crown core
        dummy.position.set(palm.position.x, 5.35 * s, palm.position.z);
        dummy.rotation.set(0, palm.rotationYRad, 0);
        dummy.scale.set(s, s * 0.75, s);
        dummy.updateMatrix();
        crownRef.current?.setMatrixAt(idx, dummy.matrix);

        // Radiating palm fronds
        for (let f = 0; f < frondCountPerPalm; f++) {
          const angle = palm.rotationYRad + (f / frondCountPerPalm) * Math.PI * 2;
          const radius = 1.05 * s;
          dummy.position.set(
            palm.position.x + Math.cos(angle) * radius,
            5.35 * s,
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
        args={[geometries.trunk, materials.trunk, PROVISIONAL_PALM_PLACEMENTS.length]}
        castShadow
        receiveShadow
      />
      <instancedMesh
        ref={crownRef}
        args={[geometries.crown, materials.foliage, PROVISIONAL_PALM_PLACEMENTS.length]}
        castShadow
      />
      <instancedMesh
        ref={frondRef}
        args={[geometries.frond, materials.foliage, totalFronds]}
        castShadow
      />
    </group>
  );
}

/**
 * Architectural site ground, provisional boundary outline, visual walkways, and vegetation.
 * Organized into clean scene groups per 3d-development/threejs-engineering.md.
 */
export function CampusEnvironment() {
  const layers = useCampusStore((s) => s.layers);

  const boundaryGeometry = useMemo(() => {
    const pts = [
      new THREE.Vector3(-64, 0.08, -42),
      new THREE.Vector3(92, 0.08, -42),
      new THREE.Vector3(92, 0.08, 44),
      new THREE.Vector3(-64, 0.08, 44),
      new THREE.Vector3(-64, 0.08, -42),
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
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[14, -0.08, 0]} receiveShadow>
          <planeGeometry args={[420, 420]} />
          <meshStandardMaterial color="#cfd7df" roughness={0.96} metalness={0} />
        </mesh>

        {/* Provisional campus grounds pad */}
        <mesh rotation={[-Math.PI / 2, 0, 0]} position={[14, 0, 1]} receiveShadow>
          <planeGeometry args={[156, 86]} />
          <meshStandardMaterial color="#b9cba8" roughness={0.95} metalness={0} />
        </mesh>

        {/* Subtle 5-meter architectural scale grid */}
        <gridHelper
          args={[160, 32, '#8fa389', '#a6b899']}
          position={[14, 0.012, 1]}
        />

        {/* Provisional boundary perimeter (approximate site envelope) */}
        <lineLoop geometry={boundaryGeometry}>
          <lineBasicMaterial color="#9b1c2e" transparent opacity={0.45} />
        </lineLoop>
      </group>

      {/* VISUAL WALKWAYS GROUP (clearly non-navigable visual context until Phase 4) */}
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
                <meshStandardMaterial color="#d8dde3" roughness={0.88} metalness={0.02} />
              </mesh>
              {/* Subtle concrete border trim */}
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

      {/* VEGETATION GROUP */}
      {layers.vegetation && (
        <group name="vegetation">
          {PROVISIONAL_PLANTING_BEDS.map((bed) => (
            <group
              key={bed.id}
              position={[bed.position.x, bed.position.y, bed.position.z]}
              rotation={[0, bed.rotationYRad, 0]}
            >
              {/* Low masonry curb */}
              <mesh receiveShadow castShadow>
                <boxGeometry args={[bed.size.width, 0.28, bed.size.depth]} />
                <meshStandardMaterial color="#c9cfd6" roughness={0.85} />
              </mesh>
              {/* Landscaped foliage massing */}
              <mesh position={[0, 0.22, 0]} receiveShadow castShadow>
                <boxGeometry
                  args={[bed.size.width - 0.45, 0.24, bed.size.depth - 0.45]}
                />
                <meshStandardMaterial color="#5c8a53" roughness={0.86} />
              </mesh>
            </group>
          ))}

          <InstancedPalms />
        </group>
      )}
    </>
  );
}
