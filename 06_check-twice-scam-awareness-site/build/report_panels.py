"""Rewrites the action panels on the Report page in beginner-friendly language, with icon steps and two how-to graphics. Safe to rerun."""
import pathlib, re

P = pathlib.Path('/home/claude/human-circuit-site/public/report/index.html')

def ico(body):
    return f'<svg class="ico" viewBox="0 0 48 48" aria-hidden="true">{body}</svg>'

I = {
 'stop': ico('<path class="i" d="M17 24V11a3 3 0 0 1 6 0v11M23 21V8a3 3 0 0 1 6 0v13M29 22V11a3 3 0 0 1 6 0v17c0 9-6 15-13 15-6 0-9-3-12-9l-4-8a3 3 0 0 1 5-3l4 5V15a3 3 0 0 1 6 0"/>'),
 'flag': ico('<path class="i" d="M12 44V6M12 8h22l-4 8 4 8H12"/>'),
 'tell': ico('<circle class="i" cx="17" cy="15" r="6"/><path class="i" d="M6 40c0-7 5-12 11-12s11 5 11 12"/><path class="ia" d="M30 10h12v9h-6l-4 4v-4h-2z"/>'),
 'fwd': ico('<path class="i" d="M8 38c2-12 10-18 22-18h4"/><path class="ia" d="M28 12l10 8-10 8"/>'),
 'bin': ico('<path class="i" d="M10 13h28M19 13V8h10v5M14 13l2 28h16l2-28M21 20v14M27 20v14"/>'),
 'close': ico('<rect class="i" x="7" y="9" width="34" height="30" rx="4"/><path class="i" d="M7 17h34"/><path class="ia" d="M18 24l12 10M30 24L18 34"/>'),
 'key': ico('<circle class="i" cx="15" cy="30" r="8"/><path class="i" d="M21 25l17-17M32 14l5 5M27 19l4 4"/>'),
 'phone': ico('<path class="i" d="M14 6h7l3 9-5 3a22 22 0 0 0 11 11l3-5 9 3v7a4 4 0 0 1-4 4C21 38 10 27 10 10a4 4 0 0 1 4-4z"/>'),
 'keep': ico('<path class="i" d="M6 14h14l4 5h18v21H6z"/><path class="ia" d="M18 30l5 5 9-10"/>'),
}

def strip(items):
    out = ''.join(f'<li>{I[k]}<b>{t}</b><span>{d}</span></li>' for k, t, d in items)
    return f'<ol class="do3" aria-label="Do this now">{out}</ol>'

PHONE = '''<figure class="howto">
  <svg viewBox="0 0 360 170" role="img" aria-labelledby="fwd-t">
    <title id="fwd-t">How to forward a text to 7726, in three steps</title>
    <g class="ph"><rect x="8" y="8" width="96" height="150" rx="14"/><rect class="msg" x="20" y="40" width="64" height="26" rx="8"/><circle class="tap" cx="52" cy="53" r="13"/></g>
    <g class="ph"><rect x="132" y="8" width="96" height="150" rx="14"/><rect class="msg" x="144" y="40" width="64" height="26" rx="8"/><rect class="menu" x="150" y="74" width="68" height="46" rx="6"/><path class="mline" d="M158 86h40M158 108h30"/><rect class="hl" x="152" y="92" width="64" height="12" rx="4"/></g>
    <g class="ph"><rect x="256" y="8" width="96" height="150" rx="14"/><rect class="to" x="266" y="26" width="76" height="20" rx="6"/><text x="304" y="41" text-anchor="middle">7726</text><rect class="msg" x="280" y="60" width="54" height="22" rx="7"/><circle class="send" cx="330" cy="140" r="9"/><path class="arrowi" d="M326 140h8M331 136l4 4-4 4"/></g>
  </svg>
  <figcaption><span><b>1</b> Press and hold the message</span><span><b>2</b> Tap Forward (on some phones: More, then the arrow)</span><span><b>3</b> Send it to 7726</span></figcaption>
</figure>'''

CARD = '''<figure class="howto howto-card">
  <svg viewBox="0 0 300 180" role="img" aria-labelledby="card-t">
    <title id="card-t">The back of a bank card. The bank's phone number is printed on the back.</title>
    <rect class="cd" x="10" y="10" width="280" height="160" rx="14"/>
    <rect class="strip" x="10" y="32" width="280" height="30"/>
    <rect class="sig" x="26" y="76" width="150" height="22" rx="3"/>
    <rect class="numhl" x="22" y="118" width="190" height="30" rx="8"/>
    <text x="34" y="138">Lost card: 0800 ••• ••••</text>
  </svg>
  <figcaption>Call the number on the back of your card, or use the bank's own app. Never use a number from the message.</figcaption>
</figure>'''

PANELS = f'''<div id="panels">
      <section class="notice" id="p-work" aria-labelledby="h-work">
        <div class="nhead"><small>What to do now</small><h2 id="h-work">It came to my work email</h2></div>
        {strip([('stop', 'Stop', "Don't click, open anything or reply."),
                ('flag', 'Report it', 'Use the Report button in your email, if you have one.'),
                ('tell', 'Tell someone', 'Your manager, or whoever looks after your computers.')])}
        <ol class="steps">
          <li><span><b>Nobody looks after IT where you work?</b> Forward the email to report@phishing.gov.uk. Open the email, choose Forward, type that address and press Send. It's free.</span></li>
          <li><span><b>Then wait.</b> Your manager or IT person will tell you whether to delete it.</span></li>
        </ol>
        <div class="chips"><span class="chip">report@phishing.gov.uk <button type="button" data-copy="report@phishing.gov.uk">Copy</button></span></div>
      </section>

      <section class="notice" id="p-personal" aria-labelledby="h-personal">
        <div class="nhead"><small>What to do now</small><h2 id="h-personal">It came to my personal email or phone</h2></div>
        {strip([('stop', 'Stop', "Don't tap links, reply or call a number in it."),
                ('fwd', 'Forward it', 'Emails to report@phishing.gov.uk. Texts to 7726.'),
                ('bin', 'Delete it', 'Once you have forwarded it.')])}
        {PHONE}
        <p class="note">7726 spells SPAM on a phone keypad. It's free and goes to your mobile network. If it doesn't work, contact your phone provider.</p>
        <div class="chips">
          <span class="chip">report@phishing.gov.uk <button type="button" data-copy="report@phishing.gov.uk">Copy</button></span>
          <span class="chip">Texts: <span class="num">7726</span> <button type="button" data-copy="7726">Copy</button></span>
        </div>
      </section>

      <section class="notice" id="p-clicked" aria-labelledby="h-clicked">
        <div class="nhead"><small>What to do now</small><h2 id="h-clicked">I've already clicked, replied or typed a password</h2></div>
        <p class="calm-note">Don't panic and don't feel silly. Scams are made to fool people. Acting now makes a real difference.</p>
        {strip([('close', 'Close it', "Close the page. Don't type anything else."),
                ('tell', 'Tell your manager or IT now', 'So they can check what else might be affected.'),
                ('key', 'Change the password', 'If you typed one. Open the real app or website yourself, not the link.')])}
        <ol class="steps">
          <li><span><b>Use the same password somewhere else?</b> Change it there too.</span></li>
          <li><span><b>Typed bank or card details?</b> <a href="#p-money">Call your bank now</a>.</span></li>
          <li><span><b>Someone asked you to install an app or let them control your computer?</b> Turn off the Wi-Fi or unplug the internet cable. Then ask someone you trust for help, using a different phone.</span></li>
          <li><span><b>Someone has got into your account?</b> Report it to Report Fraud on <span class="num">0300 123 2040</span>. In Scotland, call Police Scotland on 101.</span></li>
        </ol>
        <details class="techy">
          <summary>For whoever looks after your IT</summary>
          <ul>
            <li>Turn on two-step verification (a second check at sign-in, such as a code on the phone).</li>
            <li>Sign the account out everywhere and check the recovery email and phone number.</li>
            <li>For email accounts, look for new forwarding rules that nobody set up. Scammers add them to read replies.</li>
          </ul>
        </details>
      </section>

      <section class="notice" id="p-money" aria-labelledby="h-money">
        <div class="nhead"><small>What to do now</small><h2 id="h-money">I've sent money or payment details</h2></div>
        {strip([('phone', 'Call your bank now', 'The sooner the bank knows, the more it can do.'),
                ('tell', 'Tell your boss', 'Or whoever handles payments at work.'),
                ('keep', 'Keep everything', "Don't delete the messages, invoices or receipts.")])}
        {CARD}
        <ol class="steps">
          <li><span><b>Write down the reference number</b> the bank gives you.</span></li>
          <li><span><b>Then report it.</b> England, Wales and Northern Ireland: Report Fraud on <span class="num">0300 123 2040</span> or reportfraud.police.uk. Scotland: Police Scotland on 101.</span></li>
        </ol>
        <div class="chips">
          <a class="call" href="tel:03001232040">Call Report Fraud: <span class="num">0300 123 2040</span></a>
          <a class="call" href="tel:101">Scotland: call <span class="num">101</span></a>
        </div>
      </section>

      <section class="notice" id="p-after" aria-labelledby="h-after">
        <div class="nhead"><small>Afterwards</small><h2 id="h-after">What happens after you report</h2></div>
        <ol class="steps">
          <li><span><b>Keep the reference number</b> and do what the bank or Report Fraud tells you. Getting money back isn't guaranteed.</span></li>
          <li><span><b>Thank the person who spoke up.</b> Speaking up fast is what limits the damage.</span></li>
          <li><span><b>Change one thing,</b> for example "we always ring suppliers back on the number we already have".</span></li>
          <li><span><b>Tell the team what changed.</b> Don't name anyone and don't forward the scam message.</span></li>
        </ol>
      </section>
    </div>'''

s = P.read_text()
s = re.sub(r'<div id="panels">.*?</section>\s*</div>(?=\s*</div>\s*</main>)', PANELS, s, count=1, flags=re.S)
s = s.replace('<h1>Report a suspicious email in 60 seconds</h1>', '<h1>Something doesn\'t feel right?</h1>')
s = s.replace('<p class="lead">Something doesn\'t look right? Choose what happened.</p>',
              '<p class="lead">Pick what happened. We\'ll show you what to do, one step at a time. You don\'t need to know anything about IT.</p>')
s = s.replace("<b>I've already clicked, replied or entered a password</b>", "<b>I've already clicked, replied or typed a password</b>")
P.write_text(s)
print('panels', s.count('class="do3"'), 'howto', s.count('class="howto'))
