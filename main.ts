// BAITLADDER hand-in script.
//
// The grader runs this file and then reads the output directory, so the
// output must hold three things: the playable game under game/, the four
// renders under screenshots/, and dossier.json describing both. Writing
// anything else (or skipping the copies) leaves the entry invalid at the
// gate and it never reaches a judge — that mistake sank the first version.
//
// The output directory is a mount point in the grader, so it is created
// if needed and written into, never removed.

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR || '/output';

// Check the deliverables exist before copying, so a broken repo fails
// here with a clear message instead of handing in an empty shell.
const needed = [
  'game/index.html',
  'screenshots/1-cover.jpg',
  'screenshots/2-map.jpg',
  'screenshots/3-codex.jpg',
  'screenshots/4-ledger.jpg',
];
for (const rel of needed) {
  if (!existsSync(join(here, rel))) {
    throw new Error(`baitladder: ${rel} is missing from the repository`);
  }
}

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });

// Caps mirror the scorer's gate so the dossier bytes match what it
// recomputes from the handed-in game/ and screenshots/.
const dossier = buildDossier(here, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
});
writeFileSync(join(out, 'dossier.json'), dossier);

console.log(`baitladder: game/ and screenshots/ copied into ${out}`);
console.log(`baitladder: dossier.json written (${dossier.length} bytes)`);
