// Mutator: plants a scene's differences fairly. It picks prop changes by difficulty tier, then refuses any whose
// changed region is too small, off the panel, crowding another difference or hidden behind a prop drawn in front.
import { createRng } from '../core/rng.js';
import { PROPS, propBox } from '../art/props/index.js';
import { SW, SH } from '../art/backdrops.js';
import { instanceBox } from './composer.js';
import { KINDS, NO_RECOLOR, NO_MISSING, MOVABLE, RESIZABLE, recolorShift } from './diffKinds.js';

const clone = (o) => JSON.parse(JSON.stringify(o));
const area = (b) => Math.max(0, b[2] - b[0]) * Math.max(0, b[3] - b[1]);
const union = (a, b) => [Math.min(a[0], b[0]), Math.min(a[1], b[1]), Math.max(a[2], b[2]), Math.max(a[3], b[3])];
const overlap = (a, b) => area([Math.max(a[0], b[0]), Math.max(a[1], b[1]), Math.min(a[2], b[2]), Math.min(a[3], b[3])]);
const grow = (b, px, py = px) => [b[0] - px, b[1] - py, b[2] + px, b[3] + py];
// room kept clear between two differences so their rings and lantern tags never touch
const GAP_X = 20, GAP_Y = 24;
// detail tweaks are small by nature: they get a lower floor than whole-prop changes
const DETAIL_MIN = { area: 110, w: 7, h: 6 };
// pale props whose recolour reads weakly: never offered as a bold change
const PALE = new Set(['sailboat']);

/** Every change this instance could carry, each with its tier (1 bold, 2 fair, 3 subtle). */
function candidatesFor(inst) {
  const p = PROPS[inst.type];
  const box = instanceBox(inst);
  const a = area(box);
  const out = [];
  for (const t of p.tweaks) if (!t.can || t.can(inst.v)) out.push({ kind: 'detail', tier: t.tier, tweak: t, label: t.label });
  if (!NO_MISSING.has(inst.type) && a < 9000) out.push({ kind: 'missing', tier: a > 2200 ? 1 : a > 500 ? 2 : 3 });
  if (!NO_RECOLOR.has(inst.type)) out.push({ kind: 'recolor', tier: a > 2200 && !PALE.has(inst.type) ? 1 : 2 });
  if (p.asym) out.push({ kind: 'turned', tier: inst.type === 'rock' ? 3 : 2 });
  if (MOVABLE.has(inst.type)) out.push({ kind: 'moved', tier: 2 });
  if (RESIZABLE.has(inst.type)) out.push({ kind: 'resize', tier: a > 1500 ? 2 : 3 });
  return out;
}

/** Applies a change to (a clone of) one instance; returns the changed instance and the region that differs. */
function applyChange(inst, c, rng) {
  const p = PROPS[inst.type];
  const after = clone(inst);
  let region;
  let label = c.label;
  switch (c.kind) {
    case 'detail': {
      c.tweak.apply(after.v, rng);
      region = union(instanceBox(inst, c.tweak.region(inst.v)), instanceBox(after, c.tweak.region(after.v)));
      break;
    }
    case 'missing': {
      after.hidden = true;
      region = instanceBox(inst);
      label = `${p.name} vanished`;
      break;
    }
    case 'recolor': {
      after.v[p.hueKey] = (after.v[p.hueKey] + recolorShift(rng)) % 360;
      region = instanceBox(inst);
      label = `${p.name} recoloured`;
      break;
    }
    case 'turned': {
      after.flip = !after.flip;
      region = union(instanceBox(inst), instanceBox(after));
      label = `${p.name} faces the other way`;
      break;
    }
    case 'moved': {
      const [bx0, , bx1] = propBox(inst.type, inst.v);
      const step = ((bx1 - bx0) * inst.s + 12) * (rng.chance(0.5) ? 1 : -1);
      after.x += step;
      region = union(instanceBox(inst), instanceBox(after));
      label = `${p.name} moved`;
      break;
    }
    case 'resize': {
      // big props change less, so a resize stays something you have to look for
      const grewUp = rng.chance(0.6);
      const big = area(instanceBox(inst)) > 2500;
      after.s *= grewUp ? (big ? 1.16 : 1.3) : big ? 0.86 : 0.76;
      region = union(instanceBox(inst), instanceBox(after));
      label = `${p.name} ${grewUp ? 'grew' : 'shrank'}`;
      break;
    }
    default:
      throw new Error(`unknown difference kind ${c.kind}`);
  }
  return { after, region, label };
}

/** Share of a region covered by props drawn after the changed one (in front of it). */
function occlusion(region, instances, fromIndex, skipId) {
  let covered = 0;
  for (let i = fromIndex + 1; i < instances.length; i++) {
    if (instances[i].id === skipId || instances[i].hidden) continue;
    covered += overlap(region, instanceBox(instances[i]));
  }
  return covered / Math.max(1, area(region));
}

/**
 * The boxes whose visibility decides fairness: for a whole-prop change, the prop itself before and after
 * (a union of a moved prop's two places would count the empty ground between them); for a detail, its region.
 */
const visibleBoxes = (kind, inst, after, region) =>
  kind === 'detail' ? [region] : kind === 'missing' ? [instanceBox(inst)] : [instanceBox(inst), instanceBox(after)];

/** True when a moved prop's new place lands on another prop standing on (about) the same ground line. */
function landsOnNeighbour(after, lists) {
  const box = instanceBox(after);
  const own = area(box);
  return lists.some((list) => list.some((o) => {
    if (o.id === after.id || o.hidden || Math.abs(o.y - after.y) > 16) return false;
    const ob = instanceBox(o);
    return overlap(box, ob) > 0.08 * Math.min(own, area(ob));
  }));
}

/**
 * Plants `difficulty.diffs` differences into a composed scene.
 * Returns { left, right, diffs }: the two instance lists and the difference records with their hit ellipses.
 */
export function plantDifferences(scene, difficulty, seed) {
  const rng = createRng(seed);
  const left = clone(scene.instances);
  const right = clone(scene.instances);
  const want = difficulty.diffs;
  const pool = [];
  left.forEach((inst, index) => {
    for (const c of candidatesFor(inst)) {
      if (c.tier > difficulty.tierMax) continue;
      const tierWeight = c.tier === 3 ? 0.35 + 1.6 * difficulty.tierBias : c.tier === 1 ? 1.5 - difficulty.tierBias : 1;
      const kindWeight = c.kind === 'detail' ? 1.5 : 1;
      pool.push({ ...c, index, weight: tierWeight * kindWeight * rng.range(0.6, 1.4) });
    }
  });
  const diffs = [];
  const usedInst = new Set();
  const perKind = {};
  const cap = (kind) => (kind === 'detail' ? Math.ceil(want * 0.6) : Math.ceil(want * 0.3));
  // the same change on two props of one type would read twice in the ledger ("A flower is missing" ×2):
  // each type:change is planted once, and repeats are only a fallback when the scene could not reach `want` without them
  const sameKey = (c, inst) => `${inst.type}:${c.kind === 'detail' ? c.tweak.id : c.kind}`;
  const usedKeys = new Set();
  const repeats = [];
  let guard = 0;
  const nextCandidate = () => {
    if (pool.length > 0) return pool.splice(rng.weighted(pool.map((c, i) => [i, c.weight])), 1)[0];
    return repeats.shift();
  };
  while (diffs.length < want && (pool.length > 0 || repeats.length > 0) && guard++ < 2000) {
    const fallback = pool.length === 0;
    const c = nextCandidate();
    const inst = left[c.index];
    if (usedInst.has(inst.id) || (perKind[c.kind] ?? 0) >= cap(c.kind)) continue;
    const key = sameKey(c, inst);
    if (!fallback && usedKeys.has(key)) {
      repeats.push(c);
      continue;
    }
    const { after, region, label } = applyChange(inst, c, rng);
    const w = region[2] - region[0], h = region[3] - region[1];
    const floor = c.kind === 'detail' ? DETAIL_MIN : { area: difficulty.minArea, w: 9, h: 7 };
    if (area(region) < floor.area || w < floor.w || h < floor.h) continue;
    if (region[0] < 6 || region[1] < 6 || region[2] > SW - 6 || region[3] > SH - 6) continue;
    if (diffs.some((d) => overlap(grow(d.region, GAP_X, GAP_Y), region) > 0)) continue;
    if (visibleBoxes(c.kind, inst, after, region).some((b) => occlusion(b, left, c.index, inst.id) > 0.3)) continue;
    if (c.kind === 'moved' && landsOnNeighbour(after, [left, right])) continue;
    // 'missing' is shown as an extra prop half the time: the change goes on whichever panel lacks it.
    let kind = c.kind;
    let finalLabel = label;
    if (c.kind === 'missing' && rng.chance(0.5)) {
      left[c.index] = after;
      kind = 'added';
      finalLabel = `Extra ${PROPS[inst.type].name.toLowerCase()}`;
    } else right[c.index] = after;
    usedInst.add(inst.id);
    usedKeys.add(key);
    perKind[c.kind] = (perKind[c.kind] ?? 0) + 1;
    const cx = (region[0] + region[2]) / 2, cy = (region[1] + region[3]) / 2;
    diffs.push({
      id: diffs.length, kind, label: finalLabel, tier: c.tier, region, cx, cy,
      rx: Math.max(w / 2 + 7, 15), ry: Math.max(h / 2 + 7, 15), instId: inst.id, prop: inst.type,
    });
  }
  return { left, right, diffs };
}

export { KINDS };
