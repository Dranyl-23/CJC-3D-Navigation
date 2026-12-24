import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import { createAerialCampusTextures } from './architecturalTextures';

interface SharedModelProps {
  isSelected: boolean;
  isHovered: boolean;
}

function useAerialCampusMaterials(isSelected: boolean, isHovered: boolean) {
  const textures = useMemo(() => createAerialCampusTextures(), []);

  useEffect(() => {
    return () => {
      textures.dispose();
    };
  }, [textures]);

  const mats = useMemo(() => {
    const whiteWall = new THREE.MeshStandardMaterial({
      color: '#f2f3f0',
      roughness: 0.78,
      metalness: 0.02,
      emissive: '#000000',
      emissiveIntensity: 0,
    });
    const warmConcrete = new THREE.MeshStandardMaterial({
      color: '#d9dde2',
      roughness: 0.88,
      metalness: 0.02,
    });
    const crimsonAccent = new THREE.MeshStandardMaterial({
      color: '#c02035',
      roughness: 0.46,
      metalness: 0.14,
    });
    const crimsonRoof = new THREE.MeshStandardMaterial({
      color: textures.crimsonRibbedRoof ? '#ffffff' : '#b42c37',
      map: textures.crimsonRibbedRoof ?? undefined,
      roughness: 0.52,
      metalness: 0.22,
    });
    const terracottaRoof = new THREE.MeshStandardMaterial({
      color: textures.terracottaRoof ? '#ffffff' : '#d97736',
      map: textures.terracottaRoof ?? undefined,
      roughness: 0.54,
      metalness: 0.18,
    });
    const silverVault = new THREE.MeshStandardMaterial({
      color: textures.silverVaultRoof ? '#ffffff' : '#b4c3d4',
      map: textures.silverVaultRoof ?? undefined,
      roughness: 0.36,
      metalness: 0.52,
      side: THREE.DoubleSide,
    });
    const solarPanel = new THREE.MeshStandardMaterial({
      color: textures.solarPanel ? '#ffffff' : '#14315c',
      map: textures.solarPanel ?? undefined,
      roughness: 0.24,
      metalness: 0.48,
    });
    const courtFloor = new THREE.MeshStandardMaterial({
      color: textures.courtFloor ? '#ffffff' : '#eab308',
      map: textures.courtFloor ?? undefined,
      roughness: 0.72,
    });
    const dtvetSign = new THREE.MeshStandardMaterial({
      color: textures.dtvetSign ? '#ffffff' : '#b91c2e',
      map: textures.dtvetSign ?? undefined,
      roughness: 0.45,
      metalness: 0.15,
    });
    const darkWindow = new THREE.MeshStandardMaterial({
      color: '#1e2c3b',
      roughness: 0.24,
      metalness: 0.45,
    });
    const steelTruss = new THREE.MeshStandardMaterial({
      color: '#64748b',
      roughness: 0.44,
      metalness: 0.72,
    });
    const orangeAccent = new THREE.MeshStandardMaterial({
      color: '#ea580c',
      roughness: 0.55,
    });
    const blueAccent = new THREE.MeshStandardMaterial({
      color: '#1d4ed8',
      roughness: 0.55,
    });
    const flatRoofLight = new THREE.MeshStandardMaterial({
      color: '#e6e4dc',
      roughness: 0.85,
    });

    return {
      whiteWall,
      warmConcrete,
      crimsonAccent,
      crimsonRoof,
      terracottaRoof,
      silverVault,
      solarPanel,
      courtFloor,
      dtvetSign,
      darkWindow,
      steelTruss,
      orangeAccent,
      blueAccent,
      flatRoofLight,
    };
  }, [textures]);

  useEffect(() => {
    mats.whiteWall.emissive.set(
      isSelected ? '#9b1c2e' : isHovered ? '#64748b' : '#000000',
    );
    mats.whiteWall.emissiveIntensity = isSelected ? 0.12 : isHovered ? 0.05 : 0;
  }, [isHovered, isSelected, mats]);

  useEffect(() => {
    return () => {
      Object.values(mats).forEach((m) => m.dispose());
    };
  }, [mats]);

  return mats;
}

/**
 * 0. Computer Laboratory (Owner-Confirmed — EV-004).
 * Continuous east-west laboratory building running directly south of Norbert's front drive,
 * facing the Covered Basketball Court on its south side and connecting seamlessly to both
 * the Covered Court and the east Gabled Solar Annex (zero gap).
 */
export function ComputerLabModel({ isSelected, isHovered }: SharedModelProps) {
  const mats = useAerialCampusMaterials(isSelected, isHovered);

  return (
    <group name="computer-lab-assembly">
      {/* Continuous raised concrete foundation plinth extending slightly east to meet central drive */}
      <mesh position={[0.25, 0.2, 0.2]} material={mats.warmConcrete} receiveShadow>
        <boxGeometry args={[38.3, 0.4, 6.8]} />
      </mesh>
      {/* Main enclosed white laboratory shell (recessed 2.8m on east end to form covered entrance/exit passageway) */}
      <mesh position={[-1.4, 2.4, 0]} material={mats.whiteWall} castShadow receiveShadow>
        <boxGeometry args={[34.4, 4.4, 5.8]} />
      </mesh>

      {/* East Covered Entrance / Exit Passageway Vestibule (x = +15.8 to +18.6 local, facing Central Drive) */}
      <group name="computer-lab-east-passageway">
        {/* North & south framing return walls of the covered passageway */}
        <mesh position={[17.2, 2.4, -2.55]} material={mats.whiteWall} castShadow receiveShadow>
          <boxGeometry args={[2.8, 4.4, 0.7]} />
        </mesh>
        <mesh position={[17.2, 2.4, 2.55]} material={mats.whiteWall} castShadow receiveShadow>
          <boxGeometry args={[2.8, 4.4, 0.7]} />
        </mesh>
        {/* Overhead passageway header beam & crimson entrance trim */}
        <mesh position={[17.2, 4.05, 0]} material={mats.whiteWall} castShadow>
          <boxGeometry args={[2.8, 1.1, 4.4]} />
        </mesh>
        <mesh position={[18.62, 4.18, 0]} material={mats.crimsonAccent} castShadow>
          <boxGeometry args={[0.16, 0.68, 5.84]} />
        </mesh>
        {/* Shaded recessed passageway walkway floor & entry apron step */}
        <mesh position={[17.6, 0.24, 0]} material={mats.warmConcrete} receiveShadow>
          <boxGeometry args={[3.8, 0.48, 4.4]} />
        </mesh>
        <mesh position={[19.7, 0.12, 0]} material={mats.warmConcrete} receiveShadow>
          <boxGeometry args={[0.7, 0.24, 4.4]} />
        </mesh>
        {/* Recessed dark interior hallway & glazed double entrance/exit doors at back of vestibule */}
        <mesh position={[15.86, 1.8, 0]} material={mats.darkWindow}>
          <boxGeometry args={[0.16, 2.9, 3.2]} />
        </mesh>
        {/* Crisp vertical aluminum frame mullions on the double entrance/exit doors */}
        {[-1.55, 0, 1.55].map((dz) => (
          <mesh key={`clab-epost-${dz}`} position={[15.96, 1.8, dz]} material={mats.steelTruss}>
            <boxGeometry args={[0.08, 2.9, 0.08]} />
          </mesh>
        ))}
        {/* Horizontal door transom bar */}
        <mesh position={[15.96, 2.75, 0]} material={mats.steelTruss}>
          <boxGeometry args={[0.08, 0.08, 3.2]} />
        </mesh>
        {/* Flanking east entrance structural pilasters */}
        <mesh position={[18.55, 2.1, -2.15]} material={mats.steelTruss} castShadow>
          <boxGeometry args={[0.24, 3.6, 0.24]} />
        </mesh>
        <mesh position={[18.55, 2.1, 2.15]} material={mats.steelTruss} castShadow>
          <boxGeometry args={[0.24, 3.6, 0.24]} />
        </mesh>
      </group>

      {/* Subtle crimson architectural accent band along north road-facing facade */}
      <mesh position={[0, 4.35, -2.94]} material={mats.crimsonAccent}>
        <boxGeometry args={[37.3, 0.45, 0.12]} />
      </mesh>
      {/* North facade windows facing Norbert Building front drive */}
      {[-14.5, -9.0, -3.5, 2.0, 7.5, 12.6].map((wx) => (
        <mesh key={`clab-nw-${wx}`} position={[wx, 2.55, -2.94]} material={mats.darkWindow}>
          <boxGeometry args={[3.8, 1.45, 0.14]} />
        </mesh>
      ))}
      {/* South facade laboratory windows & entry doors facing directly onto the Basketball Court */}
      {[-14.2, -9.2, -3.6, 2.4].map((wx) => (
        <mesh key={`clab-sw-${wx}`} position={[wx, 2.55, 2.94]} material={mats.darkWindow}>
          <boxGeometry args={[3.6, 1.5, 0.14]} />
        </mesh>
      ))}
      {/* Court-facing glazed laboratory entrance doors */}
      {[-6.4, -0.6].map((dx) => (
        <mesh key={`clab-door-${dx}`} position={[dx, 1.55, 2.96]} material={mats.darkWindow}>
          <boxGeometry args={[1.6, 2.4, 0.14]} />
        </mesh>
      ))}
      {/* Continuous sloped metal roof + unbroken blue photovoltaic solar array across entire wing (sheltering passageway) */}
      <mesh
        position={[0.1, 4.88, 0]}
        rotation={[0.14, 0, 0]}
        material={mats.flatRoofLight}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[38.2, 0.22, 6.8]} />
      </mesh>
      <mesh
        position={[0.1, 5.04, 0]}
        rotation={[0.14, 0, 0]}
        material={mats.solarPanel}
      >
        <boxGeometry args={[37.4, 0.09, 5.9]} />
      </mesh>

      {(isSelected || isHovered) && (
        <mesh position={[0, 0.08, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[19.8, 20.5, 48]} />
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

/**
 * 1. Silver Barrel-Vaulted Covered Basketball Court (Provisional — EV-004).
 * Curved metallic silver-blue arch roof connecting flush against the Computer Laboratory
 * on its north side and exposing the colorful yellow/blue/red/orange court in front.
 */
export function CoveredCourtModel({ isSelected, isHovered }: SharedModelProps) {
  const mats = useAerialCampusMaterials(isSelected, isHovered);

  const archGeometry = useMemo(() => {
    // Half-cylinder barrel vault arching over +Y from x=-9.3 to x=+9.3, overlapping north into Computer Lab
    const g = new THREE.CylinderGeometry(
      9.3,
      9.3,
      23.5,
      28,
      1,
      true,
      Math.PI / 2,
      Math.PI,
    );
    g.rotateX(Math.PI / 2);
    return g;
  }, []);

  useEffect(() => {
    return () => {
      archGeometry.dispose();
    };
  }, [archGeometry]);

  return (
    <group name="covered-court-assembly">
      {/* Concrete court plinth flush with Computer Laboratory south wall (z = -9.8 local -> z = 24.2 world) */}
      <mesh position={[0, 0.2, 1.2]} material={mats.warmConcrete} receiveShadow>
        <boxGeometry args={[19.2, 0.4, 25.6]} />
      </mesh>
      {/* Colorful painted basketball court surface */}
      <mesh position={[0, 0.42, 2.2]} rotation={[-Math.PI / 2, 0, 0]} material={mats.courtFloor} receiveShadow>
        <planeGeometry args={[17.4, 22.8]} />
      </mesh>

      {/* Side columns supporting barrel-vault eaves */}
      {[-9.5, -4.5, 0.5, 5.5, 10.5].map((zPos) => (
        <group key={`court-col-${zPos}`}>
          <mesh position={[-9.0, 3.0, zPos]} material={mats.steelTruss} castShadow>
            <boxGeometry args={[0.38, 5.8, 0.38]} />
          </mesh>
          <mesh position={[9.0, 3.0, zPos]} material={mats.steelTruss} castShadow>
            <boxGeometry args={[0.38, 5.8, 0.38]} />
          </mesh>
        </group>
      ))}

      {/* Side eave fascia beams */}
      <mesh position={[-9.0, 5.8, -0.8]} material={mats.whiteWall}>
        <boxGeometry args={[0.45, 0.65, 24.0]} />
      </mesh>
      <mesh position={[9.0, 5.8, -0.8]} material={mats.whiteWall}>
        <boxGeometry args={[0.45, 0.65, 24.0]} />
      </mesh>

      {/* Metallic silver-blue curved barrel-vault roof connecting over the north Computer Lab interface */}
      <mesh
        position={[0, 5.65, -1.8]}
        scale={[1, 0.62, 1]}
        geometry={archGeometry}
        material={mats.silverVault}
        castShadow
        receiveShadow
      />

      {/* Colorful accent trim panels framing the court-facing gallery wall (flush to Computer Lab south wall) */}
      <mesh position={[-6.4, 1.35, -9.45]} material={mats.orangeAccent}>
        <boxGeometry args={[4.4, 1.8, 0.16]} />
      </mesh>
      <mesh position={[6.4, 1.35, -9.45]} material={mats.crimsonAccent}>
        <boxGeometry args={[4.4, 1.8, 0.16]} />
      </mesh>
      <mesh position={[0, 4.1, -9.45]} material={mats.blueAccent}>
        <boxGeometry args={[17.6, 1.2, 0.18]} />
      </mesh>
      {/* Basketball hoop backboards */}
      {[-8.4, 10.8].map((hz) => (
        <mesh key={`hoop-${hz}`} position={[0, 3.6, hz]} material={mats.whiteWall}>
          <boxGeometry args={[1.9, 1.15, 0.12]} />
        </mesh>
      ))}

      {(isSelected || isHovered) && (
        <mesh position={[0, 0.08, 1.2]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[16.8, 17.5, 48]} />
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

/**
 * 2. Gabled Solar-Roof Annex (Provisional — EV-004).
 * Joined seamlessly to the south face of the Computer Laboratory and the east flank
 * of the Covered Basketball Court (zero gaps), with 4 longitudinal blue solar arrays.
 */
export function SolarAnnexModel({ isSelected, isHovered }: SharedModelProps) {
  const mats = useAerialCampusMaterials(isSelected, isHovered);

  return (
    <group name="solar-annex-assembly">
      {/* Main building shell flush north against Computer Lab (z=-11.2 -> 23.8w) & west against Court (x=-7.8 -> -1.8w) */}
      <mesh position={[0, 2.6, 0]} material={mats.whiteWall} castShadow receiveShadow>
        <boxGeometry args={[15.4, 5.2, 22.4]} />
      </mesh>
      {/* Side windows along east drive facade */}
      {[-7.2, -2.4, 2.4, 7.2].map((wz) => (
        <mesh key={`anx-win-${wz}`} position={[7.76, 2.8, wz]} material={mats.darkWindow}>
          <boxGeometry args={[0.14, 1.5, 3.4]} />
        </mesh>
      ))}
      {/* Gabled light-metal roof slopes */}
      <mesh
        position={[-4.05, 6.25, 0]}
        rotation={[0, 0, 0.22]}
        material={mats.flatRoofLight}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[8.5, 0.24, 23.4]} />
      </mesh>
      <mesh
        position={[4.05, 6.25, 0]}
        rotation={[0, 0, -0.22]}
        material={mats.flatRoofLight}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[8.5, 0.24, 23.4]} />
      </mesh>
      {/* 4 Long Parallel Blue Solar Panel Arrays covering the pitched roof */}
      {[-5.4, -2.3].map((sx) => (
        <mesh
          key={`anx-sol-w-${sx}`}
          position={[sx, 6.08 + (sx + 5.4) * 0.22 + 0.14, 0]}
          rotation={[0, 0, 0.22]}
          material={mats.solarPanel}
        >
          <boxGeometry args={[2.5, 0.08, 21.8]} />
        </mesh>
      ))}
      {[2.3, 5.4].map((sx) => (
        <mesh
          key={`anx-sol-e-${sx}`}
          position={[sx, 6.76 - (sx - 2.3) * 0.22 + 0.14, 0]}
          rotation={[0, 0, -0.22]}
          material={mats.solarPanel}
        >
          <boxGeometry args={[2.5, 0.08, 21.8]} />
        </mesh>
      ))}
      {/* Small orange accent roof connector toward foreground pavilion (visible in EV-004) */}
      <mesh position={[-3.2, 4.4, 12.6]} material={mats.orangeAccent} castShadow>
        <boxGeometry args={[6.8, 0.35, 4.6]} />
      </mesh>

      {(isSelected || isHovered) && (
        <mesh position={[0, 0.08, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[14.4, 15.1, 48]} />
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

/**
 * 3. Large Octagonal / 12-Sided Radial Crimson Pavilion (Provisional — EV-004).
 * Dominant foreground landmark with radial crimson-red ribbed roof, bold red cylindrical
 * perimeter columns, concrete plaza base, and central steel roof lattice mast/truss.
 */
export function OctagonalPavilionModel({ isSelected, isHovered }: SharedModelProps) {
  const mats = useAerialCampusMaterials(isSelected, isHovered);

  const columnPositions = useMemo(() => {
    const pts: Array<[number, number]> = [];
    const count = 12;
    const radius = 18.6;
    for (let i = 0; i < count; i++) {
      const angle = (i / count) * Math.PI * 2;
      pts.push([Math.cos(angle) * radius, Math.sin(angle) * radius]);
    }
    return pts;
  }, []);

  return (
    <group name="octagonal-pavilion-assembly">
      {/* Raised 12-sided concrete pavilion floor */}
      <mesh position={[0, 0.35, 0]} material={mats.warmConcrete} receiveShadow>
        <cylinderGeometry args={[20.5, 21.0, 0.7, 12]} />
      </mesh>
      {/* Recessed semi-open perimeter wall & shaded interior core */}
      <mesh position={[0, 3.8, 0]} material={mats.darkWindow}>
        <cylinderGeometry args={[16.8, 16.8, 6.2, 12]} />
      </mesh>
      {/* 12 Bold Crimson-Red Cylindrical Perimeter Columns */}
      {columnPositions.map(([cx, cz], idx) => (
        <mesh
          key={`pav-col-${idx}`}
          position={[cx, 3.85, cz]}
          material={mats.crimsonAccent}
          castShadow
          receiveShadow
        >
          <cylinderGeometry args={[0.58, 0.62, 7.1, 12]} />
        </mesh>
      ))}
      {/* Continuous perimeter concrete ring beam under eaves */}
      <mesh position={[0, 7.25, 0]} material={mats.warmConcrete} castShadow>
        <cylinderGeometry args={[19.8, 19.6, 0.7, 12]} />
      </mesh>
      {/* Iconic 12-Sided Radial Crimson-Red Ribbed Roof */}
      <mesh position={[0, 11.2, 0]} material={mats.crimsonRoof} castShadow receiveShadow>
        <coneGeometry args={[22.8, 7.4, 12]} />
      </mesh>
      {/* Prominent light-steel roof lattice catwalk & central mast (EV-004 Image 1) */}
      <mesh
        position={[0.4, 12.6, 8.2]}
        rotation={[0.34, 0, 0]}
        material={mats.whiteWall}
        castShadow
      >
        <boxGeometry args={[1.4, 0.45, 19.8]} />
      </mesh>
      <mesh position={[0.4, 15.8, 0]} material={mats.whiteWall} castShadow>
        <cylinderGeometry args={[0.24, 0.36, 5.4, 8]} />
      </mesh>

      {(isSelected || isHovered) && (
        <mesh position={[0, 0.09, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[23.2, 24.0, 48]} />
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

/**
 * 4. DTVET Building (Owner-Confirmed Sign Visible in EV-004).
 * Crimson-red pitched roof topped with 2 parallel blue solar-panel strips,
 * white facade, and crimson entrance portico with crisp "DTVET" signage.
 */
export function DtvetBuildingModel({ isSelected, isHovered }: SharedModelProps) {
  const mats = useAerialCampusMaterials(isSelected, isHovered);

  return (
    <group name="dtvet-building-assembly">
      {/* Main white 2-level / tall single-storey workshop shell */}
      <mesh position={[0, 3.1, 0]} material={mats.whiteWall} castShadow receiveShadow>
        <boxGeometry args={[20.5, 6.2, 28.0]} />
      </mesh>
      {/* Front (south) & west facade windows */}
      {[-6.5, 0, 6.5].map((wx) => (
        <mesh key={`dtvet-fw-${wx}`} position={[wx, 3.4, 14.08]} material={mats.darkWindow}>
          <boxGeometry args={[4.4, 1.8, 0.14]} />
        </mesh>
      ))}
      {[-9.0, -3.0, 3.0, 9.0].map((wz) => (
        <mesh key={`dtvet-ww-${wz}`} position={[-10.32, 3.4, wz]} material={mats.darkWindow}>
          <boxGeometry args={[0.14, 1.8, 4.2]} />
        </mesh>
      ))}

      {/* Crimson Pitched Metal Roof */}
      <mesh
        position={[-5.5, 7.6, 0]}
        rotation={[0, 0, 0.25]}
        material={mats.crimsonRoof}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[12.2, 0.28, 30.2]} />
      </mesh>
      <mesh
        position={[5.5, 7.6, 0]}
        rotation={[0, 0, -0.25]}
        material={mats.crimsonRoof}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[12.2, 0.28, 30.2]} />
      </mesh>

      {/* Two Long Parallel Blue Solar Panel Strips along West/Main Roof Slope (EV-004) */}
      <mesh
        position={[-5.2, 7.82, -1.0]}
        rotation={[0, 0, 0.25]}
        material={mats.solarPanel}
      >
        <boxGeometry args={[2.7, 0.09, 25.5]} />
      </mesh>
      <mesh
        position={[-1.8, 8.65, -1.0]}
        rotation={[0, 0, 0.25]}
        material={mats.solarPanel}
      >
        <boxGeometry args={[2.7, 0.09, 25.5]} />
      </mesh>

      {/* Front Projecting Entrance Portico with Visible Crimson "DTVET" Sign */}
      <mesh position={[-2.5, 2.3, 15.6]} material={mats.whiteWall} castShadow receiveShadow>
        <boxGeometry args={[9.4, 4.6, 3.4]} />
      </mesh>
      <mesh position={[-2.5, 4.85, 15.8]} material={mats.crimsonAccent} castShadow>
        <boxGeometry args={[10.0, 1.45, 3.8]} />
      </mesh>
      <mesh position={[-2.5, 4.85, 17.74]} material={mats.dtvetSign}>
        <planeGeometry args={[7.4, 1.32]} />
      </mesh>
      <mesh position={[-2.5, 1.65, 17.34]} material={mats.darkWindow}>
        <boxGeometry args={[3.4, 2.6, 0.14]} />
      </mesh>

      {(isSelected || isHovered) && (
        <mesh position={[0, 0.08, 1.0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[18.8, 19.6, 48]} />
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

/**
 * 5. Flat-Roof White & Crimson-Fascia Solar Building (Provisional — EV-004 Image 2).
 */
export function EastSolarHallModel({ isSelected, isHovered }: SharedModelProps) {
  const mats = useAerialCampusMaterials(isSelected, isHovered);

  return (
    <group name="east-solar-hall-assembly">
      {/* Main 2-storey rectangular block */}
      <mesh position={[0, 3.4, 0]} material={mats.whiteWall} castShadow receiveShadow>
        <boxGeometry args={[26.0, 6.8, 14.5]} />
      </mesh>
      {/* Bold crimson-red top fascia border */}
      <mesh position={[0, 6.45, 0]} material={mats.crimsonAccent} castShadow>
        <boxGeometry args={[26.6, 1.1, 15.1]} />
      </mesh>
      {/* Light flat roof membrane */}
      <mesh position={[0, 7.04, 0]} material={mats.flatRoofLight} receiveShadow>
        <boxGeometry args={[25.8, 0.12, 14.3]} />
      </mesh>
      {/* 4 Long Parallel Rows of Blue Photovoltaic Solar Arrays on Flat Roof */}
      {[-4.8, -1.6, 1.6, 4.8].map((sz) => (
        <mesh
          key={`esh-sol-${sz}`}
          position={[0, 7.38, sz]}
          rotation={[0.18, 0, 0]}
          material={mats.solarPanel}
          castShadow
        >
          <boxGeometry args={[23.2, 0.08, 2.1]} />
        </mesh>
      ))}
      {/* Classroom windows along front & back */}
      {[-9, -3, 3, 9].map((wx) => (
        <group key={`esh-w-${wx}`}>
          <mesh position={[wx, 3.8, 7.32]} material={mats.darkWindow}>
            <boxGeometry args={[4.4, 1.6, 0.14]} />
          </mesh>
          <mesh position={[wx, 1.6, 7.32]} material={mats.darkWindow}>
            <boxGeometry args={[4.4, 1.5, 0.14]} />
          </mesh>
        </group>
      ))}
      {/* Attached lower white flat-roofed utility annex on southwest side (visible in EV-004 Image 2) */}
      <mesh position={[-16.8, 2.4, 2.2]} material={mats.warmConcrete} castShadow receiveShadow>
        <boxGeometry args={[8.4, 4.8, 10.6]} />
      </mesh>

      {(isSelected || isHovered) && (
        <mesh position={[-2, 0.08, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[18.5, 19.3, 48]} />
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

/**
 * 6. Long Linear Solar-Covered Crimson-Roofed Wing (Provisional — EV-004 Image 2 & EV-003).
 */
export function EastLinearWingModel({ isSelected, isHovered }: SharedModelProps) {
  const mats = useAerialCampusMaterials(isSelected, isHovered);

  return (
    <group name="east-linear-wing-assembly">
      <mesh position={[0, 2.2, 0]} material={mats.whiteWall} castShadow receiveShadow>
        <boxGeometry args={[46.0, 4.4, 9.6]} />
      </mesh>
      {/* Classroom window bays along front facade */}
      {[-18, -12, -6, 0, 6, 12, 18].map((wx) => (
        <mesh key={`elw-w-${wx}`} position={[wx, 2.35, 4.86]} material={mats.darkWindow}>
          <boxGeometry args={[4.1, 1.55, 0.14]} />
        </mesh>
      ))}
      {/* Crimson pitched roof */}
      <mesh
        position={[0, 5.2, 2.5]}
        rotation={[0.24, 0, 0]}
        material={mats.crimsonRoof}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[48.0, 0.24, 6.0]} />
      </mesh>
      <mesh
        position={[0, 5.2, -2.5]}
        rotation={[-0.24, 0, 0]}
        material={mats.crimsonRoof}
        castShadow
        receiveShadow
      >
        <boxGeometry args={[48.0, 0.24, 6.0]} />
      </mesh>
      {/* Continuous end-to-end blue photovoltaic solar arrays along the full wing */}
      <mesh
        position={[0, 5.42, 2.4]}
        rotation={[0.24, 0, 0]}
        material={mats.solarPanel}
      >
        <boxGeometry args={[45.0, 0.09, 3.8]} />
      </mesh>
      <mesh
        position={[0, 5.42, -2.4]}
        rotation={[-0.24, 0, 0]}
        material={mats.solarPanel}
      >
        <boxGeometry args={[45.0, 0.09, 3.8]} />
      </mesh>

      {(isSelected || isHovered) && (
        <mesh position={[0, 0.08, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[25.2, 26.0, 48]} />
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

/**
 * 7. Terracotta / Orange Hipped-Roof Solar Building (Provisional — EV-004 Image 2 Foreground).
 */
export function TerracottaPavilionModel({ isSelected, isHovered }: SharedModelProps) {
  const mats = useAerialCampusMaterials(isSelected, isHovered);

  return (
    <group name="terracotta-pavilion-assembly">
      <mesh position={[0, 2.7, 0]} material={mats.whiteWall} castShadow receiveShadow>
        <boxGeometry args={[20.0, 5.4, 16.0]} />
      </mesh>
      {/* Warm orange/terracotta hipped roof */}
      <mesh
        position={[0, 7.6, 0]}
        rotation={[0, Math.PI / 4, 0]}
        scale={[1.18, 1, 0.96]}
        material={mats.terracottaRoof}
        castShadow
        receiveShadow
      >
        <coneGeometry args={[13.6, 4.6, 4]} />
      </mesh>
      {/* 3 Parallel Blue Solar Panel Arrays raised cleanly proud of the south terracotta roof slope */}
      {[-3.4, 0, 3.4].map((sx) => (
        <mesh
          key={`trp-sol-${sx}`}
          position={[sx, 7.92, 4.6]}
          rotation={[0.46, 0, 0]}
          material={mats.solarPanel}
          castShadow
        >
          <boxGeometry args={[2.3, 0.12, 5.6]} />
        </mesh>
      ))}

      {(isSelected || isHovered) && (
        <mesh position={[0, 0.08, 0]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[14.8, 15.5, 48]} />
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
