// Hunt session: the rules of one scene. The daylight clock is the timer — misses and hints spend daylight —
// finds chain into sparks for bonus points, and night falling ends the hunt.
import { composeScene } from '../world/composer.js';
import { plantDifferences } from '../world/mutator.js';
import { hitDifference } from './hitTest.js';

export const MISS_COST = 4; // seconds of daylight a wrong click costs
export const HINT_COST = 6; // seconds of daylight a lantern beam costs
export const CHAIN_WINDOW = 7; // seconds between finds that keep a spark chain alive

export function createHunt(def, district) {
  const scene = composeScene(district, def.seed);
  const planted = plantDifferences(scene, def.difficulty, def.seed + 1);
  return {
    def, district, scene, planted, diffs: planted.diffs,
    found: [], // [{ id, t, chain, order }]
    elapsed: 0, penalty: 0, daylight: def.difficulty.daylight,
    hints: def.difficulty.hints, hint: null,
    misses: 0, missTimes: [], sputterUntil: -1,
    chain: 0, bestChain: 0, lastFind: -99, score: 0,
    status: 'play', events: [],
  };
}

export const isFound = (h, id) => h.found.some((f) => f.id === id);
export const remaining = (h) => h.diffs.length - h.found.length;
export const hourOf = (h) => Math.min(1, (h.elapsed + h.penalty) / h.daylight);
export const daylightLeft = (h) => Math.max(0, h.daylight - h.elapsed - h.penalty);

export function tickHunt(h, dt) {
  if (h.status !== 'play') return;
  h.elapsed += dt;
  checkNightfall(h);
}

/** A click at scene coordinates (x, y) on one panel. */
export function clickHunt(h, x, y, side) {
  if (h.status !== 'play') return;
  if (h.elapsed < h.sputterUntil) { h.events.push({ type: 'sputtering', x, y, side }); return; }
  const d = hitDifference(h.diffs, x, y, (c) => !isFound(h, c.id));
  if (d) {
    h.chain = h.elapsed - h.lastFind <= CHAIN_WINDOW ? h.chain + 1 : 1;
    h.bestChain = Math.max(h.bestChain, h.chain);
    h.lastFind = h.elapsed;
    const gain = 100 + 25 * d.tier + 50 * (h.chain - 1);
    h.score += gain;
    h.found.push({ id: d.id, t: h.elapsed, chain: h.chain, order: h.found.length + 1 });
    if (h.hint && h.hint.id === d.id) h.hint = null;
    h.events.push({ type: 'find', diff: d, chain: h.chain, gain, side });
    if (remaining(h) === 0) {
      h.status = 'won';
      h.score += Math.round(daylightLeft(h) * 10) + h.hints * 150;
      h.events.push({ type: 'won' });
    }
    return;
  }
  if (hitDifference(h.diffs, x, y, (c) => isFound(h, c.id))) return; // re-clicking a lit lantern is free
  h.misses += 1;
  h.penalty += MISS_COST;
  h.chain = 0;
  h.missTimes.push(h.elapsed);
  h.events.push({ type: 'miss', x, y, side });
  const recent = h.missTimes.filter((t) => h.elapsed - t < 2.5);
  if (recent.length >= 3) { h.sputterUntil = h.elapsed + 1.5; h.missTimes = []; h.events.push({ type: 'sputter' }); }
  checkNightfall(h);
}

/** Ends the hunt once spent daylight (time plus penalties) reaches the whole evening. */
function checkNightfall(h) {
  if (h.status === 'play' && hourOf(h) >= 1) { h.status = 'night'; h.events.push({ type: 'nightfall' }); }
}

/** Lights a lantern beam on an unfound difference: the subtlest one left, so the hint is worth its cost. */
export function useHint(h) {
  if (h.status !== 'play' || h.hints <= 0 || h.hint) return false;
  const open = h.diffs.filter((d) => !isFound(h, d.id));
  if (!open.length) return false;
  open.sort((a, b) => b.tier - a.tier || a.rx * a.ry - b.rx * b.ry);
  h.hint = { id: open[0].id, t0: h.elapsed };
  h.hints -= 1;
  h.penalty += HINT_COST;
  h.events.push({ type: 'hint', diff: open[0] });
  checkNightfall(h);
  return true;
}

/** Stars for a finished hunt: three for a quick, clean round, none if night fell first. */
export function starsFor(h) {
  if (h.status !== 'won') return 0;
  const left = 1 - hourOf(h);
  if (left >= 0.4 && h.misses <= 3) return 3;
  if (left >= 0.15) return 2;
  return 1;
}
