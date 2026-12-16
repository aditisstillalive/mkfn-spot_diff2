// Weather over the panels: drifting fog banks and falling snow, drawn identically on both pictures so they
// raise the difficulty without ever creating a false difference; plus the red edge pulse of the last light.
import { SW, SH } from '../art/backdrops.js';

const FOG_BANKS = [
  { y: 0.62, h: 46, speed: 9, phase: 0.0, alpha: 0.62 },
  { y: 0.36, h: 38, speed: -6, phase: 2.1, alpha: 0.5 },
  { y: 0.82, h: 52, speed: 5, phase: 4.2, alpha: 0.58 },
];

/** Soft fog banks sliding sideways; `hour` cools them from milky white to night blue. */
export function drawFog(g, time, hour) {
  const tint = hour < 0.6 ? '236,240,246' : hour < 0.85 ? '196,190,220' : '120,128,170';
  for (const b of FOG_BANKS) {
    const drift = ((time * b.speed + b.phase * 100) % (SW + 300) + SW + 300) % (SW + 300) - 150;
    for (let k = -1; k <= 1; k++) {
      const cx = drift + k * (SW + 300) * 0.5;
      const cy = SH * b.y + Math.sin(time * 0.3 + b.phase) * 8;
      const rg = g.createRadialGradient(cx, cy, 4, cx, cy, 190);
      rg.addColorStop(0, `rgba(${tint},${b.alpha})`);
      rg.addColorStop(0.6, `rgba(${tint},${b.alpha * 0.55})`);
      rg.addColorStop(1, `rgba(${tint},0)`);
      g.fillStyle = rg;
      g.save();
      g.translate(cx, cy);
      g.scale(1, b.h / 190);
      g.translate(-cx, -cy);
      g.fillRect(cx - 190, cy - 190, 380, 380);
      g.restore();
    }
  }
}

/** Snowflakes falling on a fixed, time-driven pattern so both panels match flake for flake. */
export function drawSnow(g, time) {
  g.fillStyle = 'rgba(255,255,255,0.85)';
  for (let i = 0; i < 110; i++) {
    const speed = 18 + (i % 7) * 6;
    const x = ((i * 97.31 + Math.sin(time * 0.8 + i) * 12) % SW + SW) % SW;
    const y = (i * 53.17 + time * speed) % (SH + 10) - 5;
    const r = 0.8 + (i % 4) * 0.45;
    g.beginPath();
    g.arc(x, y, r, 0, Math.PI * 2);
    g.fill();
  }
}

/** The last fifth of daylight: a red pulse around the panel's edge. */
export function drawUrgency(g, time, strength) {
  if (strength <= 0) return;
  const a = (0.25 + 0.2 * Math.sin(time * 6)) * strength;
  const edge = (x0, y0, x1, y1) => {
    const lg = g.createLinearGradient(x0, y0, x1, y1);
    lg.addColorStop(0, `rgba(255,70,90,${a})`);
    lg.addColorStop(1, 'rgba(255,70,90,0)');
    return lg;
  };
  g.fillStyle = edge(0, 0, 0, 40); g.fillRect(0, 0, SW, 40);
  g.fillStyle = edge(0, SH, 0, SH - 40); g.fillRect(0, SH - 40, SW, 40);
  g.fillStyle = edge(0, 0, 40, 0); g.fillRect(0, 0, 40, SH);
  g.fillStyle = edge(SW, 0, SW - 40, 0); g.fillRect(SW - 40, 0, 40, SH);
}
