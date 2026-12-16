// Orchard Terraces props: a windmill, beehives, a scarecrow, hay, carts and picket fences.
import { hsl, inkOf, rect, rrect, poly, ellipse, circle, line, groundShadow, wash } from '../paint.js';

const INK = inkOf();

export const windmill = {
  name: 'Windmill', w: 60, h: 110, asym: false, hueKey: 'h',
  make: (r) => ({ h: r.pick([30, 10, 200]), blades: 4, door: true, window: true, flag: false }),
  box: () => [-40, -112, 40, 0],
  draw(g, v) {
    groundShadow(g, 44, 3);
    poly(g, [-20, 0, 20, 0, 12, -66, -12, -66], wash(g, -66, 0, 40, 25, 80, 12), INK, 1.2);
    poly(g, [-15, -66, 15, -66, 0, -82], hsl(v.h, 45, 40), INK, 1.1);
    if (v.door) { g.beginPath(); g.moveTo(-5, 0); g.lineTo(-5, -10); g.arc(0, -10, 5, Math.PI, 0); g.lineTo(5, 0); g.closePath(); g.fillStyle = hsl(v.h, 45, 32); g.fill(); g.strokeStyle = INK; g.stroke(); }
    if (v.window) rect(g, -3.5, -44, 7, 9, hsl(210, 30, 28), INK, 0.8);
    if (v.flag) { line(g, 0, -82, 0, -94, INK, 1); poly(g, [0, -94, 9, -91, 0, -88], hsl(350, 75, 55), INK, 0.7); }
    g.save(); g.translate(0, -66);
    for (let i = 0; i < v.blades; i++) {
      g.save(); g.rotate((i / v.blades) * Math.PI * 2 + 0.4);
      rect(g, -1.5, -44, 3, 44, hsl(30, 30, 30), INK, 0.6);
      rect(g, 1.5, -42, 9, 30, hsl(40, 30, 90, 0.95), INK, 0.8);
      for (let k = 1; k < 4; k++) line(g, 1.5, -42 + k * 7.5, 10.5, -42 + k * 7.5, hsl(30, 20, 50), 0.6);
      g.restore();
    }
    circle(g, 0, 0, 3.5, hsl(30, 30, 25), INK, 0.8);
    g.restore();
  },
  lights: (v) => (v.window ? [[0, -40, 18]] : []),
  tweaks: [
    { id: 'blades', label: 'Windmill has three sails', tier: 1, can: (v) => v.blades === 4, apply: (v) => { v.blades = 3; }, region: () => [-36, -110, 36, -26] },
    { id: 'flag', label: 'Flag on the windmill cap', tier: 2, can: (v) => !v.flag, apply: (v) => { v.flag = true; }, region: () => [-3, -96, 11, -82] },
    { id: 'window', label: 'Windmill window bricked up', tier: 3, can: (v) => v.window, apply: (v) => { v.window = false; }, region: () => [-6, -46, 6, -33] },
  ],
};

export const beehive = {
  name: 'Beehive', w: 20, h: 26, asym: false, hueKey: 'h',
  make: (r) => ({ h: r.pick([45, 40]), rings: 4, bees: r.int(1, 2), stand: true }),
  draw(g, v) {
    groundShadow(g, 18, 2);
    if (v.stand) rect(g, -8, -5, 16, 5, hsl(25, 35, 32), INK, 0.8);
    for (let i = 0; i < v.rings; i++) { const w = 18 - i * 3.2; ellipse(g, 0, -9 - i * 5, w / 2, 3.6, hsl(v.h, 70, 55 + i * 3), INK, 0.8); }
    circle(g, 0, -8, 1.8, INK);
    for (let i = 0; i < v.bees; i++) { const bx = 8 + i * 5, by = -22 + i * 6; ellipse(g, bx, by, 2.2, 1.6, hsl(48, 90, 50), INK, 0.5); ellipse(g, bx, by - 2, 1.5, 1, 'rgba(255,255,255,0.8)'); }
  },
  tweaks: [
    { id: 'rings', label: 'Hive is shorter', tier: 2, can: (v) => v.rings === 4, apply: (v) => { v.rings = 3; }, region: () => [-6, -29, 6, -20] },
    { id: 'bees', label: 'Another bee buzzing', tier: 3, can: (v) => v.bees === 1, apply: (v) => { v.bees = 2; }, region: () => [9, -20, 17, -12] },
  ],
};

export const scarecrow = {
  name: 'Scarecrow', w: 34, h: 52, asym: false, hueKey: 'h',
  make: (r) => ({ h: r.pick([210, 0, 120]), hat: true, crow: false, patch: false }),
  draw(g, v) {
    groundShadow(g, 14, 2);
    line(g, 0, 0, 0, -44, hsl(30, 35, 30), 2.4);
    line(g, -16, -34, 16, -34, hsl(30, 35, 30), 2.2);
    poly(g, [-10, -36, 10, -36, 8, -16, -8, -16], hsl(v.h, 45, 45), INK, 0.9);
    if (v.patch) rect(g, 1, -28, 5, 5, hsl(45, 70, 60), INK, 0.5);
    for (const x of [-16, 16]) poly(g, [x, -36, x + Math.sign(x) * 4, -30, x, -32], hsl(48, 70, 65), INK, 0.5);
    circle(g, 0, -42, 6.5, hsl(40, 45, 75), INK, 0.9);
    circle(g, -2.2, -43, 0.9, INK); circle(g, 2.2, -43, 0.9, INK);
    if (v.hat) { ellipse(g, 0, -47, 10, 2.2, hsl(30, 40, 30), INK, 0.8); rrect(g, -5.5, -55, 11, 8, 2, hsl(30, 40, 30), INK, 0.8); }
    if (v.crow) { ellipse(g, 15, -38, 4, 3, hsl(240, 15, 18)); circle(g, 18, -41, 2.2, hsl(240, 15, 18)); poly(g, [20, -41, 23, -40.5, 20, -40], hsl(40, 80, 50)); }
  },
  tweaks: [
    { id: 'hat', label: 'Scarecrow lost its hat', tier: 1, can: (v) => v.hat, apply: (v) => { v.hat = false; }, region: () => [-11, -56, 11, -45] },
    { id: 'crow', label: 'Crow on the arm', tier: 2, can: (v) => !v.crow, apply: (v) => { v.crow = true; }, region: () => [10, -44, 24, -34] },
    { id: 'patch', label: 'Patch on the coat', tier: 3, can: (v) => !v.patch, apply: (v) => { v.patch = true; }, region: () => [-1, -30, 8, -21] },
  ],
};

export const hayCart = {
  name: 'Hay cart', w: 58, h: 40, asym: true, hueKey: 'h',
  make: (r) => ({ h: r.pick([0, 200, 30]), hay: true, pumpkin: r.chance(0.4), wheels: 'spoke' }),
  draw(g, v) {
    groundShadow(g, 54, 3);
    line(g, 22, -12, 34, -6, hsl(30, 35, 30), 2.2);
    rect(g, -26, -22, 48, 12, hsl(v.h, 45, 42), INK, 1);
    if (v.hay) { g.beginPath(); g.moveTo(-26, -22); g.quadraticCurveTo(-20, -40, 0, -38); g.quadraticCurveTo(18, -40, 22, -22); g.closePath(); g.fillStyle = hsl(46, 70, 62); g.fill(); g.strokeStyle = INK; g.lineWidth = 0.9; g.stroke(); }
    if (v.pumpkin) ellipse(g, 12, -27, 6, 5, hsl(28, 90, 52), INK, 0.8);
    for (const x of [-16, 12]) {
      circle(g, x, -8, 8, hsl(30, 30, 30), INK, 1);
      if (v.wheels === 'spoke') for (let a = 0; a < 4; a++) { const t = a * Math.PI / 4; line(g, x - Math.cos(t) * 7, -8 - Math.sin(t) * 7, x + Math.cos(t) * 7, -8 + Math.sin(t) * 7, hsl(40, 30, 60), 0.9); }
      else circle(g, x, -8, 4, hsl(40, 30, 60));
    }
  },
  tweaks: [
    { id: 'pumpkin', label: 'Pumpkin on the cart', tier: 2, can: (v) => !v.pumpkin, apply: (v) => { v.pumpkin = true; }, region: () => [5, -33, 19, -21] },
    { id: 'wheels', label: 'Cart wheels are solid', tier: 3, can: (v) => v.wheels === 'spoke', apply: (v) => { v.wheels = 'solid'; }, region: () => [-25, -17, 21, 1] },
  ],
};

export const fence = {
  name: 'Picket fence', w: 60, h: 18, asym: false, hueKey: 'h',
  make: (r) => ({ h: r.pick([40, 0, 200]), l: 88, pickets: 7, gate: false }),
  draw(g, v) {
    line(g, -30, -6, 30, -6, hsl(v.h, 20, v.l - 18), 2);
    line(g, -30, -13, 30, -13, hsl(v.h, 20, v.l - 18), 2);
    for (let i = 0; i < v.pickets; i++) {
      const x = -28 + i * (56 / 6);
      if (v.gate && i === 3) continue;
      poly(g, [x - 2.5, 0, x + 2.5, 0, x + 2.5, -15, x, -18, x - 2.5, -15], hsl(v.h, 20, v.l), INK, 0.7);
    }
  },
  tweaks: [
    { id: 'gate', label: 'Gap in the fence', tier: 2, can: (v) => !v.gate, apply: (v) => { v.gate = true; }, region: () => [-5, -19, 5, 0] },
  ],
};

export const orchardProps = { windmill, beehive, scarecrow, hayCart, fence };
