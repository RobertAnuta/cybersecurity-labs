"""Rebuilds the top navigation on every page: Learn, Scam Library, Toolkit, (Articles), Feedback, plus a Report a scam button.
On mobile: logo, Report button and a Menu button that opens the links. Safe to rerun."""
import pathlib, re

ROOT = pathlib.Path('/home/claude/human-circuit-site/public')
NAV = re.compile(r'<nav class="topnav"[^>]*>.*?</nav>', re.S)
LINK = re.compile(r'<a href="([^"]*?)((?:report|learn|library|articles|toolkit|contact)/)"( aria-current="page")?[^>]*>')
LABELS = {'learn/': 'Training', 'library/': 'Common scams', 'articles/': 'Articles', 'toolkit/': 'Free toolkit', 'contact/': 'Feedback'}

def build(m):
    found = {}
    up = ''
    for pre, slug, cur in LINK.findall(m.group(0)):
        up = pre
        found[slug] = bool(cur)
    items = ''.join(
        f'<li><a href="{up}{s}"{" aria-current=\"page\"" if found[s] else ""}>{LABELS[s]}</a></li>'
        for s in LABELS if s in found)
    rcur = ' aria-current="page"' if found.get('report/') else ''
    return ('<nav class="topnav" aria-label="Main">'
            f'<ul class="nav-links" id="nav-links">{items}</ul>'
            f'<a class="btn nav-report" href="{up}report/"{rcur}>Report<span class="long">&nbsp;a scam</span></a>'
            '<button type="button" class="menu-btn" aria-expanded="false" aria-controls="nav-links" hidden>'
            '<span class="menu-ic" aria-hidden="true"></span><span class="menu-label">Menu</span></button>'
            '</nav>')

FOOT = re.compile(r'<nav class="footnav" aria-label="Footer">(.*?)</nav>', re.S)
def foot(m):
    up = re.search(r'href="([^"]*?)report/"', m.group(1))
    up = up.group(1) if up else ''
    links = [('report/', 'Report'), ('learn/', 'Training'), ('verify/', 'Check a certificate'), ('library/', 'Common scams'), ('toolkit/', 'Free toolkit'), ('contact/', 'Feedback'), ('about/', 'About'), ('privacy/', 'Privacy')]
    return '<nav class="footnav" aria-label="Footer">' + ''.join(f'<a href="{up}{h}">{t}</a>' for h, t in links) + '</nav>'

n = 0
for p in ROOT.rglob('*.html'):
    s = p.read_text()
    t = FOOT.sub(foot, NAV.sub(build, s))
    # Footer headings are level 2, so the page never jumps from its h1 straight to an h3.
    if '<footer' in t:
        head, _, tail = t.partition('<footer')
        t = head + '<footer' + tail.replace('<h3>', '<h2 class="foot-h">').replace('</h3>', '</h2>')
    if t != s:
        p.write_text(t); n += 1
print('nav', n)
