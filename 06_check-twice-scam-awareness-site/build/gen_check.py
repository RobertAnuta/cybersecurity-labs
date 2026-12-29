#!/usr/bin/env python3
"""Builds the final check, certificate check and business owner pages from the privacy page's frame."""
import pathlib, re, sys
sys.path.insert(0, '/home/claude')
from gen_learn import track

ROOT = pathlib.Path('/home/claude/human-circuit-site/public')
SITEKEY = '0x4AAAAAAG6k0J5-763r3uI_'
frame = (ROOT / 'privacy/index.html').read_text()
head_end = frame.index('</head>')
HEAD = frame[:head_end]
HEADER = frame[frame.index('<body>'):frame.index('<main')]
FOOTER = frame[frame.index('<footer'):frame.index('</footer>') + len('</footer>')] + '\n'


INDEX = (ROOT / 'index.html').read_text()
GAME_BAND = INDEX[INDEX.index('<section class="band game-band"'):INDEX.index('</section>', INDEX.index('<section class="band game-band"')) + len('</section>')]
DIALOG = INDEX[INDEX.index('<dialog id="unhookable"'):INDEX.index('</dialog>') + len('</dialog>')]


def page(rel, title, desc, main, scripts):
    depth = rel.count('/') + 1
    up = '../' * depth
    head = HEAD
    head = re.sub(r'<title>.*?</title>', f'<title>{title} | Check Twice</title>', head)
    head = re.sub(r'<meta name="description" content="[^"]*">', f'<meta name="description" content="{desc}">', head)
    head = re.sub(r'<!-- seo -->.*?<!-- /seo -->\n', '', head, flags=re.S)
    head = re.sub(r'<!-- DRAFT.*?-->\n<meta name="robots" content="noindex">\n', '', head, flags=re.S)
    head = head.replace('href="../', f'href="{up}')
    header = HEADER.replace('href="../"', f'href="{up}"').replace('href="../', f'href="{up}')
    footer = FOOTER.replace('href="../', f'href="{up}')
    tags = ''.join(f'<script src="{up}assets/{s}" defer></script>\n' for s in ['common.js'] + scripts)
    html = f'{head}</head>\n{header}{main}\n\n{footer}{tags}</body>\n</html>\n'
    out = ROOT / rel / 'index.html'
    out.parent.mkdir(parents=True, exist_ok=True)
    out.write_text(html)
    print('wrote', out.relative_to(ROOT))


CHECK = f'''<main class="band" id="content">
  <div class="wrap fc" id="check" data-sitekey="{SITEKEY}">
    <section data-view="locked" hidden aria-labelledby="h-locked">
      <div class="fc-locked">
        <span class="fc-lock" aria-hidden="true"><svg viewBox="0 0 24 24"><rect x="5" y="11" width="14" height="10" rx="2" fill="none" stroke="currentColor" stroke-width="2"/><path d="M8 11V8a4 4 0 0 1 8 0v3" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round"/></svg></span>
        <h1 id="h-locked">The final check opens after the six modules</h1>
        <p data-locked-text>The questions cover all six training modules, so finish those first. Your progress is kept in this browser.</p>
        <a class="btn" href="../" data-locked-go>Continue your training</a>
        <p class="fine">Using a different device or browser from the one you trained on? Your progress stays in the browser where you did the modules, so finish there.</p>
      </div>
    </section>

    <section data-view="intro" aria-labelledby="h-check">
      {track('final', '../')}
      <p class="eyebrow">Training · Final check</p>
      <h1 id="h-check">Scam awareness final check</h1>
      <p class="lead">10 questions, about 10 minutes. Pass with 80% or more and you get a certificate your employer can check, and that you can add to LinkedIn.</p>
      <ul class="fc-facts">
        <li><b>Different every time</b><span>The 10 questions are picked at random from a bank of 30.</span></li>
        <li><b>2 attempts</b><span>If you don't pass, you'll see which topics to look at again.</span></li>
        <li><b>No name, no email</b><span>Your answers are marked and then forgotten. Nothing is stored.</span></li>
      </ul>
      <p>The questions cover all six <a href="../">training modules</a>. If you haven't done them yet, start there.</p>
      <div class="actions">
        <button class="btn" type="button" data-start>Start the check</button>
      </div>
      <p class="fine" data-attempts aria-live="polite"></p>
      <p class="err" data-start-error role="alert"></p>
      <div class="card fc-prev" data-previous hidden>
        <p>You passed on <b data-prev-date></b> in this browser.</p>
        <button class="btn ghost" type="button" data-show-previous>Show my certificate</button>
      </div>
    </section>

    <section data-view="paper" hidden aria-labelledby="h-paper">
      <h2 id="h-paper">Final check: 10 questions</h2>
      <div class="qz-bar"><p class="qz-count" data-progress aria-live="polite"></p><ol class="qz-dots" aria-hidden="true" data-dots></ol></div>
      <form data-form novalidate>
        <div data-questions></div>
        <div class="qz-nav"><button class="btn ghost" type="button" data-fc-prev>Previous question</button><button class="btn" type="button" data-fc-next disabled>Next question</button></div>
        <div class="fc-last" data-fc-last hidden>
          <p class="fine">That was the last question. You can go back and change any answer before you submit.</p>
          <div class="fc-bot" data-turnstile></div>
          <button class="btn" type="submit" data-submit>Submit my answers</button>
        </div>
        <p class="err" data-submit-error role="alert"></p>
        <p class="fine">A quick security check runs in the background to stop automated guessing, usually with no puzzles.</p>
      </form>
    </section>

    <section data-view="result" hidden aria-labelledby="h-result">
      <h2 id="h-result" data-score></h2>
      <p class="lead" data-result-line></p>

      <div data-fail hidden>
        <p data-fail-note></p>
        <button class="btn" type="button" data-retry>Try again</button>
      </div>

      <div data-topics-wrap hidden>
        <h3>Topics to look at again</h3>
        <ul class="fc-topics" data-topics></ul>
      </div>

      <div data-pass hidden>
        <div class="fc-name no-print" data-name-box>
          <p class="fc-name-step">Step 1 of 2</p>
          <label class="fc-name-label" for="fc-name">Type your full name for your certificate</label>
          <input id="fc-name" type="text" autocomplete="name" maxlength="60" required aria-required="true" aria-describedby="fc-name-hint fc-name-err" placeholder="For example, Sam Taylor" data-name>
          <p class="fc-name-hint" id="fc-name-hint">Your name is only added to your copy, on this device. Check Twice never saves, stores or sends it. It is not part of the certificate code.</p>
          <p class="fc-name-err" id="fc-name-err" aria-live="polite" data-name-err></p>
        </div>
        <p class="fc-name-step no-print">Step 2 of 2: save or share your certificate</p>

        <div class="fc-cert" aria-label="Certificate">
          <p class="fc-cert-brand">CHECK <span class="twice">TWICE</span></p>
          <p class="fc-cert-kicker">Certificate</p>
          <p class="fc-cert-name" data-cert-name>Your name</p>
          <p>has passed the Check Twice scam awareness final check</p>
          <dl class="fc-cert-meta">
            <div><dt>Passed on</dt><dd data-cert-date></dd></div>
            <div><dt>Valid until</dt><dd data-cert-until></dd></div>
            <div><dt>Content version</dt><dd data-cert-version></dd></div>
            <div><dt>Certificate code</dt><dd class="fc-code" data-cert-code></dd></div>
          </dl>
          <p class="fc-cert-check">Check it at <a data-cert-url href="../../verify/"></a></p>
        </div>

        <div class="actions no-print">
          <a class="btn" data-linkedin href="https://www.linkedin.com/profile/add" target="_blank" rel="noopener">Add to LinkedIn</a>
          <button class="btn ghost" type="button" data-badge>Download badge</button>
          <button class="btn ghost" type="button" data-print>Print or save as PDF</button>
          <button class="btn ghost" type="button" data-copy>Copy check link</button>
        </div>
        <p class="fine no-print" data-copied aria-live="polite"></p>
        <div class="calm-note no-print">
          <p><b>For your employer:</b> give them the certificate code. They can check it at checktwice.co.uk/verify and note it in their training record. The code shows only that you passed, when, and which version of the training you took. It does not include your name or your score.</p>
        </div>
      </div>
    </section>
  </div>
</main>'''

VERIFY = '''<main class="band" id="content">
  <div class="wrap prose">
    <p class="eyebrow">Certificates</p>
    <h1>Check a certificate</h1>
    <p class="lead">Enter the code from a Check Twice certificate to confirm it is genuine.</p>
    <form class="card verify-form" id="verify" novalidate>
      <label class="label" for="code">Certificate code</label>
      <p class="hint" id="code-hint">It starts with CT- and is printed on the certificate.</p>
      <input id="code" name="c" type="text" autocomplete="off" spellcheck="false" autocapitalize="characters" maxlength="60" aria-describedby="code-hint" placeholder="CT-XXXXX-XXXXX-XXXXX-XXXXX-XXXXX-XXXX">
      <button class="btn" type="submit">Check the code</button>
    </form>
    <div id="verify-result" class="card verify-card" hidden tabindex="-1" aria-live="polite"></div>

    <h2>What a valid code tells you</h2>
    <ul>
      <li>The person passed the Check Twice final check with at least 80%.</li>
      <li>The date they passed and the version of the training they took.</li>
      <li>Whether it is still within its 12 months. Training should be repeated every year.</li>
    </ul>
    <p>A code does not include a name or a score, and Check Twice keeps no list of who has passed. Match each code to a person in your own <a href="../toolkit/tracker/">training record</a>.</p>
    <p class="fine">Check Twice is free awareness training. It is not an accredited qualification and it is not part of Cyber Essentials.</p>
  </div>
</main>'''

BUSINESS = '''<main class="band" id="content">
  <div class="wrap prose">
    <p class="eyebrow">For business owners</p>
    <h1>Train your team in about an hour. Keep the proof.</h1>
    <p class="lead">Free scam-awareness training for UK small businesses: six short modules with hands-on simulations, then a final check and a certificate for everyone who passes. No accounts, no sign-up, and your team's details never leave your business.</p>
    <div class="actions">
      <a class="btn" href="../learn/">Send your team here</a>
      <a class="btn ghost" href="../verify/">Check a certificate</a>
    </div>

    <h2>Why it's worth an hour of your team's time</h2>
    <p>Most scams that hit small firms don't break in through the IT. They arrive as a normal-looking invoice, a message "from the boss" or a call "from the bank", and one person has to decide what to do. A team that knows to stop and check is the cheapest protection you can have.</p>
    <p>It also helps with paperwork. Cyber insurance proposal forms often ask whether staff get phishing and security awareness training at least once a year, and larger customers ask the same in supplier questionnaires. Check Twice gives you a simple way to answer, with a record behind it.</p>

    <h2>How it works</h2>
    <ol class="q3">
      <li><b>Send your team the link</b><span>checktwice.co.uk/learn works on any phone or computer. Nobody needs an account.</span></li>
      <li><b>They do six short modules</b><span>About 12 minutes each, built on real cases, with hands-on simulations. One a week, or all in about an hour. Their place is kept in their browser.</span></li>
      <li><b>They take the final check</b><span>It opens once all six modules are done. 10 questions picked at random, 80% to pass, 2 attempts.</span></li>
      <li><b>They give you their certificate code</b><span>Each person who passes gets a code starting with CT-.</span></li>
      <li><b>You check the code and record it</b><span>Enter it at checktwice.co.uk/verify, then note it in your <a href="../toolkit/tracker/">training tracker</a>.</span></li>
    </ol>

    <h2>What you can say on a form</h2>
    <div class="calm-note">
      <p>"Our staff complete scam and phishing awareness training (Check Twice) every year, including a final check. We keep a training record with each person's completion date and certificate code."</p>
    </div>
    <p>Only say this if it's true for your team. Check Twice is free awareness training, not an accredited qualification, and it is not part of Cyber Essentials. Each insurer or customer decides what it accepts, so if a form asks for something specific, check with them.</p>

    <h2>Your team's details stay with you</h2>
    <ul>
      <li>We never ask for names or email addresses, and we keep no list of who has passed.</li>
      <li>A certificate code shows only that the check was passed, when, and the training version. Not the name, not the score.</li>
      <li>You match codes to people in your own record. <a href="../privacy/">How we handle information</a>.</li>
    </ul>

    <h2>Do it again every year</h2>
    <p>Certificates are valid for 12 months, and scams change. When we update the training, the content version on new certificates goes up, so your record shows who has the latest version.</p>
    <div class="actions">
      <a class="btn" href="../learn/">Start the training</a>
      <a class="btn ghost" href="../toolkit/tracker/">Get the training tracker</a>
    </div>
  </div>
</main>'''

page('learn/final-check', 'Scam awareness final check', 'Take the free Check Twice final check: 10 questions, 80% to pass, and a certificate you can add to LinkedIn. No name or email needed.', CHECK, ['check.js', 'learn.js'])
page('verify', 'Check a certificate', 'Confirm a Check Twice scam awareness certificate is genuine. Enter the code to see when it was passed and if it is still valid.', VERIFY, ['verify.js'])
page('for-business', 'Scam awareness training for your team, with proof', 'Free scam awareness training for UK small businesses, with a final check and a certificate code you can record. No accounts and no staff data shared.', BUSINESS, [])


GAME = f'''<main id="content">
{GAME_BAND.replace('<h2 class="sec" id="h-game">Are you unhookable?</h2>', '<h1 id="h-game">Are you unhookable?</h1>').replace('<p class="eyebrow">Spot the Fake</p>', '<p class="eyebrow">Spot the Fake · free game</p>')}
  <section class="band calm" aria-labelledby="h-team-game">
    <div class="wrap prose">
      <h2 id="h-team-game">Play it as a team</h2>
      <p>Put it on a big screen in a team meeting and vote on each answer before you reveal it. It takes about 10 minutes and starts the right conversations: who would you call, and what would you check?</p>
      <p>Then work through the <a href="../learn/">six training modules</a> and take the <a href="../learn/final-check/">final check</a>.</p>
    </div>
  </section>
</main>
{DIALOG.replace('<dialog id="unhookable"', '<dialog id="unhookable" data-base="../"')}'''

ABOUT = '''<main class="band" id="content">
  <div class="wrap prose">
    <p class="eyebrow">About</p>
    <h1>About Check Twice</h1>
    <p class="lead">Check Twice is a free, independent website that helps UK small businesses spot, stop and report scams at work.</p>

    <h2>Who is behind it</h2>
    <p>I'm Robert Anuta. I work in workplace learning and development in the UK, and I hold the CompTIA Security+ certification. I built Check Twice in my own time because the small firms I know have no IT team, no training budget and no time for a paid platform, yet they are exactly who scammers target.</p>
    <p>It is a personal project. It is not run by, or on behalf of, any employer, and it is not affiliated with the UK Government, the NCSC (National Cyber Security Centre) or the police.</p>

    <h2>How the content is checked</h2>
    <ul>
      <li>Every guide is based on real cases and official UK sources, such as the NCSC, Report Fraud, the FCA (Financial Conduct Authority) and UK Finance. Each page lists its sources and when they were checked.</li>
      <li>Phone numbers and reporting routes are checked against the official website before they go on the site, and a link checker tests every external link each month.</li>
      <li>Each guide and module shows when it was last reviewed. Content is reviewed at least once a year, and sooner when a scam or an official route changes.</li>
      <li>When the training changes in a way that matters, the content version on new certificates goes up.</li>
    </ul>

    <h2>Corrections</h2>
    <p>If something is wrong or out of date, please tell me through the anonymous <a href="../contact/">Spotted a mistake?</a> box. I check every report against official sources and fix mistakes as quickly as I can.</p>

    <h2>What Check Twice will never do</h2>
    <ul>
      <li>Sell anything, show adverts or take sponsorship that affects the content.</li>
      <li>Track visitors, or ask for names or email addresses to use the training.</li>
      <li>Copy the look of government, police or bank websites.</li>
    </ul>
    <p>The code and the decisions behind the site are public on <a href="https://github.com/RobertAnuta/cybersecurity-labs/tree/main/06_check-twice-scam-awareness-site">GitHub</a>.</p>
  </div>
</main>'''

page('game', 'Are you unhookable? A free scam-spotting game', 'Eight quick challenges based on real UK scams, including one genuine message. Free, about 5 minutes, nothing saved or sent.', GAME, ['games.js'])
page('about', 'About Check Twice', 'Who runs Check Twice, how the content is checked, and how mistakes are corrected. A free, independent scam awareness project for UK small businesses.', ABOUT, [])
