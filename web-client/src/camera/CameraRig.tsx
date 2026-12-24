import { OrbitControls } from '@react-three/drei';
import { useFrame, useThree } from '@react-three/fiber';
import gsap from 'gsap';
import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import type { OrbitControls as OrbitControlsImpl } from 'three-stdlib';
import { OVERVIEW_CAMERA_POSE } from './presets';
import { useCampusStore } from '../state/useCampusStore';

interface CameraRigProps {
  compassNeedleRef?: React.RefObject<HTMLDivElement | null>;
}

/**
 * Interactive camera controller with sensible orbit/pan/zoom bounds,
 * interruptible GSAP transitions, reduced-motion snap, and zero-rerender compass updates.
 */
export function CameraRig({ compassNeedleRef }: CameraRigProps) {
  const controlsRef = useRef<OrbitControlsImpl>(null);
  const activeTimelineRef = useRef<gsap.core.Timeline | null>(null);
  const { camera, gl } = useThree();

  const cameraCommand = useCampusStore((s) => s.cameraCommand);
  const reducedMotion = useCampusStore((s) => s.reducedMotion);

  const killActiveTransition = () => {
    if (activeTimelineRef.current) {
      activeTimelineRef.current.kill();
      activeTimelineRef.current = null;
    }
  };

  // Set initial overview target once
  useEffect(() => {
    camera.position.set(
      OVERVIEW_CAMERA_POSE.position.x,
      OVERVIEW_CAMERA_POSE.position.y,
      OVERVIEW_CAMERA_POSE.position.z,
    );
    if (controlsRef.current) {
      controlsRef.current.target.set(
        OVERVIEW_CAMERA_POSE.target.x,
        OVERVIEW_CAMERA_POSE.target.y,
        OVERVIEW_CAMERA_POSE.target.z,
      );
      controlsRef.current.update();
    }
  }, [camera]);

  // Interrupt camera transition immediately on any user interaction
  useEffect(() => {
    const domElement = gl.domElement;
    const handleInterrupt = () => killActiveTransition();

    domElement.addEventListener('pointerdown', handleInterrupt, { passive: true });
    domElement.addEventListener('wheel', handleInterrupt, { passive: true });
    domElement.addEventListener('touchstart', handleInterrupt, { passive: true });

    return () => {
      domElement.removeEventListener('pointerdown', handleInterrupt);
      domElement.removeEventListener('wheel', handleInterrupt);
      domElement.removeEventListener('touchstart', handleInterrupt);
      killActiveTransition();
    };
  }, [gl.domElement]);

  // Execute camera preset / zoom commands
  useEffect(() => {
    if (!cameraCommand || !controlsRef.current) return;
    const controls = controlsRef.current;

    killActiveTransition();

    if (cameraCommand.kind === 'zoom_in' || cameraCommand.kind === 'zoom_out') {
      const direction = new THREE.Vector3().subVectors(
        camera.position,
        controls.target,
      );
      const factor = cameraCommand.kind === 'zoom_in' ? 0.78 : 1.28;
      const nextDist = THREE.MathUtils.clamp(
        direction.length() * factor,
        12,
        260,
      );
      direction.setLength(nextDist);
      const nextPos = controls.target.clone().add(direction);

      if (reducedMotion) {
        camera.position.copy(nextPos);
        controls.update();
      } else {
        const tl = gsap.timeline();
        tl.to(camera.position, {
          x: nextPos.x,
          y: nextPos.y,
          z: nextPos.z,
          duration: 0.4,
          ease: 'power2.out',
          onUpdate: () => controls.update(),
        });
        activeTimelineRef.current = tl;
      }
      return;
    }

    if (!cameraCommand.pose) return;
    const { position, target } = cameraCommand.pose;

    if (reducedMotion) {
      camera.position.set(position.x, position.y, position.z);
      controls.target.set(target.x, target.y, target.z);
      controls.update();
      return;
    }

    const tl = gsap.timeline();
    tl.to(
      camera.position,
      {
        x: position.x,
        y: position.y,
        z: position.z,
        duration: 0.85,
        ease: 'power3.inOut',
      },
      0,
    ).to(
      controls.target,
      {
        x: target.x,
        y: target.y,
        z: target.z,
        duration: 0.85,
        ease: 'power3.inOut',
        onUpdate: () => controls.update(),
      },
      0,
    );

    activeTimelineRef.current = tl;
  }, [camera, cameraCommand, reducedMotion]);

  // Keep compass UI rotated without triggering React tree re-renders
  useFrame(() => {
    if (!compassNeedleRef?.current || !controlsRef.current) return;
    const azimuthRad = controlsRef.current.getAzimuthalAngle();
    const deg = THREE.MathUtils.radToDeg(azimuthRad);
    compassNeedleRef.current.style.transform = `rotate(${deg.toFixed(1)}deg)`;
  });

  return (
    <OrbitControls
      ref={controlsRef}
      makeDefault
      enableDamping={!reducedMotion}
      dampingFactor={0.07}
      minDistance={12}
      maxDistance={260}
      maxPolarAngle={Math.PI / 2.12}
      minPolarAngle={0.18}
      screenSpacePanning={false}
    />
  );
}
