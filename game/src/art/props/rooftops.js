// Rooftop Gardens props: chimney stacks, laundry lines, water towers, pigeon lofts and a stargazer's telescope.
import { hsl, inkOf, rect, rrect, poly, ellipse, circle, line, groundShadow, wash } from '../paint.js';

const INK = inkOf();

export const chimneyStack = {
  name: 'Chimney stack', w: 30, h: 40, asym: false, hueKey: 'h',
  make: (r) => ({ h: r.pick([8, 18, 30]), pots: r.int(2, 3), smoke: r.chance(0.5), cowl: false }),
  box: (v) => [-16, v.smoke ? -66 : -48, 16, 0],
  draw(g, v) {
    rect(g, -14, -30, 28, 30, wash(g, -30, 0, v.h, 45, 45, 12), INK, 1);
    for (let i = 0; i < 4; i++) line(g, -14, -24 + i * 7, 14, -24 + i * 7, hsl(v.h, 30, 34), 0.6);
    rect(g, -16, -33, 32, 4, hsl(v.h, 20, 30), INK, 0.8);
    for (let i = 0; i < v.pots; i++) { const x = -9 + i * (18 / Math.max(1, v.pots - 1)); rect(g, x - 3, -42, 6, 9, hsl(18, 55, 46), INK, 0.7); }
    if (v.cowl) { const x = -9; poly(g, [x - 4, -42, x + 4, -42, x + 4, -47, x, -49, x - 4, -47], hsl(220, 10, 30), INK, 0.7); }
    if (v.smoke) for (let i = 0; i < 3; i++) circle(g, 9 + i * 3, -48 - i * 7, 3.5 + i * 1.5, 'rgba(235,235,240,0.75)');
  },
  tweaks: [
    { id: 'pots', label: 'Chimney pot added', tier: 2, can: (v) => v.pots === 2, apply: (v) => { v.pots = 3; }, region: () => [-14, -44, 14, -32] },
    { id: 'cowl', label: 'Cowl on a chimney pot', tier: 3, can: (v) => !v.cowl, apply: (v) => { v.cowl = true; }, region: () => [-15, -51, -3, -40] },
  ],
};

export const laundry = {
  name: 'Laundry line', w: 120, h: 44, asym: false, hueKey: 'h',
  make: (r) => ({ h: r.pick([0, 200, 45, 300, 140]), items: ['shirt', 'sock', 'towel', 'shirt', 'sock'], odd: -1 }),
  draw(g, v) {
    for (const x of [-58, 58]) rect(g, x - 1.5, -44, 3, 44, hsl(30, 25, 30), INK, 0.7);
    g.beginPath(); g.moveTo(-58, -40); g.quadraticCurveTo(0, -30, 58, -40); g.strokeStyle = INK; g.lineWidth = 0.8; g.stroke();
    v.items.forEach((it, i) => {
      if (!it) return;
      const x = -44 + i * 22, y = -40 + 10 * (1 - ((x / 58) ** 2)) ;
      const hh = i === v.odd ? v.h + 160 : v.h + i * 47;
      if (it === 'shirt') poly(g, [x - 8, y, x + 8, y, x + 11, y + 5, x + 7, y + 7, x + 6, y + 18, x - 6, y + 18, x - 7, y + 7, x - 11, y + 5], hsl(hh, 60, 62), INK, 0.8);
      else if (it === 'sock') poly(g, [x - 3, y, x + 3, y, x + 3, y + 10, x + 7, y + 13, x + 6, y + 16, x - 3, y + 14], hsl(hh, 65, 55), INK, 0.7);
      else { rect(g, x - 7, y, 14, 16, hsl(hh, 50, 70), INK, 0.8); line(g, x - 7, y + 12, x + 7, y + 12, hsl(hh, 50, 50), 1.2); }
      circle(g, x - 2, y, 1.2, hsl(30, 40, 40)); circle(g, x + 2, y, 1.2, hsl(30, 40, 40));
    });
  },
  tweaks: [
    { id: 'odd', label: 'Shirt dyed another colour', tier: 2, can: (v) => v.odd < 0, apply: (v) => { v.odd = 0; }, region: () => [-56, -40, -32, -12] },
    { id: 'gone', label: 'A sock was taken in', tier: 2, can: (v) => v.items[1] === 'sock', apply: (v) => { v.items = v.items.slice(); v.items[1] = null; }, region: () => [-27, -38, -12, -16] },
    { id: 'swap', label: 'Towel hung instead of a shirt', tier: 3, can: (v) => v.items[3] === 'shirt', apply: (v) => { v.items = v.items.slice(); v.items[3] = 'towel'; }, region: () => [9, -40, 33, -14] },
  ],
};

export const waterTower = {
  name: 'Water tower', w: 40, h: 76, asym: false, hueKey: 'h',
  make: (r) => ({ h: r.pick([25, 200, 0]), ladder: true, hoops: 3, roof: 'cone', bird: false }),
  box: () => [-22, -80, 22, 0],
  draw(g, v) {
    for (const x of [-14, 14]) line(g, x, 0, x * 0.7, -32, hsl(220, 10, 25), 2);
    line(g, -12, -10, 12, -22, hsl(220, 10, 30), 1); line(g, 12, -10, -12, -22, hsl(220, 10, 30), 1);
    rect(g, -16, -60, 32, 28, wash(g, -60, -32, v.h, 40, 45, 12), INK, 1.1);
    for (let i = 0; i < v.hoops; i++) line(g, -16, -54 + i * 9, 16, -54 + i * 9, hsl(220, 10, 25), 1.2);
    if (v.roof === 'cone') poly(g, [-18, -60, 18, -60, 0, -76], hsl(v.h, 30, 32), INK, 1); else rect(g, -18, -64, 36, 4, hsl(v.h, 30, 32), INK, 1);
    if (v.ladder) { line(g, 10, -32, 10, -60, INK, 0.8); line(g, 14, -32, 14, -60, INK, 0.8); for (let i = 0; i < 6; i++) line(g, 10, -35 - i * 4.5, 14, -35 - i * 4.5, INK, 0.6); }
    if (v.bird) { ellipse(g, 0, -78, 3.5, 2.5, hsl(220, 10, 60), INK, 0.5); circle(g, -3, -80, 1.8, hsl(220, 10, 60)); }
  },
  tweaks: [
    { id: 'roof', label: 'Tank roof flattened', tier: 1, can: (v) => v.roof === 'cone', apply: (v) => { v.roof = 'flat'; }, region: () => [-19, -77, 19, -59] },
    { id: 'ladder', label: 'Ladder removed', tier: 2, can: (v) => v.ladder, apply: (v) => { v.ladder = false; }, region: () => [8, -61, 16, -31] },
    { id: 'hoops', label: 'Tank hoop missing', tier: 3, can: (v) => v.hoops === 3, apply: (v) => { v.hoops = 2; }, region: () => [-17, -58, 17, -32] },
  ],
};

export const pigeonLoft = {
  name: 'Pigeon loft', w: 40, h: 40, asym: false, hueKey: 'h',
  make: (r) => ({ h: r.pick([200, 140, 30]), holes: 3, perched: r.int(1, 2), sign: false }),
  draw(g, v) {
    groundShadow(g, 36, 2);
    for (const x of [-14, 12]) rect(g, x, -16, 2.5, 16, hsl(30, 25, 30), INK, 0.6);
    rect(g, -18, -34, 36, 18, hsl(v.h, 35, 55), INK, 1);
    poly(g, [-21, -34, 21, -34, 0, -44], hsl(v.h, 30, 35), INK, 1);
    for (let i = 0; i < v.holes; i++) circle(g, -10 + i * 10, -25, 3.2, hsl(220, 20, 18));
    for (let i = 0; i < v.perched; i++) { const x = -12 + i * 16; ellipse(g, x, -38, 3.5, 2.5, hsl(220, 8, 70), INK, 0.5); circle(g, x - 3, -40, 1.8, hsl(220, 8, 70)); }
    if (v.sign) rect(g, -6, -20, 12, 3.5, hsl(45, 60, 70), INK, 0.5);
  },
  tweaks: [
    { id: 'holes', label: 'Loft door boarded', tier: 3, can: (v) => v.holes === 3, apply: (v) => { v.holes = 2; }, region: () => [5, -30, 15, -20] },
    { id: 'perched', label: 'Pigeon on the loft roof', tier: 2, can: (v) => v.perched === 1, apply: (v) => { v.perched = 2; }, region: () => [-1, -44, 9, -34] },
  ],
};

export const telescope = {
  name: 'Telescope', w: 34, h: 40, asym: true, hueKey: 'h',
  make: (r) => ({ h: r.pick([45, 0, 210]), cap: false, finder: true }),
  draw(g, v) {
    groundShadow(g, 22, 2);
    line(g, 0, -18, -10, 0, INK, 1.4); line(g, 0, -18, 10, 0, INK, 1.4); line(g, 0, -18, 0, 0, INK, 1.4);
    g.save(); g.translate(0, -20); g.rotate(-0.6);
    rrect(g, -12, -4, 30, 8, 2, hsl(v.h, 60, 45), INK, 1);
    rect(g, 16, -5, 5, 10, hsl(v.h, 50, 32), INK, 0.8);
    if (v.cap) rect(g, 21, -5, 3, 10, hsl(0, 0, 15));
    if (v.finder) rect(g, -4, -8, 10, 3, hsl(220, 10, 30), INK, 0.6);
    g.restore();
  },
  tweaks: [
    { id: 'cap', label: 'Lens cap on', tier: 3, can: (v) => !v.cap, apply: (v) => { v.cap = true; }, region: () => [12, -42, 26, -24] },
    { id: 'finder', label: 'Finder scope missing', tier: 3, can: (v) => v.finder, apply: (v) => { v.finder = false; }, region: () => [-6, -34, 8, -22] },
  ],
};

export const rooftopProps = { chimneyStack, laundry, waterTower, pigeonLoft, telescope };
