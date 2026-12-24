import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { useCampusStore } from '../state/useCampusStore';

/**
 * 3D Navigation Route Polyline Overlay mounted inside <group name="navigation" />.
 * Renders straight-segment elevated walkway ribbons (never cutting corners through buildings),
 * joint spheres, and Start / Destination architectural beacons.
 * Distinguishes provisional preview routes (amber) from verified routes (campus crimson).
 */
export function SceneRouteOverlay() {
  const routeResult = useCampusStore((s) => s.routeResult);

  const activeRoute = routeResult?.ok ? routeResult : null;
  const isProvisional = activeRoute?.confidenceSummary.containsProvisional ?? false;

  const segments = useMemo(() => {
    if (!activeRoute || activeRoute.polylineLocalM.length < 2) return [];
    const pts = activeRoute.polylineLocalM;
    const result: Array<{
      mid: [number, number, number];
      length: number;
      quaternion: THREE.Quaternion;
    }> = [];

    const up = new THREE.Vector3(0, 1, 0);

    for (let i = 0; i < pts.length - 1; i++) {
      const a = new THREE.Vector3(pts[i].x, pts[i].y + 0.45, pts[i].z);
      const b = new THREE.Vector3(pts[i + 1].x, pts[i + 1].y + 0.45, pts[i + 1].z);
      const dir = new THREE.Vector3().subVectors(b, a);
      const length = dir.length();
      if (length < 0.05) continue;

      const mid = new THREE.Vector3().addVectors(a, b).multiplyScalar(0.5);
      const quat = new THREE.Quaternion().setFromUnitVectors(up, dir.clone().normalize());
      result.push({
        mid: [mid.x, mid.y, mid.z],
        length,
        quaternion: quat,
      });
    }
    return result;
  }, [activeRoute]);

  const materials = useMemo(() => {
    const ribbonColor = isProvisional ? '#d97706' : '#b91c2e';
    const ribbonEmissive = isProvisional ? '#f59e0b' : '#dc2626';
    const ribbon = new THREE.MeshStandardMaterial({
      color: ribbonColor,
      emissive: ribbonEmissive,
      emissiveIntensity: 0.45,
      roughness: 0.35,
      metalness: 0.1,
    });
    const originPin = new THREE.MeshStandardMaterial({
      color: '#059669',
      emissive: '#10b981',
      emissiveIntensity: 0.4,
      roughness: 0.35,
    });
    const destPin = new THREE.MeshStandardMaterial({
      color: '#b91c2e',
      emissive: '#ef4444',
      emissiveIntensity: 0.5,
      roughness: 0.35,
    });
    const whiteRing = new THREE.MeshStandardMaterial({
      color: '#ffffff',
      roughness: 0.4,
    });
    return { ribbon, originPin, destPin, whiteRing };
  }, [isProvisional]);

  useEffect(() => {
    return () => {
      Object.values(materials).forEach((m) => m.dispose());
    };
  }, [materials]);

  if (!activeRoute || activeRoute.polylineLocalM.length < 2) {
    return null;
  }

  const startPt = activeRoute.polylineLocalM[0];
  const endPt = activeRoute.polylineLocalM[activeRoute.polylineLocalM.length - 1];

  return (
    <group name="active-route-overlay">
      {/* Elevated segment tubes tracking exact walkable graph edges */}
      {segments.map((seg, idx) => (
        <mesh
          key={`route-seg-${idx}`}
          position={seg.mid}
          quaternion={seg.quaternion}
          material={materials.ribbon}
          castShadow
        >
          <cylinderGeometry args={[0.38, 0.38, seg.length, 10]} />
        </mesh>
      ))}

      {/* Smooth spherical corner joints at every graph node */}
      {activeRoute.polylineLocalM.map((pt, idx) => (
        <mesh
          key={`route-jct-${idx}`}
          position={[pt.x, pt.y + 0.45, pt.z]}
          material={materials.ribbon}
        >
          <sphereGeometry args={[0.46, 10, 10]} />
        </mesh>
      ))}

      {/* Origin Beacon (Emerald) */}
      <group position={[startPt.x, startPt.y + 0.5, startPt.z]}>
        <mesh position={[0, 1.8, 0]} material={materials.originPin} castShadow>
          <cylinderGeometry args={[0.14, 0.14, 3.6, 8]} />
        </mesh>
        <mesh position={[0, 3.8, 0]} material={materials.originPin} castShadow>
          <sphereGeometry args={[0.95, 16, 16]} />
        </mesh>
        <mesh position={[0, -0.35, 0]} rotation={[-Math.PI / 2, 0, 0]} material={materials.whiteRing}>
          <ringGeometry args={[1.1, 1.55, 24]} />
        </mesh>
      </group>

      {/* Destination Beacon (Campus Crimson) */}
      <group position={[endPt.x, endPt.y + 0.5, endPt.z]}>
        <mesh position={[0, 2.2, 0]} material={materials.destPin} castShadow>
          <cylinderGeometry args={[0.16, 0.16, 4.4, 8]} />
        </mesh>
        <mesh position={[0, 4.8, 0]} rotation={[Math.PI, 0, 0]} material={materials.destPin} castShadow>
          <coneGeometry args={[1.1, 2.1, 16]} />
        </mesh>
        <mesh position={[0, -0.35, 0]} rotation={[-Math.PI / 2, 0, 0]} material={materials.destPin}>
          <ringGeometry args={[1.35, 1.95, 24]} />
        </mesh>
      </group>
    </group>
  );
}
