#!/usr/bin/env python3
"""Generates the Toolkit pages (public/toolkit/): S.A.F.E. card, employer checklist, training tracker."""
import sys, re, pathlib, io
sys.path.insert(0, '/home/claude')
import segno
from gen_library import page, ROOT, LOGO

SITE = 'https://checktwice.co.uk'          # change here if the domain changes, then rerun
QR_TARGET = SITE + '/report/'
QR_LABEL = 'checktwice.co.uk/report'

def qr_svg():
    buf = io.BytesIO()
    segno.make(QR_TARGET, error='m').save(buf, kind='svg', scale=4, border=2, xmldecl=False, svgns=True,
                                          dark='#0f1a14', light='#ffffff', svgclass='qr-code', lineclass=None, title=None)
    svg = buf.getvalue().decode()
    svg = re.sub(r'\swidth="\d+"\sheight="\d+"', '', svg, count=1)
    return svg.replace('<svg ', f'<svg role="img" aria-label="QR code linking to {QR_LABEL}" ', 1)

ICON = {
 'card': '<path d="M6 9V3h12v6M6 18H4v-7h16v7h-2"/><rect x="6" y="14" width="12" height="7"/>',
 'check': '<rect x="4" y="3" width="16" height="18" rx="2"/><path d="M8 9l2 2 4-4M8 16h8"/>',
 'table': '<rect x="3" y="4" width="18" height="16" rx="2"/><path d="M3 10h18M3 15h18M9 4v16"/>',
}
def icon(k):
    from spots import spot
    return spot(k)
def _old_icon(k):
    return f'<span class="ic"><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">{ICON[k]}</svg></span>'

PRINT_BTN = '<button class="btn" type="button" data-print><svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linejoin="round" aria-hidden="true"><path d="M6 9V3h12v6M6 18H4v-7h16v7h-2"/><rect x="6" y="14" width="12" height="7"/></svg>Print</button>'

def crumb(here):
    return f'<p class="crumb"><a href="../">Free toolkit</a> <span aria-hidden="true">/</span> {here}</p>'

# ---------- Toolkit home ----------
def index_body():
    return f'''<main id="content">
  <section class="band">
    <div class="wrap">
      <p class="eyebrow">Toolkit</p>
      <h1>Print it. Pin it. Use it.</h1>
      <p class="lead lib-lead">Free materials to turn good intentions into habits: a card for the office wall, a checklist for the person in charge, a record of who has covered what, and three short exercises for the team. No account, no sign-up, nothing sent to us.</p>
      <h2 class="sec tk-group" id="h-team-tk">For everyone in the team</h2>
      <div class="cards tk-cards">
        <a class="card tile" href="safe-card/">{icon('card')}<span class="tk-fmt">Printable</span><b>The S.A.F.E. card</b><span>One page for the wall or the staff room: the four steps, who to tell, and the UK numbers to call.</span><span class="go">Open and print</span></a>
        <a class="card tile" href="friday-drill/">{icon('work')}<span class="tk-fmt">Printable · team activity</span><b>Friday five-minute drill</b><span>Read one scenario aloud at handover. The team agrees what to do, then checks the answer on the back.</span><span class="go">Print the drill</span></a>
      </div>
      <h2 class="sec tk-group" id="h-owner-tk">For the owner or manager</h2>
      <div class="cards tk-cards">
        <a class="card tile" href="checklist/">{icon('check')}<span class="tk-fmt">Interactive · printable</span><b>Employer checklist</b><span>{sum(len(i) for _, _, i in CHECKS)} checks in six short sections, from payment rules to backups. Tick as you go and see what is left.</span><span class="go">Start the checklist</span></a>
        <a class="card tile" href="tracker/">{icon('table')}<span class="tk-fmt">Spreadsheet (CSV) · printable</span><b>Training tracker</b><span>A simple record of who has covered which topic and when the next refresher is due. You keep it, not us.</span><span class="go">Get the tracker</span></a>
        <a class="card tile" href="permission-to-pause/">{icon('pause')}<span class="tk-fmt">Printable · to sign</span><b>Permission to pause</b><span>A card the owner signs: staff may pause any unusual payment, even one that seems to come from the owner.</span><span class="go">Open and sign</span></a>
        <a class="card tile" href="trusted-contact-test/">{icon('personal')}<span class="tk-fmt">Printable · team activity</span><b>Trusted-contact test</b><span>Could your deputy check a supplier's new bank details while you are away? Find out before a scammer does.</span><span class="go">Run the test</span></a>
      </div>
      <div class="tk-ext">
        <p class="tk-fmt">Free outside service</p>
        <h3>Find out if work email addresses have leaked</h3>
        <p>Have I Been Pwned is a well-known free service that tracks data breaches. Its domain search lets the owner check which email addresses at the business's own web address (for example @yourbusiness.co.uk) have appeared in a known breach, and get an email when a new one appears. It is free for small businesses with up to 10 affected addresses. You prove you own the web address first.</p>
        <p><b>If an address shows up:</b> that person changes the password for that account and anywhere else they used it, and turns on 2-step verification. A clean result is good news, but it doesn't mean an account is safe.</p>
        <a class="btn ghost" href="https://haveibeenpwned.com/DomainSearch">Open Have I Been Pwned domain search</a>
      </div>
    </div>
  </section>
  <section class="band calm" aria-labelledby="h-use">
    <div class="wrap">
      <h2 id="h-use">How to use it in 15 minutes</h2>
      <p>No training budget needed. Just one short team conversation.</p>
      <ol class="how how-on-calm">
        <li><span><b>Print the S.A.F.E. card</b> and write your own contact on it. Put it where people handle email and payments.</span></li>
        <li><span><b>Spend 10 minutes with the team.</b> Play <a href="../game/">Are you unhookable?</a> together and talk about the answers.</span></li>
        <li><span><b>Run the checklist</b> once now and again every six months. Note what you covered in the tracker.</span></li>
      </ol>
    </div>
  </section>
</main>'''

# ---------- S.A.F.E. card ----------
def card_body():
    return f'''<main id="content">
  <section class="band no-print">
    <div class="wrap">
      {crumb('The S.A.F.E. card')}
      <h1>The S.A.F.E. card</h1>
      <p class="lead lib-lead">Print it on A4, fill in your contact, and put it where people deal with email, calls and payments. It prints in black and white too.</p>
      <div class="actions">{PRINT_BTN}<a class="btn ghost" href="../checklist/">Next: employer checklist</a></div>
    </div>
  </section>
  <section class="band tk-sheet-band">
    <article class="tk-sheet safe-sheet" aria-label="Printable S.A.F.E. card">
      <header class="ss-head">
        <p class="ss-eyebrow">Something feels off?</p>
        <h2 class="ss-title">Check twice. Stay S.A.F.E.</h2>
      </header>
      <div class="ss-steps">
        <div><strong><b>S</b>top</strong><p>Don't click, reply, pay or approve yet. Pausing is always allowed.</p></div>
        <div><strong><b>A</b>sk</strong><p>Did I expect this? Does it match our records? Is anything changing?</p></div>
        <div><strong><b>F</b>ind out</strong><p>Check with them on a number, app or website you already trust. Never use contact details from the message.</p></div>
        <div><strong><b>E</b>xpose it</strong><p>Tell the contact below and report it, even if you're not sure. You won't be in trouble for checking.</p></div>
      </div>
      <div class="ss-contact">
        <p><b>Our contact for anything suspicious</b></p>
        <p class="ss-line"><span>Name</span><i></i></p>
        <p class="ss-line"><span>Phone</span><i></i></p>
      </div>
      <div class="ss-bottom">
        <ul class="ss-numbers">
          <li><span>Suspicious email</span><b>Forward to report@phishing.gov.uk</b></li>
          <li><span>Suspicious text</span><b>Forward to 7726 (free)</b></li>
          <li><span>Sent money or card details</span><b>Call your bank, or 159</b></li>
          <li><span>Report fraud</span><b>0300 123 2040 · Scotland: 101</b></li>
          <li><span>Cyber attack happening now</span><b>0300 123 2040, open 24/7</b></li>
        </ul>
        <div class="ss-qr">
          {qr_svg()}
          <p>60-second guide:<br><b>{QR_LABEL}</b></p>
          <p class="ss-small">We print the address too. Typing it yourself is the safest habit.</p>
        </div>
      </div>
      <footer class="ss-foot"><b>Scammers can't wait. You can.</b><span>Check Twice: free, independent, not affiliated with the government or police.</span></footer>
    </article>
  </section>
</main>'''

# ---------- Checklist ----------
CHECKS = [
 ('People and payments', 'Most attacks on small businesses start with a person being rushed, not with a computer being hacked.', [
   ('Everyone knows who to tell about anything suspicious.', 'Write it on the S.A.F.E. card and say it out loud in a team meeting.'),
   ('Bank detail changes are always confirmed by calling a number you already hold.', 'Never the number in the email or the invoice.'),
   ('A second person approves new payees and changed bank details.', 'Two people make a rushed mistake much less likely.'),
   ('Urgent or unusual payment requests are confirmed on a separate, known channel, whoever asks.', 'Including the owner or a director. Say so openly, so nobody feels awkward checking.'),
   ('Password and sign-in resets only happen after calling the person back on a number you hold.', 'This stops "I\'m locked out" callers.'),
   ('You have a short list of approved AI tools and a rule on what never goes into them.', 'For example: no client names, phone numbers, prices or staff matters.'),
   ('Staff are thanked, not blamed, when they pause, check or report.', 'People only report early if it feels safe to do so.'),
 ]),
 ('Email', 'Email is the way in for most scams. The NCSC\'s guide for small organisations starts here.', [
   ('Every email account has 2-step verification (2SV) turned on.', 'A second check, such as a code or an app prompt, when signing in.'),
   ('Staff know how to report a suspicious email.', 'The Report button in your email, or forwarding it to report@phishing.gov.uk.'),
   ('Shared mailboxes (accounts@, info@) have an owner and 2SV.', 'These are prime targets for invoice fraud.'),
 ]),
 ('Important accounts', 'Email, banking, accounting, payroll, your website and domain.', [
   ('Each important account has its own strong password.', 'Change any password reused across important accounts.'),
   ('Important accounts use 2SV, or passkeys where offered.', 'Passkeys cannot be handed over to a criminal by mistake.'),
   ('Admin accounts are only used for admin tasks, by the people who need them.', 'Everyday work happens on a normal account.'),
   ('Leavers lose access on their last day.', 'Including shared passwords they knew.'),
 ]),
 ('Devices', 'Phones, tablets and computers used for work, including personal ones.', [
   ('Devices and apps update automatically.', 'Updates fix the weaknesses criminals look for.'),
   ('Devices lock with a PIN, password or fingerprint.', 'And lock automatically after a short time.'),
   ('Lost or stolen devices can be found and wiped remotely.', 'Check this is switched on before you need it.'),
   ('Apps and browser extensions come from official stores only.', 'Including AI apps and extensions.'),
 ]),
 ('Backups', 'Your way back after ransomware, theft or a simple mistake.', [
   ('Important data is backed up automatically.', 'Customer records, accounts, contracts and email.'),
   ('At least one backup is kept separate from your main systems.', 'So an attack on one does not reach the other.'),
   ('You have tested restoring a file in the last 6 months.', 'A backup you cannot restore is not a backup.'),
 ]),
 ('If something goes wrong', 'Decide now, so nobody has to think under pressure.', [
   ('Your bank\'s fraud number is written down, and staff know about 159.', '159 connects you to most UK banks if you think you\'re being scammed.'),
   ('You know to call Report Fraud on 0300 123 2040 during a live cyber attack.', 'Organisations can call 24 hours a day, 7 days a week.'),
   ('You know when to report a personal data breach to the ICO.', 'Within 72 hours of finding out, if it is likely to put people at risk.'),
   ('Someone outside the business can help in an emergency.', 'Your IT provider, insurer or a trusted adviser, with their number written down.'),
   ('You have a paper copy of key contacts.', 'In case email and computers are down.'),
 ]),
]

def checklist_body():
    total = sum(len(items) for _, _, items in CHECKS)
    secs, n = [], 0
    for i, (title, intro, items) in enumerate(CHECKS, 1):
        lis = []
        for text, why in items:
            n += 1
            lis.append(f'<li><label><input type="checkbox" name="c{n}"><span><b>{text}</b><small>{why}</small></span></label><label class="ck-na"><input type="checkbox" name="na{n}" data-na> Not applicable</label></li>')
        secs.append(f'<section class="ck-sec" aria-labelledby="ck-{i}"><h2 id="ck-{i}"><span class="ck-n">{i}</span>{title}</h2><p class="ck-intro">{intro}</p><ul class="ck-list">{"".join(lis)}</ul></section>')
    return f'''<main id="content">
  <section class="band">
    <div class="wrap ck-wrap">
      {crumb('Employer checklist')}
      <h1>Employer checklist</h1>
      <p class="lead lib-lead">{total} checks for the owner or manager. Most take minutes and cost nothing. Tick what is already true, mark anything that doesn't apply to you, then pick the next three to sort out. Your ticks stay in this browser tab only and are not saved or sent.</p>
      <div class="ck-bar" role="status" aria-live="polite"><div class="ck-meter"><i class="ck-fill"></i></div><p><b class="ck-count">0</b> of <b class="ck-total">{total}</b> done</p><div class="actions">{PRINT_BTN}<button class="btn ghost" type="button" data-ck-reset>Clear ticks</button></div></div>
      {"".join(secs)}
      <p class="ck-src">Based on the NCSC (National Cyber Security Centre) <a href="https://www.ncsc.gov.uk/collection/small-organisations-guide-to-cyber-security">Small organisations guide to cyber security</a>, the Stop! Think Fraud advice on payment diversion fraud, and the ICO's guidance on personal data breaches. Check Twice is independent and not affiliated with any of them.</p>
    </div>
  </section>
</main>'''

# ---------- Tracker ----------
COLS = ['Name', 'Role', 'Topic or activity', 'Content version', 'Date completed', 'Certificate code', 'Certificate PDF (optional)', 'Next refresher due', 'Notes']
CSV = ','.join(COLS) + '\r\n' + 'Example: Sam Patel,Accounts,Module 02 Follow the money,1.0,01/12/2026,,,01/06/2027,Knows to call back on bank detail changes\r\n' + 'Example: Sam Patel,Accounts,Final check (passed),1.0,05/01/2027,CT-EXAMP-LE000-00000-00000-00000-0000,Shared drive > Training > Sam-Patel-certificate.pdf,05/01/2028,Code checked at checktwice.co.uk/verify\r\n'

def tracker_body():
    head = ''.join(f'<th scope="col">{c}</th>' for c in COLS)
    rows = ''.join('<tr>' + '<td></td>' * len(COLS) + '</tr>' for _ in range(12))
    return f'''<main id="content">
  <section class="band no-print">
    <div class="wrap">
      {crumb('Training tracker')}
      <h1>Training tracker</h1>
      <p class="lead lib-lead">A simple record of who has covered which topic and when the next refresher is due. Download it as a spreadsheet or print it. You keep it on your own systems: Check Twice never sees it.</p>
      <p class="tk-pdf-note"><b>Keeping the certificate PDF?</b> A spreadsheet can't hold a file inside it, so save the PDF in your shared folder (for example OneDrive, Google Drive or SharePoint) and paste its link or location in the <b>Certificate PDF</b> column. In Excel or Google Sheets the link becomes clickable. The certificate code on its own is enough to check it at <a href="../../verify/">Check a certificate</a>.</p>
      <div class="actions"><a class="btn" href="check-twice-training-tracker.csv" download>Download spreadsheet (CSV)</a>{PRINT_BTN.replace('class="btn"', 'class="btn ghost"').replace('>Print<', '>Print blank tracker<')}</div>
    </div>
  </section>
  <section class="band calm no-print" aria-labelledby="h-ideas">
    <div class="wrap">
      <h2 id="h-ideas">What to record</h2>
      <p>Short and regular beats long and rare. Ideas that take 5 to 10 minutes each:</p>
      <ul class="tk-ideas">
        <li><b>S.A.F.E. card briefing</b><span>Walk through the card and who to tell.</span></li>
        <li><b>Are you unhookable?</b><span>Play the 8 challenges together and discuss.</span></li>
        <li><b>One Common scams guide</b><span>Pick the one that fits the role, such as changed bank details for accounts.</span></li>
        <li><b>A real near miss</b><span>Share a suspicious message someone spotted and thank them.</span></li>
      </ul>
    </div>
  </section>
  <section class="band tk-sheet-band">
    <article class="tk-sheet tr-sheet" aria-labelledby="h-tr">
      <h2 id="h-tr" class="tr-title">Check Twice training tracker</h2>
      <p class="tr-sub">Business: ______________________________  Refresher every: ______ months</p>
      <div class="tr-scroll"><table class="tr-table"><thead><tr>{head}</tr></thead><tbody>{rows}</tbody></table></div>
      <p class="tr-foot">Keep this record on your own systems. It may contain personal data, so store it as you would other staff records.</p>
    </article>
  </section>
</main>'''

# ---------- Short exercises ----------
def lines(labels):
    return ''.join(f'<p class="pp-line"><span>{l}</span></p>' for l in labels)

def sheet(title, lead, inner, back=''):
    return f'''<main id="content">
  <section class="band no-print">
    <div class="wrap">
      {crumb(title)}
      <h1>{title}</h1>
      <p class="lead lib-lead">{lead}</p>
      <div class="actions">{PRINT_BTN}</div>
    </div>
  </section>
  <section class="band tk-sheet-band">
    <article class="tk-sheet pp-sheet" aria-label="{title}, printable">{inner}</article>
    {back}
  </section>
</main>'''

def pause_body():
    inner = f'''<div class="cert-brand">{LOGO.replace('ct-cut', 'ct-cut-sheet')}<span>CHECK <span class="twice">TWICE</span></span></div>
      <h2 class="pp-title">You have my permission to pause</h2>
      <p class="pp-big">If a payment, a change of bank details or a request for information feels unusual, you may stop and check it first. <b>Even if it seems to come from me.</b> You will never be in trouble for checking.</p>
      <h3>Say this on the phone</h3>
      <p class="pp-quote">"I need to check this using the number we already have. I'll call you straight back."</p>
      <h3>Who to call to check</h3>
      {lines(['Name and number', 'If they are away'])}
      {lines(['Signed (owner or manager)', 'Date'])}
      <p class="tr-foot">Write the names and numbers after printing. Nothing you write here is sent to Check Twice.</p>'''
    return sheet('Permission to pause',
                 'Scammers pretend to be the boss because staff don\'t like to question the boss. This card, signed by the owner, takes that pressure away. Print it, sign it and put it where payments are made.', inner)

def drill_body():
    inner = '''<p class="eyebrow">Front: read this aloud</p>
      <h2 class="pp-title">Friday five-minute drill</h2>
      <p class="pp-big">It is 4.45pm. An email from a regular supplier says they have changed banks. The new account details are in the invoice, which is due today. There is a phone number for questions. The owner is away until Monday.</p>
      <h3>Ask the team</h3>
      <ol class="pp-steps"><li>What do we do first?</li><li>Which phone number do we use, and where do we find it?</li><li>Who can approve the payment today?</li><li>What do we say to the supplier?</li><li>What one thing will we change after this drill?</li></ol>'''
    back = '''<article class="tk-sheet pp-sheet pp-back" aria-label="Answer, back of the sheet">
      <p class="eyebrow">Back: the answer</p>
      <h2 class="pp-title">What good looks like</h2>
      <ol class="pp-steps"><li><b>Stop.</b> Don't pay and don't change the saved bank details yet.</li><li><b>Ask.</b> Call the supplier on the number you already had before this email, never the one in it.</li><li><b>Find out.</b> If nobody can confirm it today, the payment waits. A late payment can be fixed. Money sent to a scammer usually can't.</li><li><b>Expose it.</b> If it was fake, tell the real supplier and report the email to report@phishing.gov.uk.</li></ol>
      <p class="tr-foot">Print double-sided, flipping on the long edge. Use a different scenario from Common scams each week.</p>
    </article>'''
    return sheet('Friday five-minute drill',
                 'One scenario, read aloud at shift handover or the end of the week. No phones, no scores, no names written down. Just five minutes of practice before a real one arrives.', inner, back)

def contact_body():
    inner = f'''<h2 class="pp-title">Trusted-contact test</h2>
      <p class="pp-big">Imagine you are away for a week. A supplier's new bank details arrive by email. Could your deputy check them without you, and without using anything in the email?</p>
      <p>Use a made-up request. Don't write passwords or customer details on this sheet.</p>
      {lines(['Where would your deputy find the supplier\'s phone number from before the email?', 'Is that number up to date? Who keeps it up to date?', 'Who can approve a bank change when the owner is away?', 'What happens if nobody can confirm it?', 'One fix, who will do it, and by when'])}
      <p class="tr-foot">Keep this sheet with your own records. Check Twice never sees it.</p>'''
    return sheet('Trusted-contact test',
                 'Most payment scams succeed when the one person who would know is away. This ten-minute test finds the gap first.', inner)

def main():
    tk = ROOT / 'toolkit'
    for d in ['', 'safe-card', 'checklist', 'tracker', 'permission-to-pause', 'friday-drill', 'trusted-contact-test']:
        (tk / d).mkdir(parents=True, exist_ok=True)
    src_ncsc = [('NCSC: Small organisations guide to cyber security', 'https://www.ncsc.gov.uk/collection/small-organisations-guide-to-cyber-security')]
    (tk / 'index.html').write_text(page(1, 'Toolkit: free printable cyber security materials', 'Free printable materials for UK small businesses: the S.A.F.E. card, an employer checklist and a training tracker.', index_body(), current='toolkit', extra_sources=src_ncsc))
    (tk / 'safe-card/index.html').write_text(page(2, 'The S.A.F.E. card: a printable scam checklist', 'A free one-page card for the office wall: Stop, Ask, Find out, Expose it, plus the UK numbers to report scams.', card_body(), current='toolkit'))
    (tk / 'checklist/index.html').write_text(page(2, 'Employer checklist: cyber security for small businesses', 'A free checklist for UK small business owners: payment rules, email, accounts, devices, backups and what to do if something goes wrong.', checklist_body(), current='toolkit',
        extra_sources=src_ncsc + [('Stop! Think Fraud: Protecting your business', 'https://stopthinkfraud.campaign.gov.uk/protecting-your-business'), ('ICO: Personal data breaches, a guide', 'https://ico.org.uk/for-organisations/guide-to-dp/guide-to-the-uk-gdpr/personal-data-breaches')], scripts=['toolkit.js']))
    (tk / 'tracker/index.html').write_text(page(2, 'Training tracker: record staff security awareness', 'A free training tracker for small businesses. Download as a spreadsheet or print it. You keep it; Check Twice never sees it.', tracker_body(), current='toolkit'))
    (tk / 'tracker/check-twice-training-tracker.csv').write_text(CSV)
    (tk / 'permission-to-pause/index.html').write_text(page(2, 'Permission to pause: a card your staff can rely on', 'A free printable card the owner signs, giving staff permission to pause any unusual payment or request, even one that seems to come from the owner.', pause_body(), current='toolkit'))
    (tk / 'friday-drill/index.html').write_text(page(2, 'Friday five-minute drill: scam practice for your team', 'A free five-minute scam drill for UK small businesses: one scenario read aloud, with the answer on the back.', drill_body(), current='toolkit'))
    (tk / 'trusted-contact-test/index.html').write_text(page(2, 'Trusted-contact test: verify a bank change', 'A free ten-minute test for small business owners: could someone check a supplier\'s new bank details while you are away?', contact_body(), current='toolkit'))
    print('toolkit pages: 4 + csv')

if __name__ == '__main__':
    main()
