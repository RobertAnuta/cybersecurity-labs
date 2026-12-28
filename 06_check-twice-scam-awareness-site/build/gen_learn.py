#!/usr/bin/env python3
"""Generates the Learn section (public/learn/): an overview and six interactive modules."""
import sys, re, html
sys.path.insert(0, '/home/claude')
from gen_library import page, ROOT, LOGO
from learn_content import MODULES
from spots import spot

CONTENT_VERSION = '1.0'

BAIT = ('<div class="bait" hidden role="alert">' + spot('hacked') +
        '<div><p class="bait-t">Caught. This was the trap.</p><p class="bait-s">In real life, this click is how a scammer gets in. Nothing happened to your device.</p></div>'
        '<button type="button" class="bait-x" data-bait-close aria-label="Close">&times;</button></div>')

def bait(html_):
    html_ = re.sub(r'<p class="fake-btn">(.*?)</p>', lambda m: f'<p><button type="button" class="fake-btn" data-bait>{m.group(1)}</button></p>', html_)
    if 'data-bait' in html_:
        html_ = html_.replace('</main>', f'<template id="bait-tpl">{BAIT}</template>\n</main>', 1)
    return html_


LETTERS = [('S', 'top'), ('A', 'sk'), ('F', 'ind out'), ('E', 'xpose it')]

def choice_step(kind, title, scene, question, options, correct, explain, clues):
    opts = ''.join(f'<button type="button" class="btn ghost" data-opt="{i}">{o}</button>' for i, o in enumerate(options))
    cl = ''.join(f'<li>{c}</li>' for c in clues)
    return f'''<section class="ln-step" aria-labelledby="{kind}-h"><p class="ln-kind">{kind_label(kind)}</p><h2 id="{kind}-h" tabindex="-1">{title}</h2>
      {scene}
      <p class="ln-q">{question}</p>
      <div class="ln-choice g-options" data-correct="{correct}" role="group" aria-label="Your answer">{opts}</div>
      <div class="ln-fb" tabindex="-1" role="status"><p class="ln-verdict verdict">The best answer: {html.escape(re.sub('<[^>]+>', '', options[correct]))}</p><p>{explain}</p><ol class="clues">{cl}</ol></div>
    </section>'''

def kind_label(kind):
    return {'hook': 'Start here', 's1': 'Your turn', 's2': 'Your turn'}.get(kind, '')

def concept_step(i, n, title, paras, points):
    ps = ''.join(f'<p>{p}</p>' for p in paras)
    pts = f'<ul class="ln-points">{"".join(f"<li>{x}</li>" for x in points)}</ul>' if points else ''
    return f'''<section class="ln-step" aria-labelledby="c{i}-h"><p class="ln-kind">Key idea {i} of {n}</p><h2 id="c{i}-h" tabindex="-1">{title}</h2>
      <div class="ln-body">{ps}{pts}</div>
    </section>'''

FOCUS = {'01': 'Spot phishing and scams', '02': 'Prevent payment fraud', '03': 'Protect your accounts', '04': 'Protect devices and data', '05': 'Use AI safely', '06': 'Respond to an incident'}
REVIEWED = '28 December 2026'

# Hands-on simulations inside modules (public/assets/lab.js). The module's Next button stays locked until it is finished.
LABS = {
    '01': ('apps', 'The app that wants everything', 'Some phishing never asks for your password. It asks you to click Allow. See what happens, then clean up a list of connected apps.'),
    '03': ('passwords', 'How passwords get guessed', 'Read how criminals guess passwords, then think like one: investigate two made-up people from their public posts, and finish with a short test.'),
    '04': ('attachment', 'The suspicious attachment', 'Three emails, three files. For each one, decide: open it, check with the sender, or report it. Point at a file to see its full name.'),
}

def module_page(m, idx):
    steps = []
    h = m['hook']
    steps.append(choice_step('hook', 'What would you do?', *h))
    for i, c in enumerate(m['concepts'], 1):
        steps.append(concept_step(i, len(m['concepts']), *c))
    for k, s in enumerate(m['scenarios'], 1):
        steps.append(choice_step(f's{k}', 'Try this one' if k == 1 else 'One more', *s))
    if m['num'] in LABS:
        key, title, intro = LABS[m['num']]
        steps.append(f'''<section class="ln-step lab-step" aria-labelledby="lab-h"><p class="ln-kind">Hands-on simulation</p><h2 id="lab-h" tabindex="-1">{title}</h2>
      <p>{intro} Nothing you type or click is saved or sent.</p>
      <div data-lab="{key}"></div>
      <noscript><p>This simulation needs JavaScript. You can carry on with the next step.</p></noscript>
    </section>''')
    safe = ''.join(f'<div><strong><b>{l}</b>{r}</strong><p>{t}</p></div>' for (l, r), t in zip(LETTERS, m['safe']))
    steps.append(f'''<section class="ln-step" aria-labelledby="r-h"><p class="ln-kind">Recap</p><h2 id="r-h" tabindex="-1">Your S.A.F.E. move for this topic</h2>
      <div class="method method-2">{safe}</div>
      <div class="tech"><p class="g-h">For IT and technical staff</p><p>{m['tech']}</p></div>
    </section>''')
    qs = []
    for qi, (q, opts, ans, why) in enumerate(m['quiz'], 1):
        os_ = ''.join(f'<label><input type="radio" name="q{qi}" value="{oi}"><span>{o}</span></label>' for oi, o in enumerate(opts))
        qs.append(f'<fieldset class="ln-q" data-answer="{ans}"><legend><span>{qi}</span>{q}</legend>{os_}<p class="ln-why"><b>Answer: {html.escape(opts[ans])}.</b> {why}</p></fieldset>')
    steps.append(f'''<section class="ln-step quiz-step" aria-labelledby="q-h"><p class="ln-kind">Quick check</p><h2 id="q-h" tabindex="-1">5 questions, no time limit</h2>
      <p>Get 4 or more right for your certificate. You can change your answers and check again as often as you like.</p>
      <form class="ln-quiz">{''.join(qs)}<button class="btn" type="submit">Check my answers</button><p class="ln-result" tabindex="-1" role="status"></p></form>
    </section>''')
    steps.append(f'''<section class="ln-step cert-step" aria-labelledby="cert-h"><p class="ln-kind">Done</p><h2 id="cert-h" tabindex="-1">Module {m['num']} complete</h2>
      <div class="cert-panel">
        <label for="cert-name-in">Your name, for the certificate</label>
        <input id="cert-name-in" type="text" maxlength="60" autocomplete="name" placeholder="Your name">
        <p class="cert-note">Your name only appears on this page. It is not saved or sent anywhere.</p>
        <div class="actions"><button class="btn" type="button" data-print>Print or save as PDF</button>{next_link(idx)}</div>
      </div>
      <article class="cert" aria-label="Certificate preview">
        <div class="cert-brand">{LOGO}<span>CHECK <span class="twice">TWICE</span></span></div>
        <p class="cert-kicker">Certificate of completion</p>
        <p class="cert-small">This is to confirm that</p>
        <p class="cert-name">Your name</p>
        <p class="cert-small">has completed the free learning module</p>
        <p class="cert-module">Module {m['num']}: {m['title']}</p>
        <div class="cert-safe"><span><b>S</b>top</span><span><b>A</b>sk</span><span><b>F</b>ind out</span><span><b>E</b>xpose it</span></div>
        <p class="cert-date-line">Completed on <span class="cert-date">today</span> · content version {CONTENT_VERSION}</p>
        <p class="cert-disclaimer">A record of completing a free awareness module from Check Twice, an independent project for UK small businesses. Not an accredited qualification.</p>
      </article>
    </section>''')

    goals = ''.join(f'<li>{g}</li>' for g in m['goals'])
    body = f'''<main id="content">
  <section class="band ln-head">
    <div class="wrap ln-wrap">
      <p class="crumb"><a href="../">Learn</a> <span aria-hidden="true">/</span> Module {m['num']}</p>
      <p class="eyebrow">Module {m['num']} · about {m['mins']} minutes</p>
      <h1>{m['title']}</h1>
      <p class="ln-focus">{FOCUS[m['num']]}</p>
      <p class="lead">{m['tagline']}</p>
      <p class="reviewed">Last reviewed: {REVIEWED}</p>
      <details class="ln-goals"><summary>What you will be able to do</summary><ul>{goals}</ul></details>
    </div>
  </section>
  <section class="band ln-band">
    <div class="wrap ln-wrap">
      <div class="ln" data-pass="4" data-module="{m['num']}">
        <div class="ln-top"><span class="st-tag">Module {m['num']}</span><p class="ln-count">{len(steps)} steps</p><p class="ln-score" aria-live="polite" hidden></p><div class="ln-meter"><i class="ln-fill"></i></div></div>
        {''.join(steps)}
        <nav class="ln-nav" aria-label="Module steps" hidden><button type="button" class="btn ghost ln-prev">Back</button><button type="button" class="btn ln-next">Next</button></nav>
      </div>
    </div>
  </section>
</main>'''
    srcs = [('NCSC: Small organisations guide to cyber security', 'https://www.ncsc.gov.uk/collection/small-organisations-guide-to-cyber-security')]
    if m['num'] in ('05', '06'):
        srcs.append(('ICO: Personal data breaches, a guide', 'https://ico.org.uk/for-organisations/guide-to-dp/guide-to-the-uk-gdpr/personal-data-breaches'))
    if m['num'] == '05':
        srcs.append(('NCSC: The hidden risks of shadow AI', 'https://www.ncsc.gov.uk/blogs/the-hidden-risks-of-shadow-ai'))
    if m['num'] == '02':
        srcs.append(('Stop! Think Fraud: Protecting your business', 'https://stopthinkfraud.campaign.gov.uk/protecting-your-business'))
    return page(2, f"Module {m['num']}: {m['title']}", html.escape(m['tagline'], quote=True), body, current='learn', extra_sources=srcs, scripts=(['lab.js', 'learn.js'] if m['num'] in LABS else ['learn.js']))

def next_link(idx):
    if idx + 1 < len(MODULES):
        n = MODULES[idx + 1]
        return f'<a class="btn ghost" href="../{n["num"]}-{n["slug"]}/">Next: Module {n["num"]}</a>'
    return '<a class="btn ghost" href="../../toolkit/">Open the Toolkit</a>'

def index_page():
    cards = ''.join(f'''<a class="card ln-card" href="{m['num']}-{m['slug']}/" data-module="{m['num']}">
        <span class="ln-num">{m['num']}</span>
        <b>{m['title']}</b>
        <span class="ln-focus">{FOCUS[m['num']]}</span>
        <span>{m['tagline']}</span>
        <span class="ln-mins">About {m['mins']} minutes · certificate{' · <b>hands-on simulation</b>' if m['num'] in LABS else ''}</span>
        <span class="ln-done" hidden>Completed</span>
        <span class="go">Start module {m['num']}</span>
      </a>''' for m in MODULES)
    total = sum(m['mins'] for m in MODULES)
    body = f'''<main id="content">
  <section class="band">
    <div class="wrap">
      <p class="eyebrow">Learn</p>
      <h1>Six short modules. One safe habit.</h1>
      <p class="lead lib-lead">Free, self-paced lessons for everyone at work, from reception to the director. Each one takes about 12 to 15 minutes, uses real situations, and ends with a quick check and a certificate you can print. No account, no tracking, nothing sent to us.</p>
      <ul class="ln-facts"><li><b>{len(MODULES)} modules</b><span>about {total} minutes in total</span></li><li><b>Real scenarios</b><span>choose what you would do</span></li><li><b>Certificate</b><span>printed on your own device</span></li><li><b>For IT staff too</b><span>a technical note in every module</span></li></ul>
      <div class="ln-progress" data-ln-progress hidden><p><b data-ln-done>0</b> of {len(MODULES)} modules completed in this browser</p><div class="ln-meter"><i class="ln-fill"></i></div></div>
      <div class="ln-grid">{cards}</div>
      <div class="card final-cta">
        <div>
          <p class="eyebrow">When you've done the modules</p>
          <h2>Take the final check</h2>
          <p>10 questions, about 10 minutes. Pass with 80% and get a certificate your employer can check, and that you can add to LinkedIn.</p>
        </div>
        <a class="btn" href="final-check/">Take the final check</a>
      </div>
    </div>
  </section>
  <section class="band calm" aria-labelledby="h-team">
    <div class="wrap lib-two">
      <div>
        <h2 id="h-team">Running it with your team?</h2>
        <p>One module a month works well. Do it together in a team meeting, talk about the scenarios, and record it in the training tracker.</p>
        <a class="btn" href="../toolkit/tracker/">Get the training tracker</a>
      </div>
      <ol class="q3">
        <li><b>Start with Module 01</b><span>It teaches the S.A.F.E. habit used in every other module.</span></li>
        <li><b>Pick by role next</b><span>Module 02 for anyone who pays or approves money.</span></li>
        <li><b>Finish with Module 06</b><span>So everyone knows exactly what to do if something goes wrong.</span></li>
      </ol>
    </div>
  </section>
</main>'''
    return page(1, 'Learn: free cyber security awareness modules', 'Six free, self-paced cyber security awareness modules for UK small businesses, with real scenarios, a quick check and a printable certificate.', body, current='learn',
                extra_sources=[('NCSC: Small organisations guide to cyber security', 'https://www.ncsc.gov.uk/collection/small-organisations-guide-to-cyber-security')], scripts=['learn.js'])

def main():
    ln = ROOT / 'learn'
    ln.mkdir(exist_ok=True)
    (ln / 'index.html').write_text(index_page())
    for i, m in enumerate(MODULES):
        d = ln / f"{m['num']}-{m['slug']}"
        d.mkdir(exist_ok=True)
        (d / 'index.html').write_text(bait(module_page(m, i)))
    print('learn pages:', 1 + len(MODULES))

if __name__ == '__main__':
    main()
