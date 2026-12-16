// Tweak builders for the commonest detail changes: a feature a prop gains, one it loses, and one
// variant value swapped for another. Each takes the ledger label, the subtlety tier (1 bold, 2 fair,
// 3 subtle), the changed region [x0, y0, x1, y1] in prop-local units, and the variant key it changes.

export const gain = (label, tier, region, key) => ({
  id: key, label, tier, can: (v) => !v[key], apply: (v) => { v[key] = true; }, region: () => region,
});

export const lose = (label, tier, region, key) => ({
  id: key, label, tier, can: (v) => !!v[key], apply: (v) => { v[key] = false; }, region: () => region,
});

/** Changes variant `key` from `from` to `to`; only offered when the original has `from`. */
export const swap = (label, tier, region, key, from, to) => ({
  id: key, label, tier, can: (v) => v[key] === from, apply: (v) => { v[key] = to; }, region: () => region,
});
