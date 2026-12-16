// Paint kit: the shared brushes every prop and backdrop uses, so both panels share one gouache-and-ink style.

export const hsl = (h, s, l, a = 1) => `hsla(${(((h % 360) + 360) % 360).toFixed(1)},${s}%,${l}%,${a})`;

/** The ink line colour for a hue: a deep, slightly tinted brown-violet. */
export const inkOf = (h = 260) => hsl(h, 28, 16, 0.9);

export function rrectPath(ctx, x, y, w, h, r) {
  const rr = Math.min(r, w / 2, h / 2);
  ctx.beginPath();
  ctx.moveTo(x + rr, y);
  ctx.arcTo(x + w, y, x + w, y + h, rr);
  ctx.arcTo(x + w, y + h, x, y + h, rr);
  ctx.arcTo(x, y + h, x, y, rr);
  ctx.arcTo(x, y, x + w, y, rr);
  ctx.closePath();
}

export function polyPath(ctx, pts) {
  ctx.beginPath();
  ctx.moveTo(pts[0], pts[1]);
  for (let i = 2; i < pts.length; i += 2) ctx.lineTo(pts[i], pts[i + 1]);
  ctx.closePath();
}

export function ellipsePath(ctx, x, y, rx, ry) {
  ctx.beginPath();
  ctx.ellipse(x, y, Math.abs(rx), Math.abs(ry), 0, 0, Math.PI * 2);
}

/** Fills the current path and inks its outline. */
export function inked(ctx, fill, ink, lw = 1.3) {
  ctx.fillStyle = fill;
  ctx.fill();
  if (ink) {
    ctx.strokeStyle = ink;
    ctx.lineWidth = lw;
    ctx.lineJoin = 'round';
    ctx.stroke();
  }
}

export function rect(ctx, x, y, w, h, fill, ink, lw) {
  ctx.beginPath();
  ctx.rect(x, y, w, h);
  inked(ctx, fill, ink, lw);
}

export function rrect(ctx, x, y, w, h, r, fill, ink, lw) {
  rrectPath(ctx, x, y, w, h, r);
  inked(ctx, fill, ink, lw);
}

export function poly(ctx, pts, fill, ink, lw) {
  polyPath(ctx, pts);
  inked(ctx, fill, ink, lw);
}

export function ellipse(ctx, x, y, rx, ry, fill, ink, lw) {
  ellipsePath(ctx, x, y, rx, ry);
  inked(ctx, fill, ink, lw);
}

export function circle(ctx, x, y, r, fill, ink, lw) {
  ellipse(ctx, x, y, r, r, fill, ink, lw);
}

export function line(ctx, x0, y0, x1, y1, stroke, lw = 1.3) {
  ctx.beginPath();
  ctx.moveTo(x0, y0);
  ctx.lineTo(x1, y1);
  ctx.strokeStyle = stroke;
  ctx.lineWidth = lw;
  ctx.lineCap = 'round';
  ctx.stroke();
}

/** A soft vertical light-to-shade gradient used as a gouache wash on large shapes. */
export function wash(ctx, y0, y1, h, s, l, spread = 10) {
  const g = ctx.createLinearGradient(0, y0, 0, y1);
  g.addColorStop(0, hsl(h, s, Math.min(96, l + spread * 0.5)));
  g.addColorStop(1, hsl(h, s, Math.max(4, l - spread * 0.5)));
  return g;
}

/** A shadow ellipse on the ground under a prop. */
export function groundShadow(ctx, w, h = 4) {
  ellipse(ctx, 0, 0, w / 2, h, 'rgba(20,16,40,0.22)');
}

/** A grain texture canvas laid over each panel so code-made shapes read as painted paper. */
export function makeGrain(w, h, seed = 7) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const g = c.getContext('2d');
  const img = g.createImageData(w, h);
  let s = seed >>> 0;
  for (let i = 0; i < img.data.length; i += 4) {
    s = (s * 1664525 + 1013904223) >>> 0;
    const v = 128 + ((s >>> 24) - 128) * 0.55;
    img.data[i] = v;
    img.data[i + 1] = v;
    img.data[i + 2] = v;
    img.data[i + 3] = 22;
  }
  g.putImageData(img, 0, 0);
  return c;
}
