// Scene renderer: paints a planted scene into cached layers per panel — the day world, its night twin
// and an additive lamp-glow layer — so each frame only has to blend them by the hour.
import { createRng } from '../core/rng.js';
import { PROPS } from '../art/props/index.js';
import { BACKDROPS, SW, SH } from '../art/backdrops.js';

function makeCanvas(w, h) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  return c;
}

function drawInstances(g, list, env) {
  for (const inst of list) {
    if (inst.hidden) continue;
    g.save();
    g.translate(inst.x, inst.y);
    g.scale(inst.s * (inst.flip ? -1 : 1), inst.s);
    PROPS[inst.type].draw(g, inst.v, { ...env, flip: inst.flip });
    g.restore();
  }
}

/** Every lamp, lantern and lit window of a panel in scene coordinates: [x, y, radius, kind]. */
export function collectLights(list) {
  const out = [];
  for (const inst of list) {
    const p = PROPS[inst.type];
    if (inst.hidden || !p.lights) continue;
    for (const [lx, ly, r, kind] of p.lights(inst.v)) out.push([inst.x + (inst.flip ? -lx : lx) * inst.s, inst.y + ly * inst.s, r * inst.s, kind ?? 'lamp']);
  }
  return out;
}

function paintWorld(scene, list, scale) {
  const c = makeCanvas(Math.round(SW * scale), Math.round(SH * scale));
  const g = c.getContext('2d');
  g.scale(scale, scale);
  BACKDROPS[scene.district](g, createRng(scene.backdropSeed));
  drawInstances(g, list, { snow: scene.snow });
  return c;
}

function paintNight(day) {
  const c = makeCanvas(day.width, day.height);
  const g = c.getContext('2d');
  g.drawImage(day, 0, 0);
  g.globalCompositeOperation = 'source-atop';
  g.fillStyle = 'rgba(14,16,48,0.74)';
  g.fillRect(0, 0, c.width, c.height);
  return c;
}

function paintGlow(list, scale) {
  const c = makeCanvas(Math.round(SW * scale), Math.round(SH * scale));
  const g = c.getContext('2d');
  g.scale(scale, scale);
  for (const [x, y, r, kind] of collectLights(list)) {
    const grad = g.createRadialGradient(x, y, 0, x, y, r);
    if (kind === 'window') {
      grad.addColorStop(0, 'rgba(255,214,120,0.95)');
      grad.addColorStop(0.35, 'rgba(255,170,70,0.45)');
      grad.addColorStop(1, 'rgba(255,140,40,0)');
    } else {
      grad.addColorStop(0, 'rgba(255,236,170,1)');
      grad.addColorStop(0.25, 'rgba(255,196,90,0.6)');
      grad.addColorStop(1, 'rgba(255,150,50,0)');
    }
    g.fillStyle = grad;
    g.fillRect(x - r, y - r, r * 2, r * 2);
  }
  return c;
}

/** Paints one panel (a list of instances) into its cached day, night and glow layers. */
export function renderPanelArt(scene, list, scale = 1) {
  const day = paintWorld(scene, list, scale);
  return { day, night: paintNight(day), glow: paintGlow(list, scale), scale };
}

/** Paints both panels of a planted scene into their cached layers at the given pixel scale. */
export function renderSceneArt(scene, planted, scale = 1) {
  return { left: renderPanelArt(scene, planted.left, scale), right: renderPanelArt(scene, planted.right, scale), scale };
}
