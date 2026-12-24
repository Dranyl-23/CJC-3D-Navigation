/**
 * Calm daylight architectural lighting rig (3d-development/environment-design.md).
 * Prioritizes architectural readability and mobile GPU efficiency over heavy post-processing.
 */
export function CampusLighting() {
  return (
    <>
      <color attach="background" args={['#dde8f3']} />
      <fog attach="fog" args={['#e5edf5', 220, 480]} />

      <hemisphereLight args={['#f4f8ff', '#8ea18a', 0.9]} />

      <directionalLight
        position={[75, 95, 70]}
        intensity={1.55}
        color="#fff8ee"
        castShadow
        shadow-mapSize-width={2048}
        shadow-mapSize-height={2048}
        shadow-camera-near={10}
        shadow-camera-far={340}
        shadow-camera-left={-130}
        shadow-camera-right={130}
        shadow-camera-top={130}
        shadow-camera-bottom={-130}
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
