import * as THREE from 'three';

export interface NorbertTextureBundle {
  slateRoof: THREE.CanvasTexture | null;
  crimsonRoof: THREE.CanvasTexture | null;
  crimsonAcp: THREE.CanvasTexture | null;
  courtyardPaver: THREE.CanvasTexture | null;
  curtainGlass: THREE.CanvasTexture | null;
  bollardStripe: THREE.CanvasTexture | null;
  lawnTurf: THREE.CanvasTexture | null;
  gate6Sign: THREE.CanvasTexture | null;
  dispose: () => void;
}

export interface AerialCampusTextureBundle {
  solarPanel: THREE.CanvasTexture | null;
  silverVaultRoof: THREE.CanvasTexture | null;
  courtFloor: THREE.CanvasTexture | null;
  crimsonRibbedRoof: THREE.CanvasTexture | null;
  terracottaRoof: THREE.CanvasTexture | null;
  dtvetSign: THREE.CanvasTexture | null;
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
 * Generates crisp procedural PBR CanvasTextures matched to the 5 Norbert Building photos.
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

  const gate6Sign = createCanvasTexture(
    512,
    128,
    (ctx, w, h) => {
      ctx.fillStyle = '#18222e';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#be1e33';
      ctx.fillRect(0, 0, w, 12);
      ctx.fillRect(0, h - 12, w, 12);
      ctx.strokeStyle = '#cbd5e1';
      ctx.lineWidth = 4;
      ctx.strokeRect(8, 16, w - 16, h - 32);
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 54px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('GATE 6', w / 2, h / 2 + 2);
    },
    1,
    1,
  );

  const textures = [
    slateRoof,
    crimsonRoof,
    crimsonAcp,
    courtyardPaver,
    curtainGlass,
    bollardStripe,
    lawnTurf,
    gate6Sign,
  ];

  return {
    slateRoof,
    crimsonRoof,
    crimsonAcp,
    courtyardPaver,
    curtainGlass,
    bollardStripe,
    lawnTurf,
    gate6Sign,
    dispose: () => {
      for (const tex of textures) {
        tex?.dispose();
      }
    },
  };
}

/**
 * Generates procedural PBR CanvasTextures for the surrounding aerial campus cluster (EV-004):
 * photovoltaic solar arrays, silver barrel-vault ribs, colorful basketball court floor,
 * crimson radial/ribbed roofs, terracotta roof, and DTVET signage.
 */
export function createAerialCampusTextures(): AerialCampusTextureBundle {
  const solarPanel = createCanvasTexture(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#14315c';
      ctx.fillRect(0, 0, w, h);
      // Individual solar cells with metallic silver grid busbars
      const cols = 4;
      const rows = 8;
      const cw = w / cols;
      const ch = h / rows;
      for (let r = 0; r < rows; r++) {
        for (let c = 0; c < cols; c++) {
          ctx.fillStyle = (r + c) % 2 === 0 ? '#183c72' : '#13315e';
          ctx.fillRect(c * cw + 2, r * ch + 2, cw - 4, ch - 4);
        }
      }
      ctx.strokeStyle = '#d4e2f4';
      ctx.lineWidth = 2.5;
      for (let c = 0; c <= cols; c++) {
        ctx.beginPath();
        ctx.moveTo(c * cw, 0);
        ctx.lineTo(c * cw, h);
        ctx.stroke();
      }
      for (let r = 0; r <= rows; r++) {
        ctx.beginPath();
        ctx.moveTo(0, r * ch);
        ctx.lineTo(w, r * ch);
        ctx.stroke();
      }
    },
    2,
    6,
  );

  const silverVaultRoof = createCanvasTexture(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#adbdd0';
      ctx.fillRect(0, 0, w, h);
      for (let y = 0; y < h; y += 16) {
        ctx.fillStyle = '#8b9fb5';
        ctx.fillRect(0, y, w, 2);
        ctx.fillStyle = '#cbd7e5';
        ctx.fillRect(0, y + 2, w, 2);
      }
    },
    2,
    8,
  );

  const courtFloor = createCanvasTexture(
    512,
    512,
    (ctx, w, h) => {
      // Bright yellow-gold outer apron matching cjc-aerial-01-front-corridor.jpg
      ctx.fillStyle = '#eab308';
      ctx.fillRect(0, 0, w, h);
      // Bold blue playing court rectangle
      ctx.fillStyle = '#1d6fa5';
      ctx.fillRect(54, 42, w - 108, h - 84);
      // Crimson-red/orange key areas & center circle
      ctx.fillStyle = '#dc2626';
      ctx.fillRect(w / 2 - 44, 42, 88, 92);
      ctx.fillRect(w / 2 - 44, h - 134, 88, 92);
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, 46, 0, Math.PI * 2);
      ctx.fillStyle = '#f97316';
      ctx.fill();
      // White court lines
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 5;
      ctx.strokeRect(54, 42, w - 108, h - 84);
      ctx.beginPath();
      ctx.moveTo(54, h / 2);
      ctx.lineTo(w - 54, h / 2);
      ctx.stroke();
      ctx.beginPath();
      ctx.arc(w / 2, h / 2, 46, 0, Math.PI * 2);
      ctx.stroke();
    },
    1,
    1,
  );

  const crimsonRibbedRoof = createCanvasTexture(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#b42c37';
      ctx.fillRect(0, 0, w, h);
      for (let x = 0; x < w; x += 12) {
        ctx.fillStyle = '#8e1f29';
        ctx.fillRect(x, 0, 2, h);
        ctx.fillStyle = '#ca3f4b';
        ctx.fillRect(x + 2, 0, 1, h);
      }
    },
    8,
    4,
  );

  const terracottaRoof = createCanvasTexture(
    256,
    256,
    (ctx, w, h) => {
      ctx.fillStyle = '#d97736';
      ctx.fillRect(0, 0, w, h);
      for (let x = 0; x < w; x += 14) {
        ctx.fillStyle = '#b95d22';
        ctx.fillRect(x, 0, 2, h);
        ctx.fillStyle = '#eb8d4c';
        ctx.fillRect(x + 2, 0, 1, h);
      }
    },
    6,
    3,
  );

  const dtvetSign = createCanvasTexture(
    512,
    128,
    (ctx, w, h) => {
      ctx.fillStyle = '#b91c2e';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 4;
      ctx.strokeRect(10, 10, w - 20, h - 20);
      // Small circular school crest placeholder + bold DTVET label matching EV-004
      ctx.beginPath();
      ctx.arc(105, h / 2, 26, 0, Math.PI * 2);
      ctx.strokeStyle = '#fde68a';
      ctx.lineWidth = 4;
      ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.font = '700 54px "Segoe UI", system-ui, sans-serif';
      ctx.textAlign = 'center';
      ctx.textBaseline = 'middle';
      ctx.fillText('DTVET', w / 2 + 34, h / 2 + 2);
    },
    1,
    1,
  );

  const textures = [
    solarPanel,
    silverVaultRoof,
    courtFloor,
    crimsonRibbedRoof,
    terracottaRoof,
    dtvetSign,
  ];

  return {
    solarPanel,
    silverVaultRoof,
    courtFloor,
    crimsonRibbedRoof,
    terracottaRoof,
    dtvetSign,
    dispose: () => {
      for (const tex of textures) {
        tex?.dispose();
      }
    },
  };
}
