// Harbour Cliffs props: a striped lighthouse, sailboats, buoys, gulls, a fisher's hut and crab pots.
import { hsl, inkOf, rect, rrect, poly, ellipse, circle, line, groundShadow, wash } from '../paint.js';

const INK = inkOf();

export const lighthouse = {
  name: 'Lighthouse', w: 34, h: 120, asym: false, hueKey: 'h',
  make: (r) => ({ h: r.pick([0, 210, 140]), bands: 3, gallery: true, door: true, flag: false }),
  box: () => [-20, -122, 20, 0],
  draw(g, v) {
    groundShadow(g, 34, 3);
    poly(g, [-15, 0, 15, 0, 9, -90, -9, -90], wash(g, -90, 0, 40, 20, 92, 8), INK, 1.2);
    for (let i = 0; i < v.bands; i++) { const y0 = -14 - i * 26, y1 = y0 - 12, k0 = 15 - (-y0 / 90) * 6, k1 = 15 - (-y1 / 90) * 6; poly(g, [-k0, y0, k0, y0, k1, y1, -k1, y1], hsl(v.h, 70, 48), INK, 0.8); }
    if (v.gallery) { rect(g, -13, -93, 26, 3, hsl(220, 15, 25), INK, 0.8); for (let i = -2; i <= 2; i++) line(g, i * 5.5, -93, i * 5.5, -99, INK, 0.8); line(g, -13, -99, 13, -99, INK, 1); }
    rect(g, -7, -110, 14, 17, hsl(50, 90, 75), INK, 1);
    poly(g, [-9, -110, 9, -110, 0, -120], hsl(v.h, 60, 35), INK, 1);
    if (v.flag) { line(g, 0, -120, 0, -130, INK, 1); poly(g, [0, -130, 8, -127, 0, -124], hsl(v.h + 180, 70, 55), INK, 0.7); }
    if (v.door) { g.beginPath(); g.moveTo(-4, 0); g.lineTo(-4, -9); g.arc(0, -9, 4, Math.PI, 0); g.lineTo(4, 0); g.closePath(); g.fillStyle = hsl(30, 40, 30); g.fill(); g.strokeStyle = INK; g.stroke(); }
  },
  lights: () => [[0, -102, 60]],
  tweaks: [
    { id: 'bands', label: 'Lighthouse lost a stripe', tier: 1, can: (v) => v.bands === 3, apply: (v) => { v.bands = 2; }, region: () => [-12, -92, 12, -64] },
    { id: 'gallery', label: 'Gallery railing gone', tier: 2, can: (v) => v.gallery, apply: (v) => { v.gallery = false; }, region: () => [-14, -101, 14, -89] },
    { id: 'flag', label: 'Flag atop the lighthouse', tier: 2, can: (v) => !v.flag, apply: (v) => { v.flag = true; }, region: () => [-3, -132, 10, -118] },
  ],
};

export const sailboat = {
  name: 'Sailboat', w: 50, h: 60, asym: true, hueKey: 'sail',
  make: (r) => ({ h: r.pick([210, 0, 30, 160]), sail: r.pick([45, 0, 200, 40]), jib: true, num: r.int(1, 9), pennant: r.chance(0.4) }),
  box: () => [-26, -62, 26, 0],
  draw(g, v, env) {
    g.beginPath(); g.moveTo(-24, -10); g.lineTo(26, -10); g.lineTo(18, 0); g.lineTo(-18, 0); g.closePath();
    g.fillStyle = hsl(v.h, 55, 40); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.1; g.stroke();
    line(g, 0, -10, 0, -58, INK, 1.4);
    poly(g, [-2, -14, -2, -56, -22, -14], hsl(v.sail, 40, 92), INK, 1);
    if (v.jib) poly(g, [2, -14, 2, -50, 18, -14], hsl(v.sail, 50, 82), INK, 0.9);
    // sail numbers stay readable when the boat is drawn turned around
    g.save(); g.translate(-9, -24); if (env.flip) g.scale(-1, 1);
    g.fillStyle = INK; g.font = 'bold 9px Georgia'; g.textAlign = 'center'; g.fillText(String(v.num), 0, 0);
    g.restore();
    if (v.pennant) poly(g, [0, -58, 9, -56, 0, -54], hsl(350, 75, 55), INK, 0.6);
  },
  tweaks: [
    { id: 'jib', label: 'Front sail lowered', tier: 1, can: (v) => v.jib, apply: (v) => { v.jib = false; }, region: () => [1, -51, 19, -13] },
    { id: 'num', label: 'Sail number changed', tier: 3, apply: (v) => { v.num = (v.num % 9) + 1; }, region: () => [-15, -33, -3, -20] },
    { id: 'pennant', label: 'Pennant at the masthead', tier: 2, can: (v) => !v.pennant, apply: (v) => { v.pennant = true; }, region: () => [-2, -60, 11, -52] },
  ],
};

export const buoy = {
  name: 'Buoy', w: 14, h: 22, asym: false, hueKey: 'h',
  make: (r) => ({ h: r.pick([0, 20, 140]), bell: false, top: 'cone' }),
  draw(g, v) {
    poly(g, [-7, -2, 7, -2, 4, -14, -4, -14], hsl(v.h, 80, 50), INK, 0.9);
    rect(g, -6, -9, 12, 3, hsl(0, 0, 95));
    if (v.top === 'cone') poly(g, [-3, -14, 3, -14, 0, -21], hsl(220, 10, 25), INK, 0.7);
    else circle(g, 0, -17, 3, hsl(220, 10, 25), INK, 0.7);
    if (v.bell) { line(g, 4, -14, 8, -18, INK, 0.8); circle(g, 9, -17, 2.3, hsl(45, 70, 50), INK, 0.6); }
  },
  tweaks: [
    { id: 'top', label: 'Buoy topmark changed', tier: 3, can: (v) => v.top === 'cone', apply: (v) => { v.top = 'ball'; }, region: () => [-4, -22, 4, -13] },
    { id: 'bell', label: 'Bell on the buoy', tier: 3, can: (v) => !v.bell, apply: (v) => { v.bell = true; }, region: () => [3, -21, 12, -13] },
  ],
};

export const gull = {
  name: 'Gull', w: 16, h: 14, asym: true, hueKey: 'h',
  make: () => ({ h: 210, beak: 45, fish: false }),
  draw(g, v) {
    ellipse(g, 0, -6, 7, 4.5, hsl(v.h, 10, 94), INK, 0.8);
    circle(g, -6, -10, 3.4, hsl(v.h, 10, 96), INK, 0.8);
    poly(g, [-9, -10, -13, -9.5, -9, -8.6], hsl(v.beak, 90, 55), INK, 0.5);
    poly(g, [-1, -8, 8, -8, 10, -4], hsl(v.h, 10, 55), INK, 0.6);
    line(g, -1, -2, -2, 0, hsl(30, 80, 50), 1); line(g, 2, -2, 2, 0, hsl(30, 80, 50), 1);
    if (v.fish) poly(g, [-13, -9, -19, -11, -19, -7], hsl(200, 30, 70), INK, 0.5);
  },
  tweaks: [
    { id: 'fish', label: 'Gull caught a fish', tier: 2, can: (v) => !v.fish, apply: (v) => { v.fish = true; }, region: () => [-20, -13, -9, -5] },
  ],
};

export const fishHut = {
  name: "Fisher's hut", w: 54, h: 50, asym: true, hueKey: 'h',
  make: (r) => ({ h: r.pick([200, 0, 160, 45]), net: true, chimney: true, window: r.chance(0.5) ? 'round' : 'square', oars: false }),
  draw(g, v) {
    groundShadow(g, 52, 3);
    rect(g, -24, -30, 48, 30, wash(g, -30, 0, v.h, 40, 55, 12), INK, 1.1);
    for (let i = 1; i < 5; i++) line(g, -24, -30 + i * 6, 24, -30 + i * 6, hsl(v.h, 30, 42), 0.6);
    poly(g, [-28, -30, 28, -30, 16, -46, -16, -46], hsl(10, 35, 32), INK, 1.1);
    if (v.chimney) rect(g, 10, -54, 6, 12, hsl(10, 20, 40), INK, 0.8);
    rect(g, -18, -20, 10, 20, hsl(30, 40, 28), INK, 0.8);
    if (v.window === 'round') circle(g, 8, -16, 5, hsl(210, 30, 28), INK, 0.8); else rect(g, 3, -21, 10, 9, hsl(210, 30, 28), INK, 0.8);
    if (v.net) { g.save(); g.strokeStyle = hsl(40, 30, 70); g.lineWidth = 0.6; for (let i = 0; i < 5; i++) { line(g, 16 + i * 2, -28, 18 + i * 2, -6, hsl(40, 30, 70), 0.6); line(g, 15, -26 + i * 5, 25, -26 + i * 5, hsl(40, 30, 70), 0.6); } g.restore(); }
    if (v.oars) { line(g, -30, 0, -22, -34, hsl(30, 40, 40), 2); line(g, -33, 0, -26, -34, hsl(30, 40, 40), 2); }
  },
  lights: () => [[8, -16, 16]],
  tweaks: [
    { id: 'net', label: 'Net taken down', tier: 2, can: (v) => v.net, apply: (v) => { v.net = false; }, region: () => [14, -29, 27, -5] },
    { id: 'window', label: 'Hut window reshaped', tier: 3, apply: (v) => { v.window = v.window === 'round' ? 'square' : 'round'; }, region: () => [2, -22, 14, -10] },
    { id: 'oars', label: 'Oars leaning on the hut', tier: 2, can: (v) => !v.oars, apply: (v) => { v.oars = true; }, region: () => [-35, -36, -20, 1] },
    { id: 'chimney', label: 'Hut chimney gone', tier: 2, can: (v) => v.chimney, apply: (v) => { v.chimney = false; }, region: () => [8, -56, 18, -42] },
  ],
};

export const rock = {
  name: 'Rock', w: 40, h: 22, asym: true, hueKey: 'h',
  make: (r) => ({ h: r.pick([210, 30]), moss: r.chance(0.5), crab: false, star: false }),
  draw(g, v) {
    poly(g, [-20, 0, -16, -14, -4, -22, 10, -18, 20, 0], wash(g, -22, 0, v.h, 10, 50, 16), INK, 1);
    if (v.moss) poly(g, [-14, -14, -4, -21, 4, -19, -6, -15], hsl(100, 40, 40, 0.9));
    if (v.crab) { ellipse(g, 10, -3, 5, 3, hsl(8, 80, 50), INK, 0.6); circle(g, 4, -6, 1.6, hsl(8, 80, 50)); circle(g, 16, -6, 1.6, hsl(8, 80, 50)); }
    if (v.star) poly(g, [-8, -8, -6.5, -5.5, -3.5, -5.5, -5.8, -3.5, -5, -0.5, -8, -2, -11, -0.5, -10.2, -3.5, -12.5, -5.5, -9.5, -5.5], hsl(20, 85, 58), INK, 0.5);
  },
  tweaks: [
    { id: 'crab', label: 'Crab on the rock', tier: 2, can: (v) => !v.crab, apply: (v) => { v.crab = true; }, region: () => [2, -9, 18, 1] },
    { id: 'star', label: 'Starfish on the rock', tier: 3, can: (v) => !v.star, apply: (v) => { v.star = true; }, region: () => [-13, -10, -3, 0] },
  ],
};

export const harborProps = { lighthouse, sailboat, buoy, gull, fishHut, rock };
