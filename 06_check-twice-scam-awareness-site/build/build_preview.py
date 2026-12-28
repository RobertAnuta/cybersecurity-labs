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
for n in ['common.js', 'report.js', 'contact.js', 'games.js', 'toolkit.js', 'learn.js', 'video.js', 'check.js', 'verify.js', 'lab.js']:
    code = (root / 'assets' / n).read_text()
    code = re.sub(r"'(library/[a-z-]+/)'", lambda m: "'" + flat('/' + m.group(1)) + "'", code)
    code = code.replace("'../report/'", "'report.html'")
    js[n] = code

# The preview has no server, so the final check and certificate check use a stand-in that
# answers like the real API (sample questions, a made-up certificate).
import subprocess, json as _json
QBANK = _json.loads(subprocess.check_output(['node', '--input-type=module', '-e', "import('/home/claude/human-circuit-site/src/questions.js').then(m=>console.log(JSON.stringify(m.QUESTIONS)))"]))
MOCK = """<script>
// Preview only: the live site marks answers on the server. This copy uses the same 30-question bank.
window.ctApi = async (path, opts) => {
  const bank = """ + _json.dumps(QBANK) + """;
  if (path.startsWith('/api/check/start')) {
    const pick = bank.slice().sort(() => Math.random() - 0.5).slice(0, 10);
    window.__ctPick = pick.map((q) => q.id);
    return { ok: true, paper: 'preview', version: '1.0', passMark: 80, questions: pick.map((q) => ({ id: q.id, q: q.q, o: q.o })) };
  }
  if (path.startsWith('/api/check/submit')) {
    const a = JSON.parse(opts.body).answers;
    const ids = window.__ctPick || Object.keys(a);
    const right = ids.filter((id) => a[id] === bank.find((q) => q.id === id).a).length;
    const score = right * 10;
    const today = new Date().toISOString().slice(0, 10);
    const next = new Date(Date.now() + 365 * 864e5).toISOString().slice(0, 10);
    return { ok: true, score, passed: score >= 80,
      missedTopics: score === 100 ? [] : [{ name: 'Payments and bank details', module: '/learn/02-follow-the-money/' }],
      certificate: score >= 80 ? { code: 'CT-PREVW-00000-00000-00000-00000-0000', date: today, expires: next, version: '1.0' } : undefined };
  }
  if (path.startsWith('/api/verify')) {
    const c = new URLSearchParams(path.split('?')[1]).get('c') || '';
    const ok = c.toUpperCase().startsWith('CT-PREVW');
    return { ok: true, valid: ok, expired: false, date: new Date().toISOString().slice(0, 10), expires: new Date(Date.now() + 365 * 864e5).toISOString().slice(0, 10), version: '1.0' };
  }
  return { ok: false };
};
</script>
"""

pages = sorted(p for p in root.rglob('index.html'))
for path in pages:
    rel = path.parent.relative_to(root).as_posix()
    base = '/' if rel == '.' else '/' + rel + '/'
    html = path.read_text()
    html = re.sub(r'<link rel="preload"[^>]*>\n', '', html)
    html = html.replace('data-base="../"', 'data-base=""')
    if 'assets/check.js' in html or 'assets/verify.js' in html:
        html = html.replace('</head>', MOCK + '</head>', 1)
    html = re.sub(r'<link rel="icon"[^>]*>\n', '', html)
    html = re.sub(r'<link rel="stylesheet" href="[^"]*assets/site.css">', lambda m: '<style>\n' + css + '\n</style>', html)
    for n, code in js.items():
        html = re.sub(r'<script src="[^"]*assets/' + re.escape(n) + r'" defer></script>', lambda m, c=code: '<script>\n' + c + '\n</script>', html)
    html = re.sub(r'src="[^"]*assets/hero.svg"', f'src="{hero}"', html)
    for csv in path.parent.glob('*.csv'):
        html = html.replace(f'href="{csv.name}"', 'href="data:text/csv;base64,' + base64.b64encode(csv.read_bytes()).decode() + '"')
    # inline the module illustrations (the 720 px file; srcset is dropped in the preview)
    html = re.sub(r' srcset="[^"]*assets/learn/[^"]*" sizes="[^"]*"', '', html)
    for img in set(re.findall(r'src="(?:\.\./)+assets/learn/([a-z0-9-]+\.webp)"', html)):
        fp = root / 'assets' / 'learn' / img
        html = re.sub(r'src="(?:\.\./)+assets/learn/' + re.escape(img) + '"', 'src="data:image/webp;base64,' + base64.b64encode(fp.read_bytes()).decode() + '"', html)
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
