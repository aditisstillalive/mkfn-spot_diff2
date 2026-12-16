#!/usr/bin/env bash
# Regenerates screenshots/ from the game's own screenshot director (?shot=...): serves game/, renders each
# staged moment in headless Chromium at 1280x800 via the judge check (which also fails on any console error
# or network request), then saves each PNG as a JPEG under the 256 KiB cap.
set -euo pipefail
here=$(cd "$(dirname "$0")/.." && pwd)
tmp=$(mktemp -d)
node ~/.makefun/judge-check.mjs "$here/game" '/?shot=hunt' '/?shot=map' '/?shot=dusk' '/?shot=results' --shots "$tmp" --wait 2500
rm -f "$here"/screenshots/*.jpg
python3 -I - "$tmp" "$here/screenshots" <<'PY'
import sys, os
from PIL import Image
src, dst = sys.argv[1], sys.argv[2]
names = ['1-hunt.jpg', '2-districts.jpg', '3-dusk-hint.jpg', '4-results.jpg']
for i, name in enumerate(names, 1):
    im = Image.open(os.path.join(src, f'{i:02d}.png')).convert('RGB')
    for q in (90, 86, 82, 78, 74, 70):
        out = os.path.join(dst, name)
        im.save(out, 'JPEG', quality=q, optimize=True, progressive=True)
        if os.path.getsize(out) <= 250_000:
            break
    print(name, im.size, os.path.getsize(out), 'bytes, q', q)
PY
rm -rf "$tmp"
