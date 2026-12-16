// Lantern Market props: striped stalls, hanging lantern strings, pottery, rugs and a fortune teller's tent.
import { hsl, inkOf, rect, rrect, poly, ellipse, circle, line, groundShadow, wash } from '../paint.js';

const INK = inkOf();

export const stall = {
  name: 'Market stall', w: 70, h: 62, asym: false, hueKey: 'h',
  make: (r) => ({ h: r.pick([0, 200, 140, 40, 300, 20]), h2: 45, stripes: r.int(4, 5), goods: r.pick([10, 30, 50, 100, 280]), sign: r.int(0, 3), scale: r.chance(0.4), fringe: true }),
  draw(g, v) {
    groundShadow(g, 66, 3);
    for (const x of [-32, 30]) rect(g, x, -50, 3, 50, hsl(30, 35, 32), INK, 0.8);
    rect(g, -34, -22, 68, 22, wash(g, -22, 0, 30, 40, 44, 10), INK, 1.1);
    for (let i = 0; i < 6; i++) circle(g, -26 + i * 10.4, -25, 4.4, hsl(v.goods + (i % 2) * 14, 75, 56), INK, 0.7);
    const n = v.stripes, sw = 76 / n;
    for (let i = 0; i < n; i++) poly(g, [-38 + i * sw, -62, -38 + (i + 1) * sw, -62, -38 + (i + 1) * sw + 1, -48, -38 + i * sw - 1, -48], i % 2 ? hsl(v.h2, 85, 88) : hsl(v.h, 70, 50), INK, 0.8);
    if (v.fringe) for (let i = 0; i < n * 2; i++) { const x = -38 + i * sw / 2 + sw / 4; ellipse(g, x, -47, sw / 4, 3, i % 2 ? hsl(v.h2, 85, 88) : hsl(v.h, 70, 50), INK, 0.6); }
    rrect(g, -10, -15, 20, 10, 2, hsl(45, 40, 88), INK, 0.8);
    const glyphs = ['circle', 'tri', 'diamond', 'bar'];
    const gl = glyphs[v.sign];
    g.fillStyle = INK;
    if (gl === 'circle') circle(g, 0, -10, 3, INK);
    else if (gl === 'tri') poly(g, [-3.5, -7, 3.5, -7, 0, -13], INK);
    else if (gl === 'diamond') poly(g, [0, -14, 3.5, -10, 0, -6, -3.5, -10], INK);
    else rect(g, -5, -11, 10, 2.5, INK);
    if (v.scale) { line(g, 22, -50, 22, -38, INK, 0.8); line(g, 16, -38, 28, -38, INK, 1); ellipse(g, 16, -35, 3.5, 1.5, hsl(45, 60, 55), INK, 0.6); ellipse(g, 28, -35, 3.5, 1.5, hsl(45, 60, 55), INK, 0.6); }
  },
  tweaks: [
    { id: 'stripes', label: 'Awning has another stripe count', tier: 2, apply: (v) => { v.stripes = v.stripes === 4 ? 6 : 4; v.fringe = true; }, region: () => [-39, -63, 39, -44] },
    { id: 'sign', label: 'Symbol on the stall sign', tier: 2, apply: (v) => { v.sign = (v.sign + 2) % 4; }, region: () => [-11, -16, 11, -4] },
    { id: 'goods', label: 'Stall sells different fruit', tier: 1, apply: (v) => { v.goods = (v.goods + 160) % 360; }, region: () => [-32, -31, 32, -19] },
    { id: 'scale', label: 'Hanging scales', tier: 2, can: (v) => !v.scale, apply: (v) => { v.scale = true; }, region: () => [12, -51, 32, -32] },
    { id: 'awning2', label: 'Awning stripes recoloured', tier: 1, apply: (v) => { v.h2 = 190; }, region: () => [-39, -63, 39, -44] },
  ],
};

export const lanternString = {
  name: 'Lantern string', w: 160, h: 30, asym: false, hueKey: 'h', sky: true,
  make: (r) => ({ h: r.pick([0, 20, 340]), n: 6, odd: -1, tassels: true }),
  draw(g, v) {
    g.beginPath(); g.moveTo(-80, -30); g.quadraticCurveTo(0, -4, 80, -30); g.strokeStyle = INK; g.lineWidth = 1; g.stroke();
    for (let i = 0; i < v.n; i++) {
      const t = (i + 0.5) / 6, x = -80 + 160 * t, y = -30 + 26 * 2 * t * (1 - t) * 1.0;
      const hh = i === v.odd ? v.h + 180 : v.h;
      ellipse(g, x, y + 7, 6, 7.5, hsl(hh, 80, 55), INK, 0.9);
      rect(g, x - 3, y - 1, 6, 2.5, hsl(45, 60, 35));
      if (v.tassels) line(g, x, y + 14, x, y + 19, hsl(45, 80, 55), 1.2);
    }
  },
  lights: (v) => Array.from({ length: v.n }, (_, i) => { const t = (i + 0.5) / 6; return [-80 + 160 * t, -30 + 52 * t * (1 - t) + 7, 22]; }),
  tweaks: [
    { id: 'odd', label: 'One lantern a different colour', tier: 2, can: (v) => v.odd < 0, apply: (v) => { v.odd = 2; }, region: () => [-33, -24, -13, -3] },
    { id: 'n', label: 'A lantern is missing', tier: 2, can: (v) => v.n === 6, apply: (v) => { v.n = 5; }, region: () => [57, -30, 77, -10] },
  ],
};

export const amphora = {
  name: 'Clay jar', w: 18, h: 28, asym: false, hueKey: 'h',
  make: (r) => ({ h: r.pick([15, 25, 200]), handles: true, band: r.pick([45, 0, 190]), lid: false }),
  draw(g, v) {
    groundShadow(g, 14, 2);
    g.beginPath(); g.moveTo(-4, -26); g.lineTo(4, -26); g.quadraticCurveTo(4, -20, 9, -14); g.quadraticCurveTo(12, -4, 5, 0); g.lineTo(-5, 0); g.quadraticCurveTo(-12, -4, -9, -14); g.quadraticCurveTo(-4, -20, -4, -26); g.closePath();
    g.fillStyle = wash(g, -26, 0, v.h, 50, 48, 14); g.fill(); g.strokeStyle = INK; g.lineWidth = 1; g.stroke();
    line(g, -9, -12, 9, -12, hsl(v.band, 70, 55), 2);
    if (v.handles) { g.beginPath(); g.arc(-7, -19, 3.5, Math.PI * 0.5, Math.PI * 1.5); g.moveTo(7, -22.5); g.arc(7, -19, 3.5, -Math.PI * 0.5, Math.PI * 0.5); g.strokeStyle = INK; g.lineWidth = 1.2; g.stroke(); }
    if (v.lid) ellipse(g, 0, -27, 5, 2, hsl(v.h, 50, 40), INK, 0.7);
  },
  tweaks: [
    { id: 'handles', label: 'Jar has no handles', tier: 3, can: (v) => v.handles, apply: (v) => { v.handles = false; }, region: () => [-12, -24, 12, -14] },
    { id: 'band', label: 'Jar band recoloured', tier: 2, apply: (v) => { v.band = (v.band + 150) % 360; }, region: () => [-10, -15, 10, -9] },
  ],
};

export const rugRack = {
  name: 'Rug rack', w: 44, h: 48, asym: false, hueKey: 'h',
  make: (r) => ({ h: r.pick([350, 20, 210, 280]), motif: r.pick(['diamond', 'bands']), rugs: 2 }),
  draw(g, v) {
    groundShadow(g, 40, 2.5);
    for (const x of [-20, 18]) rect(g, x, -48, 2.5, 48, hsl(30, 30, 30), INK, 0.7);
    rect(g, -21, -48, 42, 2.5, hsl(30, 30, 30), INK, 0.7);
    for (let i = 0; i < v.rugs; i++) {
      const x = -16 + i * 17, hh = v.h + i * 40;
      rect(g, x, -45, 15, 36, hsl(hh, 60, 42), INK, 0.8);
      if (v.motif === 'diamond') poly(g, [x + 7.5, -38, x + 13, -27, x + 7.5, -16, x + 2, -27], hsl(hh + 170, 60, 70), INK, 0.6);
      else for (let k = 0; k < 4; k++) rect(g, x, -42 + k * 8, 15, 3, hsl(hh + 170, 60, 70));
    }
  },
  tweaks: [
    { id: 'motif', label: 'Rug pattern changed', tier: 2, apply: (v) => { v.motif = v.motif === 'diamond' ? 'bands' : 'diamond'; }, region: () => [-17, -46, 17, -8] },
    { id: 'rugs', label: 'A rug was sold', tier: 1, can: (v) => v.rugs === 2, apply: (v) => { v.rugs = 1; }, region: () => [0, -46, 17, -8] },
  ],
};

export const tent = {
  name: 'Fortune tent', w: 60, h: 66, asym: false, hueKey: 'h',
  make: (r) => ({ h: r.pick([270, 300, 230]), star: true, moon: false, open: true, pennant: r.chance(0.5) }),
  draw(g, v) {
    groundShadow(g, 58, 3);
    poly(g, [-30, 0, 30, 0, 22, -40, 0, -58, -22, -40], wash(g, -58, 0, v.h, 50, 40, 14), INK, 1.2);
    if (v.open) poly(g, [-9, 0, 9, 0, 0, -30], hsl(45, 70, 30), INK, 0.9);
    else line(g, 0, 0, 0, -30, INK, 1);
    if (v.star) poly(g, [-14, -30, -12, -26, -8, -26, -11, -23, -10, -19, -14, -21, -18, -19, -17, -23, -20, -26, -16, -26], hsl(48, 90, 65), INK, 0.6);
    if (v.moon) { circle(g, 15, -26, 5, hsl(48, 90, 70), INK, 0.6); circle(g, 17, -27, 4.2, hsl(v.h, 50, 42)); }
    line(g, 0, -58, 0, -66, INK, 1.2);
    if (v.pennant) poly(g, [0, -66, 10, -63, 0, -60], hsl(45, 85, 55), INK, 0.7);
  },
  lights: (v) => (v.open ? [[0, -10, 24]] : []),
  tweaks: [
    { id: 'moon', label: 'Moon sewn on the tent', tier: 2, can: (v) => !v.moon, apply: (v) => { v.moon = true; }, region: () => [9, -32, 21, -20] },
    { id: 'star', label: 'Star missing from the tent', tier: 2, can: (v) => v.star, apply: (v) => { v.star = false; }, region: () => [-21, -31, -7, -18] },
    { id: 'open', label: 'Tent flap closed', tier: 1, can: (v) => v.open, apply: (v) => { v.open = false; }, region: () => [-10, -31, 10, 0] },
  ],
};

export const marketProps = { stall, lanternString, amphora, rugRack, tent };
