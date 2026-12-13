// GROWPOND entrypoint — builds the make.fun dossier from this repository.
// Reads game/, screenshots/ and shots.json; writes one deterministic dossier
// file into the output directory. Never deletes the output directory itself:
// the grader mounts it, and removing a mount point fails (EBUSY).
import { mkdirSync, writeFileSync } from 'node:fs';
import { dirname, join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const repoDir = dirname(fileURLToPath(import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR || '/output';

const dossier = buildDossier(repoDir, {
  text_max_bytes: 1572864,
  screenshots: { max: 4, max_bytes: 262144 },
});

mkdirSync(outDir, { recursive: true });
writeFileSync(join(outDir, 'dossier.bin'), dossier);
console.log(`GROWPOND dossier written: ${dossier.length} bytes`);
