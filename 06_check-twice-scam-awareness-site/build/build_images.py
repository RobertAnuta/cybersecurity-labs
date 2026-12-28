#!/usr/bin/env python3
"""Builds the module illustrations from the source PNGs in /home/claude/incoming/m<NN>/<idea>.png.
For each one: two WebP sizes for the page (360 and 720 px, no metadata), and per module a 1200x630 JPEG
share image (the first illustration on the site's navy) used for og:image. Safe to rerun."""
import pathlib, sys
from PIL import Image
sys.path.insert(0, '/home/claude')
from figs import ILLUS

SRC = pathlib.Path('/home/claude/incoming')
OUT = pathlib.Path('/home/claude/human-circuit-site/public/assets/learn')
OUT.mkdir(parents=True, exist_ok=True)
made, missing = 0, []
first = {}
for (mod, idea), (name, _alt) in sorted(ILLUS.items()):
    src = SRC / f'm{mod}' / f'{idea}.png'
    if not src.exists():
        missing.append(str(src)); continue
    im = Image.open(src).convert('RGB')
    for w in (360, 720):
        im.resize((w, w), Image.LANCZOS).save(OUT / f'{name}-{w}.webp', 'WEBP', quality=80, method=6)
    made += 1
    first.setdefault(mod, im)
for mod, im in first.items():
    card = Image.new('RGB', (1200, 630), (7, 11, 20))
    pic = im.resize((590, 590), Image.LANCZOS)
    card.paste(pic, ((1200 - 590) // 2, 20))
    card.save(OUT / f'share-module-{mod}.jpg', 'JPEG', quality=84, optimize=True, progressive=True)
for old in OUT.glob('m0*-*.webp'):
    old.unlink()
print(f'illustrations: {made} built', f'missing: {missing}' if missing else '')
