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

import { cpSync, existsSync, lstatSync, mkdirSync, readdirSync, readFileSync, writeFileSync } from 'node:fs';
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

/** Every file and directory under a folder, with sizes: the walk the gate's game_files row makes. */
function walkTree(root: string): { entries: number; files: { path: string; bytes: number }[] } {
  const files: { path: string; bytes: number }[] = [];
  let entries = 0;
  const walk = (dir: string, rel: string): void => {
    for (const name of readdirSync(dir)) {
      const p = join(dir, name);
      const r = rel ? `${rel}/${name}` : name;
      const st = lstatSync(p);
      entries++;
      if (st.isDirectory()) walk(p, r);
      else files.push({ path: r, bytes: st.size });
    }
  };
  walk(root, '');
  return { entries, files };
}

/** The width and height of a PNG or JPEG, read from its header (no image library). */
function imageSize(buf: Buffer): { w: number; h: number } | null {
  if (buf.subarray(0, 8).equals(Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a]))) return { w: buf.readUInt32BE(16), h: buf.readUInt32BE(20) };
  if (buf[0] !== 0xff || buf[1] !== 0xd8) return null;
  for (let i = 2; i + 9 < buf.length; ) {
    if (buf[i] !== 0xff) { i++; continue; }
    const marker = buf[i + 1]!;
    const len = buf.readUInt16BE(i + 2);
    if (marker >= 0xc0 && marker <= 0xcf && ![0xc4, 0xc8, 0xcc].includes(marker)) return { w: buf.readUInt16BE(i + 7), h: buf.readUInt16BE(i + 5) };
    i += 2 + len;
  }
  return null;
}

/**
 * Checks the staged output against the gate before buildDossier runs, listing every problem at once
 * (buildDossier stops at its first): game/ size and entry caps, index.html, and each screenshot's count,
 * name, bytes and pixel size.
 */
function preflight(): string[] {
  const problems: string[] = [];
  const game = walkTree(join(out, 'game'));
  const total = game.files.reduce((s, f) => s + f.bytes, 0);
  if (game.entries > caps.game_max_files!) problems.push(`game/ has ${game.entries} entries (max ${caps.game_max_files})`);
  if (total > caps.game_max_bytes!) problems.push(`game/ holds ${total} bytes (max ${caps.game_max_bytes})`);
  const index = game.files.find((f) => f.path === 'index.html');
  if (!index) problems.push('game/index.html is missing');
  else if (index.bytes > 1048576) problems.push(`game/index.html is ${index.bytes} bytes (max 1 MiB)`);
  const shots = readdirSync(join(out, 'screenshots')).filter((n) => !n.startsWith('.')).sort();
  if (shots.length < 3 || shots.length > 4) problems.push(`screenshots/ holds ${shots.length} images (3 to 4)`);
  for (const name of shots) {
    const buf = readFileSync(join(out, 'screenshots', name));
    const size = imageSize(buf);
    if (!/^[A-Za-z0-9_][A-Za-z0-9._-]{0,127}$/.test(name)) problems.push(`screenshots/${name}: name must be letters, digits and . _ -`);
    if (buf.length > caps.screenshots!.max_bytes!) problems.push(`screenshots/${name}: ${buf.length} bytes (max ${caps.screenshots!.max_bytes})`);
    if (!size) problems.push(`screenshots/${name}: not a PNG or JPEG`);
    else if (Math.max(size.w, size.h) > 1280 || Math.min(size.w, size.h) < 480) problems.push(`screenshots/${name}: ${size.w}x${size.h} (long side <= 1280, short side >= 480)`);
  }
  return problems;
}

/** What the judge's dossier was built from, and how much of the 160 KiB source text it uses. */
function report(dossier: string | Uint8Array): string {
  const game = walkTree(join(out, 'game'));
  const json = typeof dossier === 'string' ? dossier : Buffer.from(dossier).toString('utf8');
  const parsed = JSON.parse(json) as { text?: string };
  const textBytes = Buffer.byteLength(parsed.text ?? '');
  const shots = readdirSync(join(out, 'screenshots')).filter((n) => !n.startsWith('.')).sort();
  return [
    `lamplight: game/ ${game.files.length} files, ${game.files.reduce((s, f) => s + f.bytes, 0)} bytes`,
    `screenshots (cover first): ${shots.join(', ')}`,
    `dossier.json ${Buffer.byteLength(dossier)} bytes; source text ${textBytes} of ${caps.text_max_bytes} bytes`,
  ].join('\n');
}

stageOutput();
const problems = preflight();
if (problems.length) {
  console.error(`main.ts: the gate would refuse this entry (${problems.length}):\n${problems.map((p) => `  - ${p}`).join('\n')}`);
  process.exitCode = 1;
} else {
  try {
    const dossier = buildDossier(out, caps);
    writeFileSync(join(out, 'dossier.json'), dossier);
    console.log(report(dossier));
  } catch (err) {
    if (!(err instanceof DossierError)) throw err;
    console.error(`main.ts: no dossier.json written: ${err.message}`);
    process.exitCode = 1;
  }
}
