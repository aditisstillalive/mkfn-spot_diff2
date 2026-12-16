// Sky and hour: the dusk clock made visible. Paints a panel's sky, sun, moon and stars for an hour in [0, 1]
// (0 = late afternoon, 1 = full night) and blends the cached day/night/glow layers to match.
import { SW, SH } from '../art/backdrops.js';

const STOPS = [
  [0.0, '#8ec5e8', '#eef2df'],
  [0.4, '#7ea8da', '#ffe0a6'],
  [0.68, '#5b5aa0', '#ff9c6e'],
  [0.86, '#272d63', '#7b4f7e'],
  [1.0, '#0f1433', '#2c2a58'],
];

const hex = (h) => [parseInt(h.slice(1, 3), 16), parseInt(h.slice(3, 5), 16), parseInt(h.slice(5, 7), 16)];
const mix = (a, b, t) => { const A = hex(a), B = hex(b); return `rgb(${A.map((v, i) => Math.round(v + (B[i] - v) * t)).join(',')})`; };
export const smoothstep = (a, b, x) => { const t = Math.min(1, Math.max(0, (x - a) / (b - a))); return t * t * (3 - 2 * t); };

/** Sky colours [top, bottom] at an hour, optionally tinted by the district's own daylight pair. */
export function skyColors(hour, dayPair) {
  const stops = STOPS.map((s, i) => (i === 0 && dayPair ? [0, dayPair[0], dayPair[1]] : s));
  for (let i = 1; i < stops.length; i++) {
    if (hour <= stops[i][0]) {
      const [h0, t0, b0] = stops[i - 1], [h1, t1, b1] = stops[i];
      const t = (hour - h0) / (h1 - h0);
      return [mix(t0, t1, t), mix(b0, b1, t)];
    }
  }
  return [stops[stops.length - 1][1], stops[stops.length - 1][2]];
}

/** Where the sun stands at an hour, in scene coordinates. */
export const sunAt = (hour) => ({ x: SW * (0.14 + 0.72 * hour), y: 46 + 190 * Math.pow(hour, 1.6), alpha: 1 - smoothstep(0.84, 0.98, hour) });

/** Draws a whole panel (sky, sun, world layers, lamp glow) at scene scale into the current transform. */
export function drawPanelAt(g, art, hour, time, dayPair, grain) {
  const [top, bottom] = skyColors(hour, dayPair);
  const sky = g.createLinearGradient(0, 0, 0, SH * 0.7);
  sky.addColorStop(0, top);
  sky.addColorStop(1, bottom);
  g.fillStyle = sky;
  g.fillRect(0, 0, SW, SH);
  // stars
  const starA = smoothstep(0.72, 0.95, hour);
  if (starA > 0) {
    g.fillStyle = `rgba(255,250,230,${starA * 0.9})`;
    for (let i = 0; i < 40; i++) {
      const x = (i * 157.3) % SW, y = (i * 61.7) % 190;
      const tw = 0.6 + 0.4 * Math.sin(time * 2 + i);
      g.fillRect(x, y, 1.4 * tw, 1.4 * tw);
    }
  }
  // sun
  const sun = sunAt(hour);
  const sunCol = hour < 0.5 ? '255,244,200' : hour < 0.75 ? '255,196,120' : '255,120,80';
  if (sun.alpha > 0) {
    // the sun swells and reddens as it sinks
    const r = 15 + 7 * smoothstep(0.4, 0.9, hour);
    g.globalAlpha = sun.alpha;
    const halo = g.createRadialGradient(sun.x, sun.y, 4, sun.x, sun.y, r * 5);
    halo.addColorStop(0, `rgba(${sunCol},0.75)`);
    halo.addColorStop(1, `rgba(${sunCol},0)`);
    g.fillStyle = halo;
    g.fillRect(sun.x - r * 5, sun.y - r * 5, r * 10, r * 10);
    g.beginPath();
    g.arc(sun.x, sun.y, r, 0, Math.PI * 2);
    g.fillStyle = `rgb(${sunCol})`;
    g.fill();
    g.globalAlpha = 1;
  }
  // moon
  const moonA = smoothstep(0.7, 0.95, hour);
  if (moonA > 0) {
    g.globalAlpha = moonA;
    g.beginPath(); g.arc(70, 54, 12, 0, Math.PI * 2); g.fillStyle = '#fff6da'; g.fill();
    g.beginPath(); g.arc(76, 50, 10.5, 0, Math.PI * 2); g.fillStyle = top; g.fill();
    g.globalAlpha = 1;
  }
  const s = 1 / art.scale;
  g.save();
  g.scale(s, s);
  g.drawImage(art.day, 0, 0);
  const dark = smoothstep(0.28, 1, hour) * 0.92;
  if (dark > 0) { g.globalAlpha = dark; g.drawImage(art.night, 0, 0); }
  const glow = smoothstep(0.5, 0.86, hour);
  if (glow > 0) { g.globalAlpha = glow; g.globalCompositeOperation = 'lighter'; g.drawImage(art.glow, 0, 0); }
  g.restore();
  // warm evening wash
  const warm = Math.sin(Math.PI * smoothstep(0.25, 0.9, hour)) * 0.18;
  if (warm > 0) { g.fillStyle = `rgba(255,140,60,${warm})`; g.globalCompositeOperation = 'soft-light'; g.fillRect(0, 0, SW, SH); g.globalCompositeOperation = 'source-over'; }
  if (grain) g.drawImage(grain, 0, 0, SW, SH);
}
