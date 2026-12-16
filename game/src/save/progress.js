// Progress store: stars, best scores and lanterns lit per scene, kept in localStorage between visits.
import { SCENES } from '../world/districts.js';

const KEY = 'lamplight.save.v1';

function blank() {
  return { stars: {}, best: {}, lit: {}, longNight: 0, muted: false };
}

let state = blank();

export function loadProgress() {
  try {
    const raw = localStorage.getItem(KEY);
    state = raw ? { ...blank(), ...JSON.parse(raw) } : blank();
  } catch {
    state = blank();
  }
  return state;
}

export function saveProgress() {
  try { localStorage.setItem(KEY, JSON.stringify(state)); } catch { /* storage may be unavailable: play on */ }
}

/** Replaces the whole save, used by the screenshot director to stage a consistent campaign. */
export function setProgress(next) { state = { ...blank(), ...next }; }
export const progress = () => state;

export function recordResult(sceneId, { stars, score, lit }) {
  state.stars[sceneId] = Math.max(state.stars[sceneId] ?? 0, stars);
  state.best[sceneId] = Math.max(state.best[sceneId] ?? 0, score);
  state.lit[sceneId] = Math.max(state.lit[sceneId] ?? 0, lit);
  saveProgress();
}

/** Long Night keeps only the most streets survived in one run. */
export function recordLongNight(streets) {
  state.longNight = Math.max(state.longNight ?? 0, streets);
  saveProgress();
}

/** A scene is open when it is the first, or the scene before it has at least one star. */
export const isUnlocked = (n) => n === 0 || (state.stars[SCENES[n - 1].id] ?? 0) > 0;

export function totals() {
  const stars = SCENES.reduce((s, sc) => s + (state.stars[sc.id] ?? 0), 0);
  const lit = SCENES.reduce((s, sc) => s + (state.lit[sc.id] ?? 0), 0);
  const cleared = SCENES.filter((sc) => (state.stars[sc.id] ?? 0) > 0).length;
  return { stars, lit, cleared };
}

/** The first scene not yet cleared, for the title screen's Continue button. */
export const nextScene = () => SCENES.find((sc) => !(state.stars[sc.id] > 0)) ?? SCENES[SCENES.length - 1];
