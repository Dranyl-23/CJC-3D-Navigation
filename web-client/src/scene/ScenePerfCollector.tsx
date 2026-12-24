import { useFrame, useThree } from '@react-three/fiber';
import { useRef } from 'react';

interface ScenePerfCollectorProps {
  enabled: boolean;
  hudRef: React.RefObject<HTMLDivElement | null>;
}

/**
 * Zero-rerender GPU telemetry sampler (quality/performance.md).
 * Updates the QA HUD DOM node at 2Hz only when explicitly enabled.
 */
export function ScenePerfCollector({ enabled, hudRef }: ScenePerfCollectorProps) {
  const { gl } = useThree();
  const frameCountRef = useRef(0);
  const lastSampleRef = useRef(performance.now());

  useFrame(() => {
    if (!enabled || !hudRef.current) return;

    frameCountRef.current += 1;
    const now = performance.now();
    const elapsed = now - lastSampleRef.current;

    if (elapsed >= 500) {
      const fps = Math.round((frameCountRef.current * 1000) / elapsed);
      const { calls, triangles } = gl.info.render;
      const { geometries, textures } = gl.info.memory;
      hudRef.current.textContent = `FPS: ${fps} · Draw Calls: ${calls} · Tris: ${triangles.toLocaleString()} · Geoms: ${geometries} · Tex: ${textures}`;
      frameCountRef.current = 0;
      lastSampleRef.current = now;
    }
  });

  return null;
}
