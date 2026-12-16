// Scene composer: lays out a district's backdrop and prop rows from a seed into a list of prop instances.
import { createRng } from '../core/rng.js';
import { PROPS, propBox } from '../art/props/index.js';
import { SW } from '../art/backdrops.js';

const WIRE = (x) => 60 + ((x + 10) * 90) / (SW + 20);

function makeInstance(rng, type, x, y, s, sky = false) {
  const p = PROPS[type];
  return { type, x, y, s, v: p.make(rng), flip: p.asym ? rng.chance(0.5) : false, sky };
}

function placeRow(rng, row, out) {
  const [y0, y1] = row.y;
  const [b0, b1] = (row.xBand ?? [0.04, 0.96]).map((f) => f * SW);
  if (row.tight) {
    let x = rng.range(-14, 4);
    while (x < SW + 10) {
      const type = rng.weighted(row.types);
      const s = rng.range(row.s[0], row.s[1]);
      const inst = makeInstance(rng, type, 0, rng.range(y0, y1), s);
      const [bx0, , bx1] = propBox(type, inst.v);
      const w = (bx1 - bx0) * s;
      inst.x = x + w / 2;
      out.push(inst);
      x += w + rng.range(-1, 4);
    }
    return;
  }
  const count = rng.int(row.count[0], row.count[1]);
  if (row.xs) {
    // fixed slots (banners between arches): a seeded choice of which slots are used
    for (const x of rng.shuffle(row.xs).slice(0, count)) out.push(makeInstance(rng, rng.weighted(row.types), x, rng.range(y0, y1), rng.range(row.s[0], row.s[1])));
    return;
  }
  const slot = (b1 - b0) / count;
  for (let i = 0; i < count; i++) {
    const type = rng.weighted(row.types);
    const x = b0 + slot * (i + 0.5) + rng.range(-0.28, 0.28) * slot;
    out.push(makeInstance(rng, type, x, rng.range(y0, y1), rng.range(row.s[0], row.s[1])));
  }
}

function placeSky(rng, spec, out) {
  if (!spec) return;
  const count = rng.int(spec.count[0], spec.count[1]);
  const [b0, b1] = (spec.xBand ?? [0.06, 0.94]).map((f) => f * SW);
  for (let i = 0; i < count; i++) {
    const type = rng.weighted(spec.types);
    const slot = (b1 - b0) / count;
    let x = b0 + slot * (i + 0.5) + rng.range(-0.3, 0.3) * slot;
    const s = spec.wire ? rng.range(0.95, 1.05) : rng.range(0.9, 1.15);
    let y;
    if (spec.spread) { x = SW * (count === 1 ? 0.5 : 0.27 + (0.46 * i) / (count - 1)); y = spec.y[0] + (i % 2) * (spec.y[1] - spec.y[0]); }
    else if (spec.wire) y = WIRE(x) + 44 * s;
    else y = rng.range(spec.y[0], spec.y[1]);
    out.push(makeInstance(rng, type, x, y, s, true));
  }
}

/** Builds the base (left-panel) layout of a scene: backdrop id, seed and the ordered prop instances. */
export function composeScene(district, seed) {
  const rng = createRng(seed);
  const sky = [];
  placeSky(rng, district.sky_props, sky);
  placeSky(rng, district.sky_props2, sky);
  placeSky(rng, district.sky_props3, sky);
  const ground = [];
  for (const row of district.rows) placeRow(rng, row, ground);
  // clouds hang furthest back; everything else in the sky by height
  sky.sort((a, b) => (a.type === 'cloud' ? 0 : 1) - (b.type === 'cloud' ? 0 : 1) || a.y - b.y);
  ground.sort((a, b) => a.y - b.y);
  const instances = [...sky, ...ground].map((inst, i) => ({ ...inst, id: i }));
  return { district: district.id, seed, backdropSeed: seed ^ 0x5bd1e995, snow: !!district.snow, instances };
}

/** The scene-space box [x0, y0, x1, y1] of an instance, or of a local region of it. */
export function instanceBox(inst, local) {
  const [lx0, ly0, lx1, ly1] = local ?? propBox(inst.type, inst.v);
  const xs = inst.flip ? [-lx1, -lx0] : [lx0, lx1];
  return [inst.x + xs[0] * inst.s, inst.y + ly0 * inst.s, inst.x + xs[1] * inst.s, inst.y + ly1 * inst.s];
}
