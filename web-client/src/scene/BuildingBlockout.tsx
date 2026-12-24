import type { ThreeEvent } from '@react-three/fiber';
import { useMemo } from 'react';
import type { AssetManifestEntry, Building } from '../campus-data/types';
import { BuildingLabelSprite } from './BuildingLabelSprite';
import {
  ComputerLabModel,
  CoveredCourtModel,
  DtvetBuildingModel,
  EastLinearWingModel,
  EastSolarHallModel,
  OctagonalPavilionModel,
  SolarAnnexModel,
  TerracottaPavilionModel,
} from './models/AerialCampusBuildings';
import { NorbertBuildingModel } from './models/NorbertBuildingModel';

interface BuildingBlockoutProps {
  building: Building;
  manifestEntry?: AssetManifestEntry;
  isSelected: boolean;
  isHovered: boolean;
  showLabel: boolean;
  onSelect: (buildingId: string) => void;
  onHoverChange: (buildingId: string | null) => void;
}

/**
 * Multi-storey white/gray courtyard blockout inspired by visual reference EV-002.
 * Proportions are explicitly provisional; rendered modularly so Phase 2 .glb replaces it cleanly.
 */
function MultiStoreyCourtyardGeometry({
  wallColor,
  accentColor,
  isSelected,
  isHovered,
}: {
  wallColor: string;
  accentColor: string;
  isSelected: boolean;
  isHovered: boolean;
}) {
  const emissive = isSelected ? '#9b1c2e' : isHovered ? '#64748b' : '#000000';
  const emissiveIntensity = isSelected ? 0.16 : isHovered ? 0.08 : 0;

  return (
    <group>
      {/* Ground architectural plinth */}
      <mesh position={[0, 0.3, -1]} castShadow receiveShadow>
        <boxGeometry args={[35, 0.6, 22]} />
        <meshStandardMaterial color="#cbd5e1" roughness={0.85} />
      </mesh>

      {/* Main central multi-storey spine */}
      <mesh position={[0, 6.4, -5.5]} castShadow receiveShadow>
        <boxGeometry args={[34, 11.6, 10.5]} />
        <meshStandardMaterial
          color={wallColor}
          roughness={0.72}
          emissive={emissive}
          emissiveIntensity={emissiveIntensity}
        />
      </mesh>

      {/* West courtyard flanking wing */}
      <mesh position={[-12.5, 6.0, 3.6]} castShadow receiveShadow>
        <boxGeometry args={[9, 10.8, 9.2]} />
        <meshStandardMaterial
          color="#e4e8ee"
          roughness={0.75}
          emissive={emissive}
          emissiveIntensity={emissiveIntensity}
        />
      </mesh>

      {/* East courtyard flanking wing */}
      <mesh position={[12.5, 6.0, 3.6]} castShadow receiveShadow>
        <boxGeometry args={[9, 10.8, 9.2]} />
        <meshStandardMaterial
          color="#e4e8ee"
          roughness={0.75}
          emissive={emissive}
          emissiveIntensity={emissiveIntensity}
        />
      </mesh>

      {/* Central courtyard entrance portico with red accent pediment */}
      <mesh position={[0, 2.6, 0.8]} castShadow receiveShadow>
        <boxGeometry args={[9.4, 4.4, 3.2]} />
        <meshStandardMaterial color="#f8fafc" roughness={0.68} />
      </mesh>
      <mesh position={[0, 4.95, 1.1]} castShadow>
        <boxGeometry args={[10.2, 0.55, 3.8]} />
        <meshStandardMaterial color={accentColor} roughness={0.55} />
      </mesh>

      {/* Horizontal balcony & window rhythm bands across storeys */}
      {[3.1, 6.7, 10.1].map((yLevel, idx) => (
        <group key={yLevel}>
          {/* Main spine glazing ribbon */}
          <mesh position={[0, yLevel, -0.18]}>
            <boxGeometry args={[31.5, 1.35, 0.25]} />
            <meshStandardMaterial color="#475569" roughness={0.25} metalness={0.35} />
          </mesh>
          {/* Balcony slab projection */}
          <mesh position={[0, yLevel - 0.9, 0.12]} castShadow>
            <boxGeometry args={[32.8, 0.28, 0.95]} />
            <meshStandardMaterial
              color={idx === 1 ? accentColor : '#d5dce4'}
              roughness={0.7}
            />
          </mesh>
          {/* Wing front windows */}
          <mesh position={[-12.5, yLevel, 8.28]}>
            <boxGeometry args={[6.8, 1.35, 0.22]} />
            <meshStandardMaterial color="#475569" roughness={0.25} metalness={0.35} />
          </mesh>
          <mesh position={[12.5, yLevel, 8.28]}>
            <boxGeometry args={[6.8, 1.35, 0.22]} />
            <meshStandardMaterial color="#475569" roughness={0.25} metalness={0.35} />
          </mesh>
        </group>
      ))}

      {/* Red architectural vertical pilasters */}
      {[-16.8, -7.8, 7.8, 16.8].map((xPos) => (
        <mesh key={xPos} position={[xPos, 6.4, -0.15]} castShadow>
          <boxGeometry args={[0.7, 11.8, 0.55]} />
          <meshStandardMaterial color={accentColor} roughness={0.6} />
        </mesh>
      ))}

      {/* Red pitched/hipped roof masses */}
      <mesh position={[0, 12.6, -5.5]} castShadow receiveShadow>
        <boxGeometry args={[35.4, 0.85, 11.8]} />
        <meshStandardMaterial color={accentColor} roughness={0.62} />
      </mesh>
      <mesh position={[0, 13.7, -5.5]} castShadow>
        <boxGeometry args={[31.6, 1.4, 7.8]} />
        <meshStandardMaterial color="#831626" roughness={0.65} />
      </mesh>
      <mesh position={[-12.5, 11.85, 3.6]} castShadow>
        <boxGeometry args={[10.0, 0.95, 10.2]} />
        <meshStandardMaterial color={accentColor} roughness={0.62} />
      </mesh>
      <mesh position={[12.5, 11.85, 3.6]} castShadow>
        <boxGeometry args={[10.0, 0.95, 10.2]} />
        <meshStandardMaterial color={accentColor} roughness={0.62} />
      </mesh>

      {/* Selection footprint ring */}
      {(isSelected || isHovered) && (
        <mesh position={[0, 0.08, -0.8]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[21.5, 22.4, 48]} />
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
 * Long single-storey light-colored wing blockout inspired by visual reference EV-003.
 */
function SingleStoreyWingGeometry({
  wallColor,
  accentColor,
  isSelected,
  isHovered,
}: {
  wallColor: string;
  accentColor: string;
  isSelected: boolean;
  isHovered: boolean;
}) {
  const emissive = isSelected ? '#9b1c2e' : isHovered ? '#64748b' : '#000000';
  const emissiveIntensity = isSelected ? 0.16 : isHovered ? 0.08 : 0;
  const windowBayOffsets = useMemo(
    () => [-15, -10, -5, 0, 5, 10, 15],
    [],
  );

  return (
    <group>
      {/* Plinth & front corridor veranda slab */}
      <mesh position={[0, 0.2, -0.6]} castShadow receiveShadow>
        <boxGeometry args={[39, 0.4, 12.2]} />
        <meshStandardMaterial color="#cfd6de" roughness={0.86} />
      </mesh>

      {/* Long single-storey light-colored main volume */}
      <mesh position={[0, 2.15, 0.6]} castShadow receiveShadow>
        <boxGeometry args={[37.6, 3.5, 9.2]} />
        <meshStandardMaterial
          color={wallColor}
          roughness={0.74}
          emissive={emissive}
          emissiveIntensity={emissiveIntensity}
        />
      </mesh>

      {/* Classroom-style window bays along front facade */}
      {windowBayOffsets.map((xPos) => (
        <group key={xPos}>
          <mesh position={[xPos, 2.25, -4.08]}>
            <boxGeometry args={[3.2, 1.45, 0.18]} />
            <meshStandardMaterial color="#475569" roughness={0.25} metalness={0.3} />
          </mesh>
          {/* Red sill/trim accent */}
          <mesh position={[xPos, 1.46, -4.12]}>
            <boxGeometry args={[3.4, 0.14, 0.24]} />
            <meshStandardMaterial color={accentColor} roughness={0.6} />
          </mesh>
          {/* Front veranda slender column */}
          <mesh position={[xPos - 2.3, 2.1, -6.1]} castShadow>
            <boxGeometry args={[0.28, 3.5, 0.28]} />
            <meshStandardMaterial color="#e2e8f0" roughness={0.75} />
          </mesh>
        </group>
      ))}

      {/* Red roof fascia + sloped roof massing with veranda overhang */}
      <mesh position={[0, 4.05, -0.35]} castShadow receiveShadow>
        <boxGeometry args={[39.2, 0.45, 12.8]} />
        <meshStandardMaterial color={accentColor} roughness={0.6} />
      </mesh>
      <mesh position={[0, 4.78, -0.35]} castShadow>
        <boxGeometry args={[37.2, 1.05, 8.6]} />
        <meshStandardMaterial color="#831626" roughness={0.64} />
      </mesh>

      {/* Selection indicator */}
      {(isSelected || isHovered) && (
        <mesh position={[0, 0.08, -0.2]} rotation={[-Math.PI / 2, 0, 0]}>
          <ringGeometry args={[20.8, 21.6, 48]} />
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
 * Renders a published campus building anchored to its stable entity_id and AssetManifestEntry.
 */
export function BuildingBlockout({
  building,
  manifestEntry,
  isSelected,
  isHovered,
  showLabel,
  onSelect,
  onHoverChange,
}: BuildingBlockoutProps) {
  const { blockoutSpec } = building;

  const handleClick = (event: ThreeEvent<MouseEvent>) => {
    event.stopPropagation();
    onSelect(building.id);
  };

  const handlePointerOver = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    document.body.style.cursor = 'pointer';
    onHoverChange(building.id);
  };

  const handlePointerOut = (event: ThreeEvent<PointerEvent>) => {
    event.stopPropagation();
    document.body.style.cursor = 'auto';
    onHoverChange(null);
  };

  return (
    <group
      name={`entity-${building.id}`}
      userData={{
        entityId: building.id,
        assetId: manifestEntry?.asset_id ?? building.modelAssetId,
        confidence: building.confidence,
      }}
      position={[
        blockoutSpec.position.x,
        blockoutSpec.position.y,
        blockoutSpec.position.z,
      ]}
      rotation={[0, blockoutSpec.rotationYRad, 0]}
      onClick={handleClick}
      onPointerOver={handlePointerOver}
      onPointerOut={handlePointerOut}
    >
      {blockoutSpec.archetype === 'norbert_detailed' ? (
        <NorbertBuildingModel isSelected={isSelected} isHovered={isHovered} />
      ) : blockoutSpec.archetype === 'computer_lab' ? (
        <ComputerLabModel isSelected={isSelected} isHovered={isHovered} />
      ) : blockoutSpec.archetype === 'covered_court' ? (
        <CoveredCourtModel isSelected={isSelected} isHovered={isHovered} />
      ) : blockoutSpec.archetype === 'solar_annex' ? (
        <SolarAnnexModel isSelected={isSelected} isHovered={isHovered} />
      ) : blockoutSpec.archetype === 'octagonal_pavilion' ? (
        <OctagonalPavilionModel isSelected={isSelected} isHovered={isHovered} />
      ) : blockoutSpec.archetype === 'dtvet_building' ? (
        <DtvetBuildingModel isSelected={isSelected} isHovered={isHovered} />
      ) : blockoutSpec.archetype === 'east_solar_hall' ? (
        <EastSolarHallModel isSelected={isSelected} isHovered={isHovered} />
      ) : blockoutSpec.archetype === 'east_linear_wing' ? (
        <EastLinearWingModel isSelected={isSelected} isHovered={isHovered} />
      ) : blockoutSpec.archetype === 'terracotta_pavilion' ? (
        <TerracottaPavilionModel isSelected={isSelected} isHovered={isHovered} />
      ) : blockoutSpec.archetype === 'multi_storey_courtyard' ? (
        <MultiStoreyCourtyardGeometry
          wallColor={blockoutSpec.wallColor}
          accentColor={blockoutSpec.accentColor}
          isSelected={isSelected}
          isHovered={isHovered}
        />
      ) : (
        <SingleStoreyWingGeometry
          wallColor={blockoutSpec.wallColor}
          accentColor={blockoutSpec.accentColor}
          isSelected={isSelected}
          isHovered={isHovered}
        />
      )}

      {showLabel && (
        <BuildingLabelSprite
          code={building.code}
          name={building.name}
          confidence={building.confidence}
          position={[0, blockoutSpec.estimatedDimensionsM.height + 3.2, 0]}
          isSelected={isSelected}
          onSelect={() => onSelect(building.id)}
        />
      )}
    </group>
  );
}
