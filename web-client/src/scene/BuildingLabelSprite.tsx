import type { ThreeEvent } from '@react-three/fiber';
import { useEffect, useMemo } from 'react';
import * as THREE from 'three';
import type { ConfidenceLevel } from '../campus-data/types';

interface BuildingLabelSpriteProps {
  code: string;
  name: string;
  confidence: ConfidenceLevel;
  position: [number, number, number];
  isSelected: boolean;
  onSelect: () => void;
}

function drawRoundedRect(
  ctx: CanvasRenderingContext2D,
  x: number,
  y: number,
  w: number,
  h: number,
  r: number,
) {
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + w - r, y);
  ctx.quadraticCurveTo(x + w, y, x + w, y + r);
  ctx.lineTo(x + w, y + h - r);
  ctx.quadraticCurveTo(x + w, y + h, x + w - r, y + h);
  ctx.lineTo(x + r, y + h);
  ctx.quadraticCurveTo(x, y + h, x, y + h - r);
  ctx.lineTo(x, y + r);
  ctx.quadraticCurveTo(x, y, x + r, y);
  ctx.closePath();
}

/**
 * WebGL-native floating architectural building pill rendered onto a Sprite CanvasTexture.
 * Avoids nested React roots from drei <Html>, eliminating React 19 synchronous-unmount warnings.
 */
export function BuildingLabelSprite({
  code,
  name,
  confidence,
  position,
  isSelected,
  onSelect,
}: BuildingLabelSpriteProps) {
  const texture = useMemo(() => {
    if (typeof document === 'undefined') return null;

    const canvas = document.createElement('canvas');
    canvas.width = 768;
    canvas.height = 128;
    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    ctx.clearRect(0, 0, canvas.width, canvas.height);

    const tagText = confidence === 'provisional' ? 'PROVISIONAL' : '';
    const displayLabel = `${code}  ·  ${name}${tagText ? `  (${tagText})` : ''}`;

    ctx.font = '600 30px "Segoe UI", system-ui, -apple-system, sans-serif';
    const textWidth = Math.min(ctx.measureText(displayLabel).width, 690);
    const pillWidth = Math.max(240, textWidth + 64);
    const pillHeight = 76;
    const x = (canvas.width - pillWidth) / 2;
    const y = (canvas.height - pillHeight) / 2;

    // Pill shadow + fill
    ctx.shadowColor = 'rgba(15, 23, 42, 0.22)';
    ctx.shadowBlur = 14;
    ctx.shadowOffsetY = 4;
    drawRoundedRect(ctx, x, y, pillWidth, pillHeight, 38);
    ctx.fillStyle = isSelected ? '#9b1c2e' : 'rgba(255, 255, 255, 0.96)';
    ctx.fill();

    ctx.shadowColor = 'transparent';
    ctx.lineWidth = 3;
    ctx.strokeStyle = isSelected ? '#7a1423' : '#cbd5e1';
    ctx.stroke();

    // Text
    ctx.fillStyle = isSelected ? '#ffffff' : '#0f172a';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.fillText(displayLabel, canvas.width / 2, canvas.height / 2 + 1, 690);

    const tex = new THREE.CanvasTexture(canvas);
    tex.colorSpace = THREE.SRGBColorSpace;
    tex.anisotropy = 4;
    tex.needsUpdate = true;
    return tex;
  }, [code, name, confidence, isSelected]);

  useEffect(() => {
    return () => {
      texture?.dispose();
    };
  }, [texture]);

  if (!texture) return null;

  const handleClick = (e: ThreeEvent<MouseEvent>) => {
    e.stopPropagation();
    onSelect();
  };

  return (
    <sprite
      position={position}
      scale={[20, 3.35, 1]}
      onClick={handleClick}
      onPointerOver={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'pointer';
      }}
      onPointerOut={(e) => {
        e.stopPropagation();
        document.body.style.cursor = 'auto';
      }}
    >
      <spriteMaterial map={texture} transparent depthTest={false} />
    </sprite>
  );
}
