import * as THREE from 'three';

/**
 * Safely detects WebGL rendering capability without throwing in headless or restricted browsers.
 */
export function detectWebGLSupport(): boolean {
  if (typeof window === 'undefined' || typeof document === 'undefined') {
    return false;
  }
  try {
    const canvas = document.createElement('canvas');
    const gl =
      canvas.getContext('webgl2', { failIfMajorPerformanceCaveat: false }) ||
      canvas.getContext('webgl', { failIfMajorPerformanceCaveat: false });
    return Boolean(gl);
  } catch {
    return false;
  }
}

/**
 * Recursively disposes GPU geometries, materials, and textures on an unloaded Object3D.
 * Prevents WebGL memory leaks when switching buildings or lazy-loaded interior floors.
 */
export function disposeObject3D(root: THREE.Object3D | null): void {
  if (!root) return;

  root.traverse((obj) => {
    if (obj instanceof THREE.Mesh || obj instanceof THREE.InstancedMesh || obj instanceof THREE.Line) {
      if (obj.geometry) {
        obj.geometry.dispose();
      }
      const materials = Array.isArray(obj.material) ? obj.material : [obj.material];
      for (const material of materials) {
        if (!material) continue;
        for (const value of Object.values(material)) {
          if (value instanceof THREE.Texture) {
            value.dispose();
          }
        }
        material.dispose();
      }
    }
  });
}
