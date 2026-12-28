#!/usr/bin/env python3
"""Adds SEO to every page (canonical, Open Graph, structured data) and writes sitemap.xml and robots.txt.
Safe to rerun: it replaces its own block each time. Change SITE if the domain changes."""
import re, json, html, pathlib, datetime

SITE = 'https://checktwice.co.uk'
ROOT = pathlib.Path('/home/claude/human-circuit-site/public')
TODAY = datetime.date.today().isoformat()
PUBLISHED = '2026-12-01'
ORG = {'@type': 'Organization', '@id': SITE + '/#org', 'name': 'Check Twice', 'url': SITE + '/',
       'logo': SITE + '/favicon.svg',
       'description': 'A free, independent project that supports UK businesses to spot, stop and report scams.',
       'areaServed': {'@type': 'Country', 'name': 'United Kingdom'}}

def url_for(path):
    rel = path.relative_to(ROOT).parent.as_posix()
    return SITE + '/' if rel == '.' else f'{SITE}/{rel}/'

def text(s):
    return html.unescape(re.sub(r'<[^>]+>', '', s)).strip()

def crumbs(url, title):
    parts = url[len(SITE):].strip('/').split('/')
    if parts == ['']:
        return None
    names = {'articles': 'Articles', 'report': 'Report', 'learn': 'Training', 'library': 'Common scams', 'toolkit': 'Free toolkit', 'contact': 'Feedback', 'for-business': 'For business owners', 'verify': 'Verify a certificate', 'lab': 'Practice Lab'}
    items = [{'@type': 'ListItem', 'position': 1, 'name': 'Home', 'item': SITE + '/'}]
    for i, p in enumerate(parts, 2):
        u = SITE + '/' + '/'.join(parts[:i - 1]) + '/'
        items.append({'@type': 'ListItem', 'position': i, 'name': title if i == len(parts) + 1 else names.get(p, p), 'item': u})
    return {'@type': 'BreadcrumbList', 'itemListElement': items}

def graph_for(url, title, desc, doc):
    g = []
    path = url[len(SITE):]
    if path == '/':
        g += [ORG, {'@type': 'WebSite', '@id': SITE + '/#site', 'name': 'Check Twice', 'url': SITE + '/', 'inLanguage': 'en-GB', 'publisher': {'@id': SITE + '/#org'}}]
    page = {'@type': 'WebPage', 'name': title, 'description': desc, 'url': url, 'inLanguage': 'en-GB',
            'isPartOf': {'@id': SITE + '/#site'}, 'publisher': {'@id': SITE + '/#org'}, 'dateModified': TODAY}
    if re.match(r'^/library/[a-z-]+/$', path) or path == '/report/':
        page = {'@type': 'Article', 'headline': title[:110], 'description': desc, 'url': url, 'mainEntityOfPage': url,
                'inLanguage': 'en-GB', 'datePublished': PUBLISHED, 'dateModified': TODAY,
                'author': {'@id': SITE + '/#org'}, 'publisher': ORG, 'image': SITE + '/assets/og-image.png',
                'isAccessibleForFree': True}
    elif re.match(r'^/articles/[a-z0-9-]+/$', path):
        meta = json.loads(html.unescape(re.search(r'<meta name="ct-article" content="([^"]*)"', doc).group(1)))
        page = {'@type': 'Article', 'headline': title[:110], 'description': desc, 'url': url, 'mainEntityOfPage': url,
                'inLanguage': 'en-GB', 'datePublished': meta['date'], 'dateModified': TODAY,
                'author': {'@id': SITE + '/#org'}, 'publisher': ORG, 'image': SITE + '/assets/og-image.png', 'isAccessibleForFree': True}
        if meta.get('youtube_id'):
            page['video'] = {'@type': 'VideoObject', 'name': title, 'description': desc,
                             'thumbnailUrl': url + 'thumb.jpg', 'uploadDate': meta['upload'],
                             'embedUrl': 'https://www.youtube-nocookie.com/embed/' + meta['youtube_id'],
                             'contentUrl': 'https://www.youtube.com/shorts/' + meta['youtube_id']}
            if meta.get('duration'):
                page['video']['duration'] = meta['duration']
    elif re.match(r'^/learn/\d\d-[a-z-]+/$', path):
        pics = [SITE + '/assets/learn/' + f for f in dict.fromkeys(re.findall(r'src="(?:\.\./)+assets/learn/([a-z0-9-]+-720\.webp)"', doc))]
        mins = re.search(r'about (\d+) minutes', doc)
        page = {'@type': 'Course', 'name': title, 'description': desc, 'url': url, 'inLanguage': 'en-GB',
                'provider': ORG, 'isAccessibleForFree': True, 'educationalLevel': 'Beginner',
                'audience': {'@type': 'BusinessAudience', 'audienceType': 'UK small businesses and their staff'},
                'offers': {'@type': 'Offer', 'price': 0, 'priceCurrency': 'GBP', 'category': 'Free'},
                'hasCourseInstance': {'@type': 'CourseInstance', 'courseMode': 'online',
                                      'courseWorkload': f'PT{mins.group(1) if mins else 15}M'}}
        if pics:
            page['image'] = pics
    g.append(page)
    bc = crumbs(url, title)
    if bc:
        g.append(bc)
    return {'@context': 'https://schema.org', '@graph': g}

pages = sorted(ROOT.rglob('index.html'))
sitemap = []
for p in pages:
    doc = p.read_text()
    doc = re.sub(r'\n?<!-- seo -->.*?<!-- /seo -->', '', doc, flags=re.S)
    url = url_for(p)
    title = text(re.search(r'<title>(.*?)</title>', doc, re.S).group(1)).replace(' | Check Twice', '')
    desc = text(re.search(r'<meta name="description" content="([^"]*)"', doc).group(1))
    noindex = 'noindex' in doc
    share = (f'{SITE}/assets/og-image.png', 'Check Twice: Small checks. Safer business. Stop, Ask, Find out, Expose it.')
    mm = re.match(r'^/learn/(\d\d)-[a-z-]+/$', url[len(SITE):])
    if mm and (ROOT / 'assets' / 'learn' / f'share-module-{mm.group(1)}.jpg').exists():
        alt1 = re.search(r'<img class="ln-illo"[^>]* alt="([^"]*)"', doc)
        share = (f'{SITE}/assets/learn/share-module-{mm.group(1)}.jpg', html.unescape(alt1.group(1)) if alt1 else title)
    imgs = [(SITE + '/assets/learn/' + f, html.unescape(a)) for f, a in re.findall(r'<img class="ln-illo" src="(?:\.\./)+assets/learn/([a-z0-9-]+-720\.webp)"[^>]* alt="([^"]*)"', doc)]
    e = lambda s: html.escape(s, quote=True)
    block = [f'<link rel="canonical" href="{url}">',
             '<meta property="og:site_name" content="Check Twice">',
             f'<meta property="og:type" content="{"website" if url == SITE + "/" else "article"}">',
             f'<meta property="og:title" content="{e(title)}">',
             f'<meta property="og:description" content="{e(desc)}">',
             f'<meta property="og:url" content="{url}">',
             f'<meta property="og:image" content="{share[0]}">',
             '<meta property="og:image:width" content="1200"><meta property="og:image:height" content="630">',
             f'<meta property="og:image:alt" content="{e(share[1])}">',
             '<meta property="og:locale" content="en_GB">',
             '<meta name="twitter:card" content="summary_large_image">',
             '<meta name="theme-color" content="#070B14">']
    if not noindex:
        block.append('<script type="application/ld+json">' + json.dumps(graph_for(url, title, desc, doc), ensure_ascii=False).replace('</', '<\\/') + '</script>')
        sitemap.append((url, '1.0' if url == SITE + '/' else '0.8', imgs))
    tag = '<!-- seo -->\n' + '\n'.join(block) + '\n<!-- /seo -->'
    doc = re.sub(r'(<meta name="description" content="[^"]*">)', lambda m: m.group(1) + '\n' + tag, doc, count=1)
    p.write_text(doc)

xml = ['<?xml version="1.0" encoding="UTF-8"?>', '<urlset xmlns="http://www.sitemaps.org/schemas/sitemap/0.9" xmlns:image="http://www.google.com/schemas/sitemap-image/1.1">']
xml += [f'  <url><loc>{u}</loc><lastmod>{TODAY}</lastmod><priority>{pr}</priority>' + ''.join(f'<image:image><image:loc>{iu}</image:loc></image:image>' for iu, _a in im) + '</url>' for u, pr, im in sitemap]
xml.append('</urlset>')
(ROOT / 'sitemap.xml').write_text('\n'.join(xml) + '\n')

(ROOT / 'robots.txt').write_text(f'''# Check Twice: free cyber security awareness for UK small businesses.
# Search engines, AI search assistants and AI training crawlers are all welcome:
# the aim is to help as many people as possible spot and stop scams.
User-agent: *
Allow: /
Disallow: /api/

Sitemap: {SITE}/sitemap.xml
''')
print(f'pages: {len(pages)}, in sitemap: {len(sitemap)}')

# Guard: a stray noindex tag hid the privacy page for a week after launch. Stop the build if one appears again.
stray = [p.relative_to(ROOT).as_posix() for p in pages if p.name == 'index.html' and 'name="robots" content="noindex"' in p.read_text()]
if stray:
    raise SystemExit('noindex found on: ' + ', '.join(stray))
