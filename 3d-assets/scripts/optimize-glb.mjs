#!/usr/bin/env node
/**
 * GLB Runtime Compression Pipeline Wrapper (Meshopt / Draco + KTX2 / WebP)
 *
 * Wraps @gltf-transform/cli when installed, producing an immutable versioned .glb
 * ready for web-client/public/assets/models/ or S3/R2 object storage.
 *
 * Usage:
 *   node 3d-assets/scripts/optimize-glb.mjs --in 3d-assets/exports/bldg-ref-01.v0.2.0.glb \
 *     --out web-client/public/assets/models/bldg-ref-01.v0.2.0.glb [--compression meshopt|draco]
 */

import { spawnSync } from 'node:child_process';
import fs from 'node:fs';
import path from 'node:path';

function parseArgs(argv) {
  const opts = { input: null, output: null, compression: 'meshopt', textureFormat: 'webp' };
  for (let i = 0; i < argv.length; i++) {
    const arg = argv[i];
    if (arg === '--in') opts.input = argv[++i];
    else if (arg === '--out') opts.output = argv[++i];
    else if (arg === '--compression') opts.compression = argv[++i];
    else if (arg === '--textures') opts.textureFormat = argv[++i];
  }
  return opts;
}

const opts = parseArgs(process.argv.slice(2));
if (!opts.input || !opts.output) {
  console.error(
    'Usage: node 3d-assets/scripts/optimize-glb.mjs --in <raw.glb> --out <optimized.vX.Y.Z.glb> [--compression meshopt|draco] [--textures webp|ktx2]',
  );
  process.exit(1);
}

const inputPath = path.resolve(opts.input);
const outputPath = path.resolve(opts.output);

if (!fs.existsSync(inputPath)) {
  console.error(`Input GLB not found: ${inputPath}`);
  process.exit(1);
}

const probe = spawnSync('gltf-transform', ['--version'], { shell: true, encoding: 'utf8' });
if (probe.status !== 0) {
  console.error(
    'gltf-transform CLI is not installed on PATH.\nInstall with: npm install -g @gltf-transform/cli\n(For KTX2 texture encoding, also install KTX-Software `toktx`.)',
  );
  process.exit(2);
}

fs.mkdirSync(path.dirname(outputPath), { recursive: true });

const args = [
  'optimize',
  inputPath,
  outputPath,
  '--compress',
  opts.compression === 'draco' ? 'draco' : 'meshopt',
  '--texture-compress',
  opts.textureFormat === 'ktx2' ? 'ktx2' : 'webp',
];

const run = spawnSync('gltf-transform', args, { shell: true, stdio: 'inherit' });
if (run.status !== 0) {
  process.exit(run.status ?? 1);
}

const rawBytes = fs.statSync(inputPath).size;
const outBytes = fs.statSync(outputPath).size;
const pct = rawBytes > 0 ? (((rawBytes - outBytes) / rawBytes) * 100).toFixed(1) : '0.0';
console.log(
  `GLB optimized: ${rawBytes} B -> ${outBytes} B (${pct}% reduction). Update 3d-assets/manifest.json file_size_bytes=${outBytes}.`,
);
