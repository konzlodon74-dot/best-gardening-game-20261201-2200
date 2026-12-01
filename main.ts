// Sunpetal Acres — hand-in program for the best-gardening-game bounty.
// Node 22 standard library only. It mirrors this repo's game/ and screenshots/
// into the output folder (/output in the grader, MAKEFUN_OUTPUT_DIR locally)
// and writes dossier.json there with the vendored make.fun library, so the
// judge reads exactly the game and screenshots shipped here.
//
// Local check:  mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError } from './vendor/makefun-game.ts';

const repoDir = fileURLToPath(new URL('.', import.meta.url));
const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

mkdirSync(outDir, { recursive: true });
if (!existsSync(join(repoDir, 'game', 'index.html'))) {
  console.error('main.ts: game/index.html is missing — the game page must sit at the root of game/.');
  process.exit(1);
}
cpSync(join(repoDir, 'game'), join(outDir, 'game'), { recursive: true });
mkdirSync(join(outDir, 'screenshots'), { recursive: true });
if (existsSync(join(repoDir, 'screenshots'))) {
  cpSync(join(repoDir, 'screenshots'), join(outDir, 'screenshots'), { recursive: true });
}

// Caps mirror the scorer's gate: dossier text budget, at most 4 screenshots of
// 256 KiB each, and the game tree limits (993 entries, 48 MiB, 1000-byte paths).
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

try {
  writeFileSync(join(outDir, 'dossier.json'), buildDossier(outDir, caps));
} catch (err) {
  if (err instanceof DossierError) {
    console.error(`main.ts: dossier refused: ${err.message}`);
    process.exitCode = 1;
  } else {
    throw err;
  }
}
