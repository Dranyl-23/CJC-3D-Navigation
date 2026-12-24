import * as THREE from 'three';

export interface NorbertTextureBundle {
  slateRoof: THREE.CanvasTexture | null;
  crimsonRoof: THREE.CanvasTexture | null;
  crimsonAcp: THREE.CanvasTexture | null;
  courtyardPaver: THREE.CanvasTexture | null;
  curtainGlass: THREE.CanvasTexture | null;
  bollardStripe: THREE.CanvasTexture | null;
  lawnTurf: THREE.CanvasTexture | null;
  dispose: () => void;
}

function createCanvasTexture(
  width: number,
  height: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  repeatX = 1,
  repeatY = 1,
): THREE.CanvasTexture | null {
  if (typeof document === 'undefined') return null;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');
  if (!ctx) return null;

  draw(ctx, width, height);

  const texture = new THREE.CanvasTexture(canvas);
  texture.wrapS = THREE.RepeatWrapping;
  texture.wrapT = THREE.RepeatWrapping;
  texture.repeat.set(repeatX, repeatY);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = 4;
  texture.needsUpdate = true;
  return texture;
}

/**
 * Generates crisp procedural PBR CanvasTextures matched to the 4 Norbert Building photos:
 * standing-seam slate podium roof, crimson pitched roof, crimson ACP cladding joints,
 * tiled courtyard pavers, dark curtain-wall mullions, yellow-black bollards, and lawn turf.
 */
export function createNorbertTextures(): NorbertTextureBundle {
  const slateRoof = createCanvasTexture(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#4c5f70';
      ctx.fillRect(0, 0, w, h);
      for (let x = 0; x < w; x += 16) {
        ctx.fillStyle = '#3e4f5e';
        ctx.fillRect(x, 0, 2, h);
        ctx.fillStyle = '#5c7082';
        ctx.fillRect(x + 2, 0, 1, h);
      }
      ctx.fillStyle = 'rgba(255,255,255,0.03)';
      ctx.fillRect(0, h * 0.5, w, 2);
    },
    10,
    3,
  );

  const crimsonRoof = createCanvasTexture(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#c42437';
      ctx.fillRect(0, 0, w, h);
      for (let x = 0; x < w; x += 12) {
        ctx.fillStyle = '#a41b2b';
        ctx.fillRect(x, 0, 2, h);
        ctx.fillStyle = '#d9384b';
        ctx.fillRect(x + 2, 0, 1, h);
      }
    },
    14,
    3,
  );

  const crimsonAcp = createCanvasTexture(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#be1e33';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#8b1424';
      ctx.lineWidth = 2;
      for (let y = 0; y <= h; y += 64) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
      for (let x = 0; x <= w; x += 128) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
    },
    2,
    2,
  );

  const courtyardPaver = createCanvasTexture(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#d8dde2';
      ctx.fillRect(0, 0, w, h);
      const cell = 32;
      for (let y = 0; y < h; y += cell) {
        for (let x = 0; x < w; x += cell) {
          const alt = ((x / cell + y / cell) % 2) === 0;
          ctx.fillStyle = alt ? '#dadfe4' : '#cfd5dc';
          ctx.fillRect(x + 1, y + 1, cell - 2, cell - 2);
        }
      }
      ctx.strokeStyle = '#aeb6bf';
      ctx.lineWidth = 1.5;
      for (let i = 0; i <= w; i += cell) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, h);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(w, i);
        ctx.stroke();
      }
    },
    10,
    8,
  );

  const curtainGlass = createCanvasTexture(
    256,
    256,
    (ctx, w, h) => {
      const grad = ctx.createLinearGradient(0, 0, 0, h);
      grad.addColorStop(0, '#182738');
      grad.addColorStop(0.5, '#1d3045');
      grad.addColorStop(1, '#121e2b');
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, w, h);

      ctx.strokeStyle = '#33485e';
      ctx.lineWidth = 3;
      for (let x = 0; x <= w; x += 64) {
        ctx.beginPath();
        ctx.moveTo(x, 0);
        ctx.lineTo(x, h);
        ctx.stroke();
      }
      for (let y = 0; y <= h; y += 64) {
        ctx.beginPath();
        ctx.moveTo(0, y);
        ctx.lineTo(w, y);
        ctx.stroke();
      }
    },
    2,
    2,
  );

  const bollardStripe = createCanvasTexture(
    64,
    128,
    (ctx, w, h) => {
      ctx.fillStyle = '#1f2937';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#eab308';
      ctx.fillRect(0, 18, w, 26);
      ctx.fillRect(0, 68, w, 24);
    },
    1,
    1,
  );

  const lawnTurf = createCanvasTexture(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#5a7a44';
      ctx.fillRect(0, 0, w, h);
      for (let i = 0; i < 650; i++) {
        const x = (i * 73) % w;
        const y = (i * 137) % h;
        ctx.fillStyle = i % 2 === 0 ? 'rgba(116,154,84,0.32)' : 'rgba(62,92,46,0.28)';
        ctx.fillRect(x, y, 4, 4);
      }
    },
    4,
    3,
  );

  const textures = [
    slateRoof,
    crimsonRoof,
    crimsonAcp,
    courtyardPaver,
    curtainGlass,
    bollardStripe,
    lawnTurf,
  ];

  return {
    slateRoof,
    crimsonRoof,
    crimsonAcp,
    courtyardPaver,
    curtainGlass,
    bollardStripe,
    lawnTurf,
    dispose: () => {
      for (const tex of textures) {
        tex?.dispose();
      }
    },
  };
}
