// Sky and wall props: drifting clouds, hot-air balloons, market banners, rooftop garden beds, deck chairs,
// skylights and alpine woodpiles — the pieces that fill the upper half of a scene and the empty terraces.
import { hsl, inkOf, rect, rrect, poly, ellipse, circle, line, groundShadow, wash } from '../paint.js';

const INK = inkOf();

export const cloud = {
  name: 'Cloud', w: 90, h: 34, asym: false, hueKey: 'h', sky: true,
  make: (r) => ({ h: 220, puffs: r.int(4, 5), wisp: false }),
  draw(g, v) {
    const pts = [[-30, -10, 16], [-12, -18, 20], [8, -20, 18], [26, -12, 15], [40, -8, 11]].slice(0, v.puffs);
    g.fillStyle = 'rgba(255,255,255,0.82)';
    for (const [x, y, r] of pts) { g.beginPath(); g.arc(x, y, r, 0, Math.PI * 2); g.fill(); }
    g.fillStyle = 'rgba(200,210,240,0.45)';
    g.fillRect(-44, -8, 92, 8);
    if (v.wisp) { g.fillStyle = 'rgba(255,255,255,0.7)'; g.beginPath(); g.ellipse(-52, -4, 12, 4, 0, 0, Math.PI * 2); g.fill(); }
  },
  tweaks: [
    { id: 'puffs', label: 'Cloud lost a puff', tier: 3, can: (v) => v.puffs === 5, apply: (v) => { v.puffs = 4; }, region: () => [30, -20, 52, 0] },
  ],
};

export const balloon = {
  name: 'Hot-air balloon', w: 34, h: 56, asym: false, hueKey: 'h', sky: true,
  make: (r) => ({ h: r.pick([0, 30, 200, 280, 140]), h2: 48, gores: 4, flag: false, sandbags: 2 }),
  draw(g, v) {
    for (let i = 0; i < v.gores; i++) {
      const a0 = -1 + (2 * i) / v.gores, a1 = -1 + (2 * (i + 1)) / v.gores;
      g.beginPath();
      g.moveTo(a0 * 4, -20);
      g.bezierCurveTo(a0 * 22, -30, a0 * 22, -58, 0, -58);
      g.bezierCurveTo(a1 * 22, -58, a1 * 22, -30, a1 * 4, -20);
      g.closePath();
      g.fillStyle = i % 2 ? hsl(v.h2, 85, 70) : hsl(v.h, 70, 52);
      g.fill();
    }
    g.beginPath(); g.moveTo(-4, -20); g.bezierCurveTo(-22, -30, -22, -58, 0, -58); g.bezierCurveTo(22, -58, 22, -30, 4, -20); g.closePath();
    g.strokeStyle = INK; g.lineWidth = 1.1; g.stroke();
    line(g, -4, -20, -5, -9, INK, 0.7); line(g, 4, -20, 5, -9, INK, 0.7);
    rect(g, -6, -9, 12, 9, hsl(30, 45, 40), INK, 0.9);
    for (let i = 0; i < v.sandbags; i++) ellipse(g, -6 + i * 12, -4, 2, 3, hsl(40, 30, 60), INK, 0.5);
    if (v.flag) { line(g, 0, -58, 0, -66, INK, 0.8); poly(g, [0, -66, 7, -64, 0, -62], hsl(v.h + 180, 70, 55), INK, 0.6); }
  },
  tweaks: [
    { id: 'gores', label: 'Balloon has more panels', tier: 2, can: (v) => v.gores === 4, apply: (v) => { v.gores = 6; }, region: () => [-18, -59, 18, -22] },
    { id: 'flag', label: 'Pennant atop the balloon', tier: 2, can: (v) => !v.flag, apply: (v) => { v.flag = true; }, region: () => [-2, -67, 9, -56] },
    { id: 'sandbags', label: 'Sandbag dropped', tier: 3, can: (v) => v.sandbags === 2, apply: (v) => { v.sandbags = 1; }, region: () => [3, -8, 9, 0] },
  ],
};

export const banner = {
  name: 'Wall banner', w: 22, h: 50, asym: false, hueKey: 'h',
  make: (r) => ({ h: r.pick([0, 210, 140, 280, 30]), emblem: r.pick(['sun', 'moon', 'key']), tails: 2 }),
  draw(g, v) {
    line(g, -14, -50, 14, -50, hsl(30, 30, 25), 2);
    const tail = v.tails === 2 ? [-11, -8, 0, -14, 11, -8] : [-11, -8, 0, -2, 11, -8];
    poly(g, [-11, -50, 11, -50, ...tail.slice(4), tail[2], tail[3], tail[0], tail[1]], wash(g, -50, -8, v.h, 60, 45, 12), INK, 1);
    if (v.emblem === 'sun') { circle(g, 0, -32, 5, hsl(48, 90, 62), INK, 0.6); for (let i = 0; i < 8; i++) { const a = (i * Math.PI) / 4; line(g, Math.cos(a) * 6.5, -32 + Math.sin(a) * 6.5, Math.cos(a) * 9, -32 + Math.sin(a) * 9, hsl(48, 90, 62), 1.2); } }
    else if (v.emblem === 'moon') { circle(g, 0, -32, 6, hsl(48, 80, 80)); circle(g, 2.5, -33.5, 5.2, hsl(v.h, 60, 45)); }
    else { circle(g, 0, -37, 3.5, 'transparent', hsl(48, 90, 62), 1.6); line(g, 0, -33.5, 0, -24, hsl(48, 90, 62), 1.6); line(g, 0, -26, 3, -26, hsl(48, 90, 62), 1.4); }
  },
  tweaks: [
    { id: 'emblem', label: 'Banner emblem changed', tier: 2, apply: (v) => { v.emblem = v.emblem === 'sun' ? 'moon' : v.emblem === 'moon' ? 'key' : 'sun'; }, region: () => [-10, -42, 10, -22] },
    { id: 'tails', label: 'Banner hem reshaped', tier: 3, can: (v) => v.tails === 2, apply: (v) => { v.tails = 1; }, region: () => [-11, -16, 11, -1] },
  ],
};

export const planterBed = {
  name: 'Planter bed', w: 70, h: 26, asym: false, hueKey: 'h',
  make: (r) => ({ h: r.pick([20, 30, 200]), crop: r.pick(['cabbage', 'carrot', 'tomato']), n: 5, cane: false }),
  box: (v) => [-35, v.cane ? -44 : -26, 35, 0],
  draw(g, v) {
    groundShadow(g, 68, 3);
    rect(g, -34, -12, 68, 12, wash(g, -12, 0, v.h, 40, 42, 12), INK, 1);
    rect(g, -32, -14, 64, 3, hsl(30, 40, 22));
    for (let i = 0; i < v.n; i++) {
      const x = -26 + i * 13;
      if (v.crop === 'cabbage') { circle(g, x, -18, 6, hsl(110, 45, 48), INK, 0.7); circle(g, x, -18, 2.8, hsl(100, 50, 64)); }
      else if (v.crop === 'carrot') { poly(g, [x - 4, -14, x, -26, x + 4, -14], hsl(120, 45, 38), INK, 0.6); circle(g, x, -14, 2.3, hsl(28, 90, 55)); }
      else { line(g, x, -14, x, -24, hsl(120, 40, 30), 1.2); circle(g, x - 2.5, -20, 2.8, hsl(6, 80, 52), INK, 0.5); circle(g, x + 2.5, -23, 2.5, hsl(6, 80, 52), INK, 0.5); }
    }
    if (v.cane) { line(g, 28, -14, 28, -42, hsl(40, 40, 50), 1.4); line(g, 20, -14, 28, -42, hsl(40, 40, 50), 1.2); }
  },
  tweaks: [
    { id: 'n', label: 'A plant pulled from the bed', tier: 2, can: (v) => v.n === 5, apply: (v) => { v.n = 4; }, region: () => [19, -28, 33, -11] },
    { id: 'cane', label: 'Bean canes in the bed', tier: 2, can: (v) => !v.cane, apply: (v) => { v.cane = true; }, region: () => [18, -44, 31, -13] },
  ],
};

export const deckChair = {
  name: 'Deck chair', w: 30, h: 28, asym: true, hueKey: 'h',
  make: (r) => ({ h: r.pick([0, 200, 45, 140]), stripes: true, book: false }),
  draw(g, v) {
    groundShadow(g, 26, 2.5);
    line(g, -12, 0, 8, -26, hsl(30, 40, 35), 2);
    line(g, 12, 0, -2, -12, hsl(30, 40, 35), 2);
    poly(g, [-10, -4, 6, -26, 12, -24, -2, -2], hsl(v.h, 65, 55), INK, 0.8);
    if (v.stripes) for (let i = 1; i < 3; i++) { const t = i / 3; line(g, -10 + 16 * t, -4 - 22 * t, -2 + 14 * t, -2 - 22 * t, hsl(0, 0, 96), 2); }
    if (v.book) rect(g, -5, -10, 7, 4, hsl(350, 60, 45), INK, 0.5);
  },
  tweaks: [
    { id: 'stripes', label: 'Deck chair stripes gone', tier: 2, can: (v) => v.stripes, apply: (v) => { v.stripes = false; }, region: () => [-11, -27, 13, -1] },
    { id: 'book', label: 'Book left on the chair', tier: 3, can: (v) => !v.book, apply: (v) => { v.book = true; }, region: () => [-7, -12, 4, -4] },
  ],
};

export const skylight = {
  name: 'Skylight', w: 36, h: 18, asym: false, hueKey: 'h',
  make: (r) => ({ h: r.pick([200, 30]), panes: 3, open: false }),
  box: (v) => [-18, v.open ? -30 : -18, 18, 0],
  draw(g, v) {
    poly(g, [-18, 0, 18, 0, 13, -16, -13, -16], hsl(220, 15, 30), INK, 1);
    for (let i = 0; i < v.panes; i++) { const x0 = -12 + (24 / v.panes) * i; poly(g, [x0 - 3 + i * 0.5, -2, x0 + 24 / v.panes - 4, -2, x0 + 24 / v.panes - 2, -14, x0 + 1, -14], hsl(200, 45, 70), INK, 0.6); }
    if (v.open) poly(g, [-13, -16, 13, -16, 10, -30, -10, -30], hsl(200, 45, 78, 0.9), INK, 0.8);
  },
  lights: () => [[0, -8, 18, 'window']],
  tweaks: [
    { id: 'open', label: 'Skylight propped open', tier: 2, can: (v) => !v.open, apply: (v) => { v.open = true; }, region: () => [-14, -31, 14, -14] },
    { id: 'panes', label: 'Skylight pane count', tier: 3, can: (v) => v.panes === 3, apply: (v) => { v.panes = 2; }, region: () => [-14, -16, 14, 0] },
  ],
};

export const woodpile = {
  name: 'Woodpile', w: 40, h: 26, asym: true, hueKey: 'h',
  make: (r) => ({ h: 28, rows: 3, axe: r.chance(0.4), snowcap: true }),
  box: (v) => [-20, -(v.rows * 7 + 10), 22, 0],
  draw(g, v) {
    groundShadow(g, 40, 3);
    for (let row = 0; row < v.rows; row++) {
      const n = 5 - row;
      for (let i = 0; i < n; i++) { const x = -16 + i * 8 + row * 4, y = -4 - row * 7; circle(g, x, y, 4, hsl(v.h, 40, 45), INK, 0.7); circle(g, x, y, 1.6, hsl(v.h, 40, 62)); }
    }
    if (v.snowcap) ellipse(g, -2 + (v.rows - 1) * 2, -v.rows * 7 - 2, 14, 3, 'rgba(250,252,255,0.95)');
    if (v.axe) { line(g, 16, 0, 22, -16, hsl(30, 40, 35), 1.6); poly(g, [19, -16, 25, -18, 24, -12], hsl(220, 10, 60), INK, 0.6); }
  },
  tweaks: [
    { id: 'axe', label: 'Axe by the woodpile', tier: 2, can: (v) => !v.axe, apply: (v) => { v.axe = true; }, region: () => [14, -19, 26, 1] },
    { id: 'rows', label: 'Woodpile stacked higher', tier: 2, can: (v) => v.rows === 3, apply: (v) => { v.rows = 4; }, region: () => [-8, -36, 12, -20] },
  ],
};

export const skywardProps = { cloud, balloon, banner, planterBed, deckChair, skylight, woodpile };
