#!/usr/bin/env python3
"""Generates the Articles section (public/articles/) from articles_content.ARTICLES.
Each article is the text version of one short video, with a click-to-load YouTube player.
The section stays hidden from the menu and sitemap until at least one article is published."""
import sys, re, html, json, shutil, pathlib
sys.path.insert(0, '/home/claude')
from gen_library import page, ROOT
from articles_content import ARTICLES, SERIES

OUT = ROOT / 'articles'
LETTERS = {'S': ('S', 'top'), 'A': ('A', 'sk'), 'F': ('F', 'ind out'), 'E': ('E', 'xpose it')}

def md(text):
    """Tiny markdown: ## headings, - lists, 1. lists, **bold**, [text](url), paragraphs."""
    out, lst = [], None
    def inline(s):
        s = html.escape(s, quote=False)
        s = re.sub(r'\*\*(.+?)\*\*', r'<b>\1</b>', s)
        return re.sub(r'\[(.+?)\]\((.+?)\)', r'<a href="\2">\1</a>', s)
    for block in [b.strip() for b in text.strip().split('\n\n')]:
        lines = block.split('\n')
        if block.startswith('## '):
            out.append(f'<h2>{inline(block[3:])}</h2>')
        elif all(l.startswith('- ') for l in lines):
            out.append('<ul>' + ''.join(f'<li>{inline(l[2:])}</li>' for l in lines) + '</ul>')
        elif all(re.match(r'\d+\. ', l) for l in lines):
            out.append('<ol>' + ''.join(f'<li>{inline(re.sub(r"^\d+\. ", "", l))}</li>' for l in lines) + '</ol>')
        else:
            out.append(f'<p>{inline(" ".join(lines))}</p>')
    return '\n'.join(out)

def words(a):
    return len(re.sub(r'[#*\-\[\]()]', ' ', a['body']).split())

def article_body(a):
    l, r = LETTERS[a['safe'][0]]
    also = ' · '.join(f'<a href="{u}" rel="noopener noreferrer" target="_blank">{n}</a>' for n, u in (('LinkedIn', a.get('linkedin')), ('Instagram', a.get('instagram'))) if u)
    video = ''
    if a.get('youtube_id'):
        video = f'''<figure class="vf" data-yt="{html.escape(a['youtube_id'])}" data-title="{html.escape(a['title'], quote=True)}">
        <button class="vf-play" type="button" aria-label="Play the video: {html.escape(a['title'], quote=True)}">
          <img src="thumb.jpg" alt="" width="540" height="960" loading="lazy">
          <span class="vf-btn" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M8 5v14l11-7z"/></svg></span>
        </button>
        <figcaption class="vf-note">Pressing play connects your browser to YouTube (Google), which may use cookies or similar technologies. Until then, nothing is sent to them. See our <a href="../../privacy/">privacy notice</a>. You can read the full article without playing the video.{(' Also on ' + also + '.') if also else ''}</figcaption>
      </figure>'''
    rel = ''.join(f'<a class="card ln-card" href="../../{p}"><b>{t}</b><span>{d}</span><span class="go">{g}</span></a>' for p, t, d, g in a['related'])
    return f'''<main id="content">
  <article class="band">
    <div class="wrap ar-wrap">
      <p class="crumb"><a href="../">Articles</a> <span aria-hidden="true">/</span> {SERIES[a['series']]}</p>
      <h1>{a['title']}</h1>
      <p class="ar-meta"><time datetime="{a['date']}">{a['date_label']}</time> · {max(1, round(words(a) / 200))} min read · {SERIES[a['series']]}</p>
      <div class="ar-grid">
        {video}
        <div class="ar-body">
          <p class="lead">{a['lead']}</p>
          {md(a['body'])}
          <aside class="ar-safe" aria-label="Your S.A.F.E. move"><p class="g-h">Your S.A.F.E. move</p><strong><b>{l}</b>{r}</strong><p>{a['safe'][1]}</p></aside>
          <p class="ar-note">{a.get('note', 'Fictional example. Names and companies are made up.')}</p>
        </div>
      </div>
    </div>
  </article>
  <section class="band calm" aria-labelledby="h-more">
    <div class="wrap">
      <h2 id="h-more">Go one step further</h2>
      <div class="ln-grid">{rel}</div>
    </div>
  </section>
</main>'''

def index_body(items):
    cards = ''.join(f'''<a class="card ln-card" href="{a['slug']}/">
        <span class="ar-series">{SERIES[a['series']]}</span>
        <b>{a['title']}</b>
        <span>{a['lead']}</span>
        <span class="ln-mins">{a['date_label']}{' · with video' if a.get('youtube_id') else ''}</span>
        <span class="go">Read the article</span>
      </a>''' for a in items)
    return f'''<main id="content">
  <section class="band">
    <div class="wrap">
      <p class="eyebrow">Articles</p>
      <h1>One scam, one minute, one safe habit.</h1>
      <p class="lead lib-lead">Each article is the full text of one of our short videos, so you can read it, share it or print it. New ones arrive twice a week.</p>
      <div class="ln-grid">{cards}</div>
    </div>
  </section>
</main>'''

HAND = [('index.html', ''), ('report/index.html', '../'), ('contact/index.html', '../'), ('privacy/index.html', '../')]

def sync_nav(live):
    """Show the Articles menu link on the hand-written pages only when articles are live."""
    for f, up in HAND:
        fp = ROOT / f; t = fp.read_text()
        link = f'    <a href="{up}articles/">Articles</a>\n'
        anchor = f'    <a href="{up}library/">Common scams</a>\n'
        if live and link not in t:
            t = t.replace(anchor, anchor + link, 1)
        if not live:
            t = t.replace(link, '')
        fp.write_text(t)

def main(include_drafts=False):
    items = sorted([a for a in ARTICLES if include_drafts or not a.get('draft')], key=lambda a: a['date'], reverse=True)
    if OUT.exists():
        shutil.rmtree(OUT)
    sync_nav(bool(items))
    if not items:
        print('articles: none published, section not generated')
        return
    OUT.mkdir()
    (OUT / 'index.html').write_text(page(1, 'Articles: short scam lessons for UK small businesses', 'Short, practical articles on scams that target UK small businesses, each with its video and one safe habit to use at work.', index_body(items), current='articles'))
    for a in items:
        d = OUT / a['slug']; d.mkdir()
        if a.get('thumb'):
            shutil.copy(a['thumb'], d / 'thumb.jpg')
        doc = page(2, a['title'], html.escape(a['description'], quote=True), article_body(a), current='articles', scripts=['video.js'])
        meta = {'date': a['date'], 'youtube_id': a.get('youtube_id', ''), 'upload': a.get('video_upload', a['date']), 'duration': a.get('duration', '')}
        doc = doc.replace('</head>', f'<meta name="ct-article" content="{html.escape(json.dumps(meta), quote=True)}">\n</head>', 1)
        (d / 'index.html').write_text(doc)
    print('articles:', len(items))

if __name__ == '__main__':
    main(include_drafts='--drafts' in sys.argv)
