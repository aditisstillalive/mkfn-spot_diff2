// Backdrops: each district's far scenery and ground, painted into the world layer.
// The sky itself is left transparent here; render/sky.js paints it every frame so the sun can set.
import { hsl, inkOf, rect, poly, ellipse, circle, line, wash } from './paint.js';

export const SW = 608;
export const SH = 448;
const INK = inkOf();

function ridge(g, rng, y, amp, step, fill, ink) {
  g.beginPath();
  g.moveTo(0, SH);
  for (let x = 0; x <= SW + step; x += step) g.lineTo(x, y - rng.range(0, amp));
  g.lineTo(SW, SH);
  g.closePath();
  g.fillStyle = fill;
  g.fill();
  if (ink) { g.strokeStyle = ink; g.lineWidth = 1; g.stroke(); }
}

function smoothHills(g, rng, y, amp, fill, bumps = 4) {
  g.beginPath();
  g.moveTo(0, SH);
  g.lineTo(0, y);
  const seg = SW / bumps;
  for (let i = 0; i < bumps; i++) {
    const x0 = i * seg;
    g.quadraticCurveTo(x0 + seg / 2, y - amp * rng.range(0.5, 1.2), x0 + seg, y + rng.range(-6, 6));
  }
  g.lineTo(SW, SH);
  g.closePath();
  g.fillStyle = fill;
  g.fill();
  g.strokeStyle = INK;
  g.lineWidth = 0.8;
  g.stroke();
}

function farRoofline(g, rng, baseY, hue, light) {
  let x = -10;
  while (x < SW + 10) {
    const w = rng.range(26, 46), h = rng.range(30, 70);
    g.fillStyle = hsl(hue, 18, light);
    g.fillRect(x, baseY - h, w, h + 40);
    g.beginPath(); g.moveTo(x - 2, baseY - h); g.lineTo(x + w / 2, baseY - h - rng.range(8, 18)); g.lineTo(x + w + 2, baseY - h); g.fill();
    for (let k = 0; k < 3; k++) { g.fillStyle = hsl(hue, 20, light - 8); g.fillRect(x + 6 + k * 10, baseY - h + 10, 4, 6); }
    x += w + rng.range(-2, 4);
  }
}

function cobbles(g, rng, y0, y1, hue) {
  g.fillStyle = wash(g, y0, y1, hue, 18, 62, 14);
  g.fillRect(0, y0, SW, y1 - y0);
  for (let y = y0 + 6; y < y1; y += 9 + (y - y0) * 0.04) for (let x = rng.range(0, 10); x < SW; x += 16 + (y - y0) * 0.08) ellipse(g, x, y, 6 + (y - y0) * 0.03, 2.5, hsl(hue, 14, 54 + rng.range(-4, 4), 0.8));
}

function water(g, rng, y0, y1, hue) {
  g.fillStyle = wash(g, y0, y1, hue, 45, 48, 16);
  g.fillRect(0, y0, SW, y1 - y0);
  for (let i = 0; i < 46; i++) { const y = rng.range(y0 + 4, y1), x = rng.range(0, SW), w = rng.range(8, 26); line(g, x, y, x + w, y, hsl(hue, 50, 78, 0.55), 1.2); }
}

export const BACKDROPS = {
  canal(g, rng) {
    farRoofline(g, rng, 230, 230, 72);
    cobbles(g, rng, 296, 336, 30);
    rect(g, 0, 330, SW, 8, hsl(30, 15, 46), INK, 1);
    water(g, rng, 338, SH, 190);
  },
  orchard(g, rng) {
    smoothHills(g, rng, 210, 40, hsl(110, 25, 70), 3);
    smoothHills(g, rng, 250, 34, hsl(100, 35, 58), 4);
    for (let i = 0; i < 6; i++) line(g, 0, 262 + i * 9, SW, 256 + i * 10, hsl(80, 40, 50, 0.5), 2);
    smoothHills(g, rng, 320, 22, wash(g, 300, SH, 95, 40, 52, 16), 3);
    for (let i = 0; i < 60; i++) { const x = rng.range(0, SW), y = rng.range(330, SH); line(g, x, y, x + 2, y - 5, hsl(110, 40, 38, 0.6), 1); }
  },
  market(g, rng) {
    // arcaded back wall
    rect(g, 0, 150, SW, 160, wash(g, 150, 310, 28, 40, 74, 10));
    for (let i = 0; i < 9; i++) {
      const x = 10 + i * 68;
      g.beginPath(); g.moveTo(x, 300); g.lineTo(x, 214); g.arc(x + 26, 214, 26, Math.PI, 0); g.lineTo(x + 52, 300); g.closePath();
      g.fillStyle = hsl(25, 35, 48); g.fill(); g.strokeStyle = INK; g.lineWidth = 1; g.stroke();
    }
    line(g, 0, 150, SW, 150, INK, 1.2);
    for (let i = 0; i < 12; i++) rect(g, i * 52, 150, 30, 10, hsl(28, 40, 66), INK, 0.6);
    cobbles(g, rng, 300, SH, 32);
  },
  harbor(g, rng) {
    g.fillStyle = wash(g, 200, 380, 200, 50, 50, 20);
    g.fillRect(0, 200, SW, 190);
    for (let i = 0; i < 40; i++) { const y = rng.range(206, 370), x = rng.range(0, SW); line(g, x, y, x + rng.range(6, 18), y, hsl(200, 60, 80, 0.5), 1); }
    // cliff on the left with grass
    g.beginPath(); g.moveTo(0, 150); g.lineTo(150, 168); g.lineTo(186, 230); g.lineTo(170, 300); g.lineTo(0, 310); g.closePath();
    g.fillStyle = wash(g, 150, 310, 30, 20, 48, 14); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.2; g.stroke();
    g.beginPath(); g.moveTo(0, 150); g.lineTo(150, 168); g.lineTo(156, 178); g.lineTo(0, 166); g.closePath(); g.fillStyle = hsl(100, 40, 45); g.fill();
    // beach and pier
    g.beginPath(); g.moveTo(0, 380); g.quadraticCurveTo(300, 360, SW, 376); g.lineTo(SW, SH); g.lineTo(0, SH); g.closePath();
    g.fillStyle = wash(g, 370, SH, 40, 50, 74, 10); g.fill(); g.strokeStyle = INK; g.lineWidth = 1; g.stroke();
    rect(g, 400, 350, 208, 10, hsl(30, 35, 42), INK, 1);
    for (let i = 0; i < 6; i++) rect(g, 410 + i * 38, 360, 5, 26, hsl(30, 35, 30), INK, 0.7);
  },
  rooftops(g, rng) {
    farRoofline(g, rng, 220, 250, 66);
    // two roof decks: a sloped tile roof at the back, a flat terrace at the front
    g.beginPath(); g.moveTo(0, 230); g.lineTo(SW, 214); g.lineTo(SW, 300); g.lineTo(0, 300); g.closePath();
    g.fillStyle = wash(g, 214, 300, 12, 45, 46, 14); g.fill(); g.strokeStyle = INK; g.lineWidth = 1.2; g.stroke();
    for (let y = 236; y < 300; y += 10) line(g, 0, y, SW, y - 14 * (1 - (y - 230) / 70), hsl(12, 40, 36, 0.7), 1);
    rect(g, 0, 300, SW, 148, wash(g, 300, SH, 30, 20, 64, 12), INK, 1.2);
    for (let x = 0; x < SW; x += 38) line(g, x, 300, x - 20, SH, hsl(30, 15, 52, 0.7), 1);
    rect(g, 0, 296, SW, 8, hsl(20, 25, 40), INK, 1);
  },
  alpine(g, rng) {
    const peaks = [[40, 120], [150, 90], [270, 130], [380, 80], [500, 110], [600, 140]];
    g.beginPath(); g.moveTo(0, 260);
    for (const [x, y] of peaks) { g.lineTo(x - 40, y + 60); g.lineTo(x, y); }
    g.lineTo(SW, 260); g.closePath();
    g.fillStyle = wash(g, 80, 260, 220, 20, 58, 16); g.fill(); g.strokeStyle = INK; g.lineWidth = 1; g.stroke();
    for (const [x, y] of peaks) poly(g, [x - 16, y + 22, x, y, x + 14, y + 20, x + 4, y + 16, x - 6, y + 24], 'rgba(250,252,255,0.95)');
    smoothHills(g, rng, 280, 30, wash(g, 250, SH, 210, 30, 94, 6), 3);
    smoothHills(g, rng, 340, 20, wash(g, 320, SH, 210, 30, 97, 4), 4);
    // cable-car wire
    line(g, -10, 60, SW + 10, 150, INK, 1.1);
  },
};
