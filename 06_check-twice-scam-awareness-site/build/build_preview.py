"""Builds self-contained preview pages (CSS, JS, fonts and images inlined; links flattened)."""
import base64, re, pathlib, posixpath
root = pathlib.Path('/home/claude/human-circuit-site/public')
out = pathlib.Path('/home/claude/preview')
out.mkdir(exist_ok=True)
for f in out.glob('*.html'):
    f.unlink()

css = (root / 'assets/site.css').read_text()
def font(m):
    return 'url("data:font/woff2;base64,' + base64.b64encode((root / 'fonts' / m.group(1)).read_bytes()).decode() + '")'
css = re.sub(r'url\("\.\./fonts/([^"]+)"\)', font, css)
hero = 'data:image/svg+xml;base64,' + base64.b64encode((root / 'assets/hero.svg').read_bytes()).decode()

def flat(url_path):
    """'/library/qr-codes/' -> 'library-qr-codes.html', '/' -> 'index.html'"""
    p = url_path.strip('/')
    return 'index.html' if not p else p.replace('/', '-') + '.html'

js = {}
for n in ['common.js', 'report.js', 'contact.js', 'games.js', 'toolkit.js', 'learn.js', 'video.js']:
    code = (root / 'assets' / n).read_text()
    code = re.sub(r"'(library/[a-z-]+/)'", lambda m: "'" + flat('/' + m.group(1)) + "'", code)
    code = code.replace("'../report/'", "'report.html'")
    js[n] = code

pages = sorted(p for p in root.rglob('index.html'))
for path in pages:
    rel = path.parent.relative_to(root).as_posix()
    base = '/' if rel == '.' else '/' + rel + '/'
    html = path.read_text()
    html = re.sub(r'<link rel="preload"[^>]*>\n', '', html)
    html = re.sub(r'<link rel="icon"[^>]*>\n', '', html)
    html = re.sub(r'<link rel="stylesheet" href="[^"]*assets/site.css">', lambda m: '<style>\n' + css + '\n</style>', html)
    for n, code in js.items():
        html = re.sub(r'<script src="[^"]*assets/' + re.escape(n) + r'" defer></script>', lambda m, c=code: '<script>\n' + c + '\n</script>', html)
    html = re.sub(r'src="[^"]*assets/hero.svg"', f'src="{hero}"', html)
    for csv in path.parent.glob('*.csv'):
        html = html.replace(f'href="{csv.name}"', 'href="data:text/csv;base64,' + base64.b64encode(csv.read_bytes()).decode() + '"')
    # inline local images next to the page (inline local images)
    for img in re.findall(r'<img src="([a-z0-9_-]+\.(?:jpg|png))"', html):
        fp = path.parent / img
        if fp.exists():
            mime = 'image/jpeg' if img.endswith('jpg') else 'image/png'
            html = html.replace(f'src="{img}"', f'src="data:{mime};base64,' + base64.b64encode(fp.read_bytes()).decode() + '"')
    def link(m):
        attr, href = m.group(1), m.group(2)
        if re.match(r'^(https?:|mailto:|tel:|#|data:|javascript:|\$\{)', href):
            return m.group(0)
        pathpart, _, frag = href.partition('#')
        resolved = posixpath.normpath(posixpath.join(base, pathpart)) + ('/' if pathpart.endswith('/') or pathpart in ('', '.') else '')
        resolved = re.sub(r'/+', '/', resolved)
        target = flat(resolved)
        return f'{attr}="{target}' + (f'#{frag}' if frag else '') + '"'
    html = re.sub(r'(href|data-share-url)="([^"]*)"', link, html)
    name = flat(base)
    (out / name).write_text(html)
    left = re.findall(r'(?:href|src)="[^"]*assets/[^"]*"', html)
    print(name, len(html), left or '')
