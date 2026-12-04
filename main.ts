// LEXICON FORGE — make.fun entry for "Build a Word Game People Want to Play"
// (slug u-janzen-madsen-2-build-a-word-game-people-want-to-1f4a2f01).
// The game is plain static files under game/ (index.html + modules, no network),
// with 3 or 4 real screenshots under screenshots/. This program hands it in:
// it copies game/ and screenshots/ from beside this file into /output and
// writes /output/dossier.json with the vendored make.fun library.
//
// Outside the grader, MAKEFUN_OUTPUT_DIR stands in for /output:
//   MAKEFUN_OUTPUT_DIR=out node main.ts
// (Node 22 runs this TypeScript as it is; standard library only.)

import { cpSync, existsSync, mkdirSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The dossier caps from this bounty's gate (see kit RULES.txt / gate.json).
const caps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

mkdirSync(out, { recursive: true });
cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
if (existsSync(join(here, 'screenshots'))) {
  cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
} else {
  mkdirSync(join(out, 'screenshots'), { recursive: true });
}

try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log(`wrote dossier.json for Lexicon Forge to ${out}`);
} catch (err) {
  console.error(`main.ts: no dossier.json written: ${err instanceof Error ? err.message : err}`);
  process.exitCode = 1;
}
