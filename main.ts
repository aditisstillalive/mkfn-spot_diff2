// Lamplight — a spot-the-difference game at dusk. Entry program for make.fun's
// "best spot the difference game" bounty (Node 22.18+, standard library only).
//
// The game is game/: static files a desktop browser opens offline (index.html, style.css and ES modules
// under game/src — no library, no build step, no network). Two paintings of the same street, painted live in
// Canvas 2D from seeded prop layouts; the timer is the sunset itself, so both panels darken toward night as
// the clock runs, and every difference found lights a lantern on the spot.
//
// This program hands the entry in: it copies game/ and screenshots/ to /output (MAKEFUN_OUTPUT_DIR outside
// the grader) and writes /output/dossier.json with the kit's buildDossier from vendor/makefun-game.ts.
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from 'node:fs';
import { join } from 'node:path';
import { fileURLToPath } from 'node:url';
import { buildDossier, DossierError, type DossierCaps } from './vendor/makefun-game.ts';

const here = fileURLToPath(new URL('.', import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? '/output';

// The scorer's caps (RULES: The gate / The dossier).
const caps: DossierCaps = {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  game_max_files: 993,
  game_max_bytes: 50331648,
  game_path_max_bytes: 1000,
};

/** Copies the playable game and its screenshots into the output folder. */
function stageOutput(): void {
  mkdirSync(out, { recursive: true });
  cpSync(join(here, 'game'), join(out, 'game'), { recursive: true });
  mkdirSync(join(out, 'screenshots'), { recursive: true });
  if (existsSync(join(here, 'screenshots'))) cpSync(join(here, 'screenshots'), join(out, 'screenshots'), { recursive: true });
}

/** A short inventory printed after a successful run: what the judge's dossier was built from. */
function inventory(): string {
  let files = 0;
  let bytes = 0;
  const walk = (dir: string): void => {
    for (const name of readdirSync(dir)) {
      const p = join(dir, name);
      const st = statSync(p);
      if (st.isDirectory()) walk(p);
      else { files++; bytes += st.size; }
    }
  };
  walk(join(out, 'game'));
  const shots = readdirSync(join(out, 'screenshots')).filter((n) => !n.startsWith('.'));
  return `lamplight: game/ ${files} files, ${bytes} bytes; screenshots: ${shots.join(', ')}`;
}

stageOutput();
try {
  writeFileSync(join(out, 'dossier.json'), buildDossier(out, caps));
  console.log(inventory());
} catch (err) {
  if (!(err instanceof DossierError)) throw err;
  console.error(`main.ts: no dossier.json written: ${err.message}`);
  process.exitCode = 1;
}
