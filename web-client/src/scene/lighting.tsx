/**
 * Calm daylight architectural lighting rig (3d-development/environment-design.md).
 * Prioritizes architectural readability and mobile GPU efficiency over heavy post-processing.
 */
export function CampusLighting() {
  return (
    <>
      <color attach="background" args={['#dde8f3']} />
      <fog attach="fog" args={['#e5edf5', 140, 310]} />

      <hemisphereLight args={['#f4f8ff', '#8ea18a', 0.88]} />

      <directionalLight
        position={[52, 68, 46]}
        intensity={1.55}
        color="#fff8ee"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={10}
        shadow-camera-far={220}
        shadow-camera-left={-95}
        shadow-camera-right={95}
        shadow-camera-top={95}
        shadow-camera-bottom={-95}
        shadow-bias={-0.0004}
      />

      <directionalLight
        position={[-34, 24, -28]}
        intensity={0.38}
        color="#d7e6f7"
      />
    </>
  );
}
