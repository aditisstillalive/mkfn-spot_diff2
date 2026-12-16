# Lamplight — a spot-the-difference game at dusk

[![make.fun bounty](https://make.fun/badge/best-spot-the-difference-game-20261216-0400.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![rank](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/aditisstillalive/mkfn-spot_diff2/rank.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)
[![reward](https://make.fun/badge/best-spot-the-difference-game-20261216-0400/aditisstillalive/mkfn-spot_diff2/reward.svg)](https://make.fun/bounty/best-spot-the-difference-game-20261216-0400)

You are the lamplighter of a little town. Each scene sets two paintings of the same street side by side —
**as it was** and **as it is** — and you must find every difference before night falls.

![Hunting at golden hour](screenshots/1-hunt.jpg)

## The twist: the timer is the sunset

There is no countdown number floating over the art. The clock *is* the light: the sun sinks across both
panels, the sky turns gold, then rose, then indigo, and the street darkens as you hunt. Lamps and windows
glow on as dusk deepens, and every difference you find **lights a lantern on the spot** — a gold ring with a
numbered lantern that shines brighter the darker it gets. Misses (−4 s) and hints (−6 s) spend daylight, so
you see the sun jump.

## What's in it

- **6 districts, 24 scenes, 229 differences** — Canal Quarter, Orchard Terraces, Lantern Market, Harbour
  Cliffs, Rooftop Gardens, Snowbound Pass. Each scene is composed from a seed out of 49 painted prop types
  (all drawn live in Canvas 2D) and gets 6 → 14 differences as the campaign goes on. Every difference is at least 20 px clear of the
  next, a moved prop never lands on a neighbour, and whole-prop changes must stay at least 70% unhidden.
- **7 kinds of change, 114 hand-made detail tweaks**: a detail (shutters, a chimney pot, a sail number, a
  missing bee…), missing, added, recoloured, resized, turned around, moved. Each difference has a subtlety
  tier (bold / fair / subtle); later scenes lean subtle.
- **Fair by construction** (`game/src/world/mutator.js`): only mirror-asymmetric props can be turned around;
  every hit area is the changed region itself (a chimney change is a chimney-sized target); a change half
  hidden behind a nearer prop, too small, off the panel or crowding another is refused.
- **Lantern beam hint** (H): the panel dims except a circle that narrows onto the subtlest difference left,
  and stays lit until you find it. **Loupe** (hold Shift) magnifies the same spot in both panels; a twin
  cursor shows where you're pointing in the other picture.
- **Conditions that raise the stakes** in later scenes: *sea fog* banks drift over both pictures (the loupe
  sees through them), *snowfall* across the pass, and a *short evening* with a fifth less daylight.
- **The Long Night**: an endless mode — street after street from any district, newly seeded and harder each
  time, with a third of the daylight you save carried into the next street, until night falls.
- **Spark chains**: finds within 7 s of each other chain for bonus points; three wild clicks in a row make
  your lantern sputter for a moment (no spam-clicking).
- Title screen, district map with stars and locks, results with a by-kind tally, saved progress, and
  WebAudio sound made live (bell chimes that climb with your chain, crickets that swell at dusk).

## Play

```
node serve.ts        # then open http://localhost:8080
```

Click either picture. **H** lantern beam · **Shift** loupe · **P** pause · **Esc** map · **M** sound.

## Layout

```
game/index.html, style.css
game/src/main.js                 app shell: canvas, loop, input, router
game/src/core/rng.js             seeded randomness
game/src/art/paint.js            shared gouache-and-ink brushes
game/src/art/backdrops.js        district far scenery and ground
game/src/art/props/*.js          49 prop types by district, each with its detail tweaks and lights
game/src/world/districts.js      districts, scenes and the difficulty curve
game/src/world/composer.js       lays out a scene from a seed
game/src/world/diffKinds.js      the kinds of change and their fairness rules
game/src/world/mutator.js        plants fair differences
game/src/world/longNight.js      the endless mode: seeded streets and daylight carry-over
game/src/render/sceneRenderer.js cached day / night / lamp-glow layers per panel
game/src/render/sky.js           the dusk clock: sky, sun, moon, stars, blending by the hour
game/src/hunt/huntSession.js     rules: daylight, finds, misses, hints, chains, stars
game/src/hunt/hitTest.js         hit ellipses
game/src/fx/marks.js             lantern rings, sparks, miss crosses, the hint beam
game/src/fx/weather.js           fog banks, snowfall and the last-light edge pulse
game/src/ui/theme.js, hud.js     widgets and the hunt HUD
game/src/screens/*.js            title, district map, hunt, results
game/src/audio/synth.js          WebAudio sound
game/src/save/progress.js        local progress
game/src/shots.js                stages the screenshots (?shot=hunt|map|dusk|results)
main.ts                          hands the entry in (copies game/ and screenshots/, writes the dossier)
tools/make-shots.sh              regenerates screenshots/ from the game itself
```

MIT licensed. All art, names and sound are original and made in code.
