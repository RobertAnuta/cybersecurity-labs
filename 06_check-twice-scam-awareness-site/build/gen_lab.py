#!/usr/bin/env python3
"""Builds the Practice Lab: short hands-on simulations. Everything runs in the browser; nothing is sent or stored."""
import pathlib, re

ROOT = pathlib.Path('/home/claude/human-circuit-site/public')
frame = (ROOT / 'privacy/index.html').read_text()
HEAD = frame[:frame.index('</head>')]
HEADER = frame[frame.index('<body>'):frame.index('<main')]
FOOTER = frame[frame.index('<footer'):frame.index('</footer>') + len('</footer>')] + '\n'


def page(rel, title, desc, main, scripts):
    up = '../' * (rel.count('/') + 1)
    head = re.sub(r'<title>.*?</title>', f'<title>{title} | Check Twice</title>', HEAD)
    head = re.sub(r'<meta name="description" content="[^"]*">', f'<meta name="description" content="{desc}">', head)
    head = re.sub(r'<!-- seo -->.*?<!-- /seo -->\n', '', head, flags=re.S)
    head = head.replace('href="../', f'href="{up}')
    header = HEADER.replace('href="../"', f'href="{up}"').replace('href="../', f'href="{up}')
    footer = FOOTER.replace('href="../', f'href="{up}')
    tags = ''.join(f'<script src="{up}assets/{s}" defer></script>\n' for s in ['common.js'] + scripts)
    out = ROOT / rel / 'index.html'
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(f'{head}</head>\n{header}{main}\n\n{footer}{tags}</body>\n</html>\n')
    print('wrote', out.relative_to(ROOT))


SAFE_NOTE = '<p class="fine lab-fine">This is a training simulation. Nothing you type or click here is saved or sent.</p>'

def shell(eyebrow, h1, lead, body, module, guide=None):
    links = f'<a class="btn ghost" href="../../learn/{module[0]}/">{module[1]}</a>'
    if guide:
        links += f' <a class="btn ghost" href="../../library/{guide[0]}/">{guide[1]}</a>'
    return f'''<main class="band" id="content">
  <div class="wrap lab" data-lab-root>
    <p class="crumb"><a href="../">Practice Lab</a> <span aria-hidden="true">/</span> {eyebrow}</p>
    <h1>{h1}</h1>
    <p class="lead">{lead}</p>
    {SAFE_NOTE}
    {body}
    <section class="lab-next" aria-labelledby="h-next">
      <h2 id="h-next">Keep going</h2>
      <div class="actions"><a class="btn" href="../">Back to the Practice Lab</a> {links}</div>
    </section>
  </div>
</main>'''


INDEX = '''<main class="band" id="content">
  <div class="wrap">
    <p class="eyebrow">Practice Lab</p>
    <h1>Try it safely before it happens for real</h1>
    <p class="lead lib-lead">Three short simulations, about 3 minutes each. You make the decision, see what happens, and learn the habit that keeps you safe. Nothing you type or click is saved or sent.</p>
    <div class="cards lab-cards">
      <a class="card tile" href="password/"><span class="tk-fmt">About 5 minutes</span><b>Guess it, then build it</b><span>Guess a made-up person's password from her social media posts, then build one nobody could guess.</span><span class="go">Start</span></a>
      <a class="card tile" href="attachment/"><span class="tk-fmt">About 3 minutes</span><b>The suspicious attachment</b><span>Three emails, three files. Open, report or check? Look closely: one of them is fine.</span><span class="go">Start</span></a>
      <a class="card tile" href="app-permissions/"><span class="tk-fmt">About 3 minutes</span><b>The app that wants everything</b><span>No password needed: some scams just ask you to click Allow. Spot the risky request, then clean up your connected apps.</span><span class="go">Start</span></a>
    </div>
  </div>
</main>'''

PASSWORD = shell('Strong password', 'Build a strong password',
  'First, see how easily a password can be guessed from someone\'s social media. Then build one that can\'t be.',
  '''<div data-lab="guess"></div>

    <section class="lab-stage" id="builder" aria-labelledby="h-pw1" data-lab="password">
      <div class="st-bar"><span class="st-tag">Part 2 · Build</span><h2 id="h-pw1" class="st-title">Build one nobody can guess</h2></div>
      <div class="st-body">
      <p class="hint" id="pw-hint">Please don't use a real password. Make one up, it stays on this page. Most work systems don't accept spaces, so join words with a hyphen.</p>
      <div class="pw-row">
        <input id="pw" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" aria-describedby="pw-hint pw-level" maxlength="80" placeholder="Try Biscuit2019! first">
        <button class="btn ghost" type="button" data-pw-idea>Give me an idea</button>
      </div>
      <div class="pw-meter" aria-hidden="true"><i data-pw-fill></i></div>
      <p class="pw-level" id="pw-level" aria-live="polite" data-pw-level>Start typing to see the result.</p>
      <ul class="pw-checks" data-pw-checks>
        <li data-check="len">At least 15 characters</li>
        <li data-check="common">Not one of the passwords criminals try first</li>
        <li data-check="pattern">Not a word plus numbers and a symbol, like Summer2026!</li>
        <li data-check="words">Three or more random words</li>
        <li data-check="mix">A capital letter, a number and a symbol (most work systems ask for these)</li>
      </ul>
      <p class="lab-tip" data-pw-tip></p>
      </div>
    </section>

    <div data-lab="pw-quiz"></div>

    <section class="calm-note lab-safe">
      <p><b>The S.A.F.E. move:</b> <b>Stop</b> reusing passwords. <b>Ask</b> yourself: would someone who knows me, or a list of common passwords, guess this? <b>Find out</b> if your business has a password manager, and use it. <b>Expose it:</b> if you think a password has leaked, change it straight away and tell IT.</p>
    </section>''',
  ('03-lock-the-front-door', 'Module 03: Lock the Front Door'), ('sign-in-prompts', 'Sign-in requests you didn\'t start'))

ATTACH = shell('Suspicious attachment', 'The suspicious attachment',
  'Three emails land in your inbox, each with a file. For each one, decide: open it, check with the sender, or report it. Point at a file to see its full name.',
  '''<div data-lab="attachment"></div>
    <section class="calm-note lab-safe">
      <p><b>The S.A.F.E. move:</b> <b>Stop</b> before you open a file you weren't expecting. <b>Ask</b>: does the full file name end in .exe, .js, .zip or .docm, or does it ask you to "enable content"? <b>Find out</b> by contacting the sender a way you already use. <b>Expose it:</b> report it to IT or forward it to report@phishing.gov.uk.</p>
    </section>''',
  ('04-safe-devices-safe-data', 'Module 04: Safe Devices, Safe Data'))

APPS = shell('App permissions', 'The app that wants everything',
  'Some scams never ask for your password. They ask you to click Allow, and an app gets into your email for months. Part 1: decide what to do with a request. Part 2: clean up your connected apps.',
  '''<div data-lab="apps"></div>
    <section class="calm-note lab-safe">
      <p><b>The S.A.F.E. move:</b> <b>Stop</b> before you click Allow. <b>Ask</b>: does this app really need to read, send and delete all my email? <b>Find out</b> from IT whether the app is approved. <b>Expose it:</b> if you allowed something odd, remove its access and tell IT, even if nothing seems wrong yet.</p>
    </section>''',
  ('03-lock-the-front-door', 'Module 03: Lock the Front Door'), ('sign-in-prompts', 'Sign-in requests you didn\'t start'))

page('lab', 'Practice Lab: free scam and security simulations', 'Short, safe simulations for UK small business staff: build a strong password, spot a dangerous attachment and stop an app that wants too much access.', INDEX.replace('href="../../', 'href="../'), [])
page('lab/password', 'Build a strong password: free simulation', 'See how criminals guess passwords and build one they won\'t crack. A free, safe simulation from Check Twice. Nothing is saved or sent.', PASSWORD, ['lab.js'])
page('lab/attachment', 'The suspicious attachment: free simulation', 'Three emails, three files. Practise spotting dangerous attachments safely. A free simulation from Check Twice.', ATTACH, ['lab.js'])
page('lab/app-permissions', 'The app that wants everything: free simulation', 'Practise spotting risky app permission requests and removing connected apps. A free, safe simulation from Check Twice.', APPS, ['lab.js'])
