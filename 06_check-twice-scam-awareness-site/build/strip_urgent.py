#!/usr/bin/env python3
"""The red 'Cyber attack happening now?' strip stays on the homepage only. On learning pages it is visual noise;
the Report page and the header button still give the same help."""
import pathlib, re
ROOT = pathlib.Path('/home/claude/human-circuit-site/public')
pat = re.compile(r'<div class="band live" role="note">\s*<div class="wrap">\s*<strong>Cyber attack happening now\?</strong>.*?</div>\s*</div>\n\n?', re.S)
n = 0
for f in ROOT.rglob('*.html'):
    if f == ROOT / 'index.html':
        continue
    s = f.read_text()
    t = pat.sub('', s, count=1)
    if t != s:
        f.write_text(t); n += 1
print('urgent strip removed from', n, 'pages')
