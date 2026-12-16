// Snowbound Pass props: timber chalets, a snowman, sleds, a cable-car gondola and a little rack railway.
import { hsl, inkOf, rect, rrect, poly, ellipse, circle, line, groundShadow, wash } from '../paint.js';

const INK = inkOf();

export const chalet = {
  name: 'Chalet', w: 66, h: 64, asym: false, hueKey: 'h',
  make: (r) => ({ h: r.pick([20, 28, 12]), shutter: r.pick([0, 140, 210]), balcony: r.chance(0.6), hearts: true, chimney: true, wreath: false, icicles: r.chance(0.5) }),
  box: () => [-36, -72, 36, 0],
  draw(g, v) {
    groundShadow(g, 64, 3);
    rect(g, -26, -38, 52, 38, wash(g, -38, 0, v.h, 45, 40, 12), INK, 1.1);
    for (let i = 1; i < 6; i++) line(g, -26, -38 + i * 6.3, 26, -38 + i * 6.3, hsl(v.h, 40, 28), 0.6);
    poly(g, [-34, -36, 34, -36, 0, -62], hsl(v.h, 30, 28), INK, 1.2);
    poly(g, [-36, -34, -34, -38, 0, -64, 34, -38, 36, -34, 0, -60], 'rgba(250,252,255,0.95)', INK, 0.8);
    if (v.chimney) { rect(g, 14, -60, 7, 14, hsl(10, 25, 40), INK, 0.8); rect(g, 13, -62, 9, 3, 'rgba(250,252,255,0.95)'); }
    for (const x of [-17, 9]) {
      rect(g, x, -30, 9, 11, hsl(210, 30, 26), INK, 0.8);
      rect(g, x - 3.5, -30, 3, 11, hsl(v.shutter, 50, 40), INK, 0.5); rect(g, x + 9.5, -30, 3, 11, hsl(v.shutter, 50, 40), INK, 0.5);
      if (v.hearts) { circle(g, x - 2.5, -25, 0.9, hsl(45, 80, 80)); circle(g, x + 10.5, -25, 0.9, hsl(45, 80, 80)); }
    }
    rect(g, -4, -14, 9, 14, hsl(v.h, 50, 25), INK, 0.8);
    if (v.balcony) { rect(g, -24, -19, 48, 2.5, hsl(v.h, 40, 30), INK, 0.6); for (let i = 0; i < 9; i++) line(g, -22 + i * 5.5, -19, -22 + i * 5.5, -13, hsl(v.h, 40, 30), 1); }
    if (v.wreath) { circle(g, 0, -46, 4.5, 'transparent'); g.strokeStyle = hsl(130, 50, 30); g.lineWidth = 2.4; g.stroke(); circle(g, 0, -42, 1.4, hsl(0, 80, 50)); }
    if (v.icicles) for (let i = 0; i < 8; i++) { const x = -28 + i * 8; poly(g, [x - 1.5, -35, x + 1.5, -35, x, -30 + (i % 3)], 'rgba(220,240,255,0.9)'); }
  },
  lights: () => [[-12.5, -24.5, 14, 'window'], [13.5, -24.5, 14, 'window']],
  tweaks: [
    { id: 'shutter', label: 'Shutters repainted', tier: 1, apply: (v) => { v.shutter = (v.shutter + 140) % 360; }, region: () => [-21, -31, 22, -18] },
    { id: 'wreath', label: 'Wreath in the gable', tier: 2, can: (v) => !v.wreath, apply: (v) => { v.wreath = true; }, region: () => [-7, -52, 7, -39] },
    { id: 'chimney', label: 'Chimney missing', tier: 2, can: (v) => v.chimney, apply: (v) => { v.chimney = false; }, region: () => [12, -63, 23, -45] },
    { id: 'balcony', label: 'Balcony rail added', tier: 2, can: (v) => !v.balcony, apply: (v) => { v.balcony = true; }, region: () => [-25, -20, 25, -12] },
  ],
};

export const snowman = {
  name: 'Snowman', w: 26, h: 44, asym: false, hueKey: 'h',
  make: (r) => ({ h: r.pick([0, 210, 140]), hat: true, scarf: true, buttons: 3, arms: true }),
  draw(g, v) {
    groundShadow(g, 24, 3);
    circle(g, 0, -10, 11, wash(g, -21, 0, 210, 30, 94, 8), INK, 1);
    circle(g, 0, -27, 8, wash(g, -35, -19, 210, 30, 95, 8), INK, 1);
    circle(g, 0, -39, 6, wash(g, -45, -33, 210, 30, 96, 8), INK, 1);
    circle(g, -2, -40, 0.9, INK); circle(g, 2, -40, 0.9, INK);
    poly(g, [0, -38, 6, -37, 0, -36.5], hsl(25, 90, 55));
    for (let i = 0; i < v.buttons; i++) circle(g, 0, -30 + i * 4.5, 1.1, INK);
    if (v.scarf) { rect(g, -6, -34, 12, 3, hsl(v.h, 75, 50), INK, 0.5); rect(g, 2, -32, 3, 7, hsl(v.h, 75, 50), INK, 0.5); }
    if (v.hat) { rect(g, -6, -46, 12, 2, hsl(220, 10, 15)); rect(g, -4, -53, 8, 7, hsl(220, 10, 15)); }
    if (v.arms) { line(g, -7, -28, -15, -34, hsl(30, 40, 30), 1.3); line(g, 7, -28, 15, -32, hsl(30, 40, 30), 1.3); }
  },
  tweaks: [
    { id: 'hat', label: 'Snowman lost its hat', tier: 1, can: (v) => v.hat, apply: (v) => { v.hat = false; }, region: () => [-7, -54, 7, -44] },
    { id: 'scarf', label: 'Scarf recoloured', tier: 2, apply: (v) => { v.h = (v.h + 150) % 360; }, region: () => [-7, -35, 7, -24] },
    { id: 'buttons', label: 'A button fell off', tier: 3, can: (v) => v.buttons === 3, apply: (v) => { v.buttons = 2; }, region: () => [-3, -24, 3, -19] },
    { id: 'arms', label: 'Stick arms missing', tier: 2, can: (v) => v.arms, apply: (v) => { v.arms = false; }, region: () => [-16, -36, 16, -26] },
  ],
};

export const sled = {
  name: 'Sled', w: 30, h: 12, asym: true, hueKey: 'h',
  make: (r) => ({ h: r.pick([0, 210, 45]), rope: true, parcel: false }),
  draw(g, v) {
    groundShadow(g, 28, 2);
    g.beginPath(); g.moveTo(-14, -1); g.lineTo(10, -1); g.quadraticCurveTo(16, -1, 15, -6); g.strokeStyle = INK; g.lineWidth = 1.4; g.stroke();
    rect(g, -12, -8, 22, 4, hsl(v.h, 60, 45), INK, 0.8);
    line(g, -8, -4, -8, -1, INK, 1); line(g, 6, -4, 6, -1, INK, 1);
    if (v.rope) { g.beginPath(); g.moveTo(14, -6); g.quadraticCurveTo(20, 0, 24, -2); g.strokeStyle = hsl(40, 40, 50); g.lineWidth = 1; g.stroke(); }
    if (v.parcel) { rect(g, -8, -15, 10, 7, hsl(140, 40, 40), INK, 0.6); line(g, -3, -15, -3, -8, hsl(0, 80, 55), 1.2); }
  },
  tweaks: [
    { id: 'parcel', label: 'Parcel on the sled', tier: 2, can: (v) => !v.parcel, apply: (v) => { v.parcel = true; }, region: () => [-10, -17, 4, -7] },
    { id: 'rope', label: 'Sled rope gone', tier: 3, can: (v) => v.rope, apply: (v) => { v.rope = false; }, region: () => [12, -8, 26, 0] },
  ],
};

export const gondola = {
  name: 'Cable car', w: 36, h: 44, asym: false, hueKey: 'h', sky: true,
  make: (r) => ({ h: r.pick([0, 45, 200]), windows: 3, roofLamp: false, stripe: true }),
  draw(g, v) {
    line(g, 0, -44, 0, -30, INK, 1.4);
    circle(g, 0, -44, 3, hsl(220, 10, 30), INK, 0.7);
    rrect(g, -16, -30, 32, 26, 4, hsl(v.h, 65, 50), INK, 1.1);
    for (let i = 0; i < v.windows; i++) rect(g, -13 + i * (26 / v.windows) + 1, -26, 26 / v.windows - 2.5, 10, hsl(200, 40, 85), INK, 0.6);
    if (v.stripe) rect(g, -16, -12, 32, 3, hsl(0, 0, 96));
    if (v.roofLamp) circle(g, 10, -32, 2.2, hsl(48, 95, 60), INK, 0.6);
  },
  lights: () => [[0, -20, 20]],
  tweaks: [
    { id: 'windows', label: 'Cable car window count', tier: 2, can: (v) => v.windows === 3, apply: (v) => { v.windows = 2; }, region: () => [-14, -27, 14, -15] },
    { id: 'roofLamp', label: 'Lamp on the cable car', tier: 3, can: (v) => !v.roofLamp, apply: (v) => { v.roofLamp = true; }, region: () => [6, -36, 14, -28] },
  ],
};

export const signpost = {
  name: 'Signpost', w: 30, h: 40, asym: true, hueKey: 'h',
  make: (r) => ({ h: r.pick([30, 0]), arms: 2, snowcap: true }),
  draw(g, v) {
    groundShadow(g, 10, 2);
    rect(g, -1.5, -38, 3, 38, hsl(30, 35, 30), INK, 0.7);
    poly(g, [1, -36, 14, -36, 18, -32.5, 14, -29, 1, -29], hsl(v.h, 50, 55), INK, 0.7);
    if (v.arms === 2) poly(g, [-1, -26, -14, -26, -18, -22.5, -14, -19, -1, -19], hsl(v.h + 30, 50, 55), INK, 0.7);
    if (v.snowcap) ellipse(g, 0, -39, 3.5, 1.8, 'rgba(250,252,255,0.95)');
  },
  tweaks: [
    { id: 'arms', label: 'Signpost arm missing', tier: 2, can: (v) => v.arms === 2, apply: (v) => { v.arms = 1; }, region: () => [-19, -27, 0, -18] },
  ],
};

export const alpineProps = { chalet, snowman, sled, gondola, signpost };
