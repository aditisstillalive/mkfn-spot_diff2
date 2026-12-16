// Hit testing: a click lands on a difference when it falls inside that difference's hit ellipse.

/** Normalised distance of a point from a difference's ellipse centre (<= 1 means inside). */
export const ellipseDistance = (d, x, y) => Math.hypot((x - d.cx) / d.rx, (y - d.cy) / d.ry);

/** The nearest difference whose ellipse holds (x, y), among those `isOpen` accepts; null when none does. */
export function hitDifference(diffs, x, y, isOpen = () => true) {
  let best = null;
  let bestD = 1;
  for (const d of diffs) {
    if (!isOpen(d)) continue;
    const dist = ellipseDistance(d, x, y);
    if (dist <= bestD) { best = d; bestD = dist; }
  }
  return best;
}
