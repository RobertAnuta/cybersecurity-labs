"""Full site scan under the real security headers: every page at 1280 and 390 px.
Reports console errors, CSP violations, failed requests, broken internal links, accessibility (axe),
and structural problems (h1 count, duplicate ids, images without alt or size, titles and descriptions)."""
import pathlib, re, json, urllib.parse
from collections import Counter
from playwright.sync_api import sync_playwright

ROOT = pathlib.Path('/home/claude/human-circuit-site/public')
B = 'http://127.0.0.1:8799'
AXE = pathlib.Path('/tmp/node_modules/axe-core/axe.min.js').read_text()
pages = sorted('/' + str(p.relative_to(ROOT).parent).replace('.', '').strip('/') + '/' if str(p.relative_to(ROOT).parent) != '.' else '/' for p in ROOT.rglob('index.html'))
pages = [p.replace('//', '/') for p in pages]
report = {'pages': len(pages), 'issues': []}
def issue(page, kind, detail): report['issues'].append((page, kind, detail))

titles, descs, links = Counter(), Counter(), set()
with sync_playwright() as p:
    br = p.chromium.launch()
    for w in (1280, 390):
        for path in pages:
            ctx = br.new_context(viewport={'width': w, 'height': 900})
            pg = ctx.new_page()
            errs, csp, bad = [], [], []
            pg.on('pageerror', lambda e: errs.append(str(e)[:160]))
            pg.on('console', lambda m: (csp if 'Content Security Policy' in m.text or 'Refused' in m.text else errs).append(m.text[:160]) if m.type in ('error', 'warning') else None)
            pg.on('response', lambda r: bad.append(f'{r.status} {r.url}') if r.status >= 400 and 'challenges.cloudflare.com' not in r.url else None)
            pg.on('requestfailed', lambda r: bad.append(f'FAILED {r.url}') if 'challenges.cloudflare.com' not in r.url else None)
            pg.goto(B + path, wait_until='load'); pg.wait_for_timeout(500)
            if w == 1280:
                info = pg.evaluate("""(()=>{
                  const ids=[...document.querySelectorAll('[id]')].map(e=>e.id);
                  const dup=ids.filter((x,i)=>ids.indexOf(x)!==i);
                  const vh1=[...document.querySelectorAll('h1')].filter(h=>h.offsetParent).length;const imgs=[...document.querySelectorAll('img')].filter(i=>!i.hasAttribute('alt')||!i.getAttribute('width')).map(i=>i.src.slice(-60));
                  const hrefs=[...document.querySelectorAll('a[href]')].map(a=>a.getAttribute('href'));
                  return {h1:vh1, dup:[...new Set(dup)], imgs, hrefs,
                          title:document.title, desc:(document.querySelector('meta[name=description]')||{}).content||'',
                          canon:(document.querySelector('link[rel=canonical]')||{}).href||'', lang:document.documentElement.lang}
                })()""")
                if info['h1'] != 1: issue(path, 'visible h1 count', info['h1'])
                if info['dup']: issue(path, 'duplicate ids', info['dup'])
                if info['imgs']: issue(path, 'img without alt/size', info['imgs'])
                if not info['lang']: issue(path, 'no lang', '')
                if not (10 <= len(info['title']) <= 70): issue(path, 'title length', f"{len(info['title'])}: {info['title']}")
                if not (50 <= len(info['desc']) <= 170): issue(path, 'description length', f"{len(info['desc'])}: {info['desc'][:80]}")
                titles[info['title']] += 1; descs[info['desc']] += 1
                for h in info['hrefs']:
                    if h.startswith(('http://', 'https://', 'mailto:', 'tel:', 'javascript:')):
                        continue
                    u = urllib.parse.urljoin(B + path, h).split('#')[0]
                    links.add((path, u))
            pg.context.close()
            if errs: issue(path, f'console errors @{w}', errs[:3])
            if csp: issue(path, f'CSP @{w}', csp[:3])
            if bad: issue(path, f'failed requests @{w}', sorted(set(bad))[:5])
            ctx2 = br.new_context(viewport={'width': w, 'height': 900}, bypass_csp=True)
            q = ctx2.new_page(); q.goto(B + path); q.wait_for_timeout(300)
            q.add_script_tag(content=AXE)
            v = q.evaluate("async()=>(await axe.run(document,{runOnly:['wcag2a','wcag2aa','wcag21aa','wcag22aa','best-practice']})).violations.map(v=>v.id+' x'+v.nodes.length+' '+v.nodes[0].target)")
            if v: issue(path, f'axe @{w}', v)
            ctx2.close()
    # internal links
    ctx = br.new_context(); rq = ctx.request
    seen = {}
    for src, u in sorted(links):
        if u not in seen:
            try: seen[u] = rq.get(u).status
            except Exception as e: seen[u] = str(e)[:40]
        if seen[u] != 200: issue(src, 'broken link', f'{seen[u]} {u}')
    br.close()
for t, n in titles.items():
    if n > 1: issue('-', 'duplicate title', f'{n}x {t}')
for d, n in descs.items():
    if n > 1: issue('-', 'duplicate description', f'{n}x {d[:80]}')
report['internal_links_checked'] = len({u for _, u in links})
print(json.dumps(report, indent=1))
