#!/usr/bin/env python3
"""Generates the Scam Library pages for the Check Twice site (public/library/)."""
import pathlib, re, html
try:
    from articles_content import ARTICLES as _A
    ARTICLES_LIVE = any(not a.get('draft') for a in _A)
except Exception:
    ARTICLES_LIVE = False

ROOT = pathlib.Path('/home/claude/human-circuit-site/public')
LOGO = re.search(r'<svg class="logo".*?</svg>', (ROOT / 'report/index.html').read_text(), re.S).group(0)
CHECKED = '1 December 2026'

# ---------- illustrations (colours come from CSS classes, so they follow light and dark mode) ----------
ILL = {
'qr-codes': ('A pay-and-display machine with a crooked QR sticker stuck over its instructions, and a phone showing a warning.', '''
<rect class="bg" width="360" height="240" rx="24"/>
<rect class="card" x="40" y="26" width="150" height="196" rx="14"/>
<rect class="ink" x="58" y="44" width="114" height="42" rx="6"/><rect class="gr" x="70" y="56" width="62" height="7" rx="3.5"/><rect class="mu" x="70" y="69" width="40" height="7" rx="3.5"/>
<rect class="mu" x="58" y="100" width="114" height="7" rx="3.5"/><rect class="mu" x="58" y="114" width="90" height="7" rx="3.5"/><rect class="mu" x="58" y="128" width="104" height="7" rx="3.5"/>
<g transform="rotate(-9 112 160)"><rect class="am" x="70" y="118" width="86" height="86" rx="6"/>
<path class="ink" d="M80 128h22v22H80zM124 128h22v22h-22zM80 172h22v22H80zM110 136h8v8h-8zM108 158h10v10h-10zM126 158h8v8h-8zM136 168h10v10h-10zM124 182h8v8h-8zM110 176h6v14h-6z"/>
<path class="am" d="M85 133h12v12H85zM129 133h12v12h-12zM85 177h12v12H85z"/><path class="ink" d="M88 136h6v6h-6zM132 136h6v6h-6zM88 180h6v6h-6z"/></g>
<rect class="rdS" x="60" y="108" width="108" height="108" rx="12" fill="none" stroke-width="3" stroke-dasharray="7 6" transform="rotate(-9 112 160)"/>
<path class="gr" opacity=".16" d="M232 92 L166 124 L166 196 L232 150z"/>
<rect class="ink" x="230" y="54" width="94" height="168" rx="18"/><rect class="wh" x="239" y="72" width="76" height="128" rx="7"/>
<rect class="mu" x="246" y="80" width="62" height="9" rx="4.5"/>
<path class="rd" d="M277 104 l26 45 h-52z"/><rect class="wh" x="275" y="119" width="4.5" height="17" rx="2"/><circle class="wh" cx="277.2" cy="142" r="3"/>
<rect class="mu" x="248" y="162" width="58" height="8" rx="4"/><rect class="mu" x="256" y="176" width="42" height="8" rx="4"/>
'''),
'bank-details': ('An invoice whose bank details have been changed, with the payment diverted away from the real supplier to a criminal account.', '''
<rect class="bg" width="360" height="240" rx="24"/>
<rect class="card" x="28" y="26" width="132" height="190" rx="12"/>
<rect class="ink" x="44" y="44" width="70" height="9" rx="4.5"/><rect class="mu" x="44" y="62" width="100" height="7" rx="3.5"/><rect class="mu" x="44" y="76" width="84" height="7" rx="3.5"/>
<rect class="mu" x="44" y="98" width="100" height="22" rx="5"/><path class="rdS" d="M40 109h108" stroke-width="3"/>
<rect class="rdS" x="44" y="130" width="100" height="30" rx="6" fill="none" stroke-width="3"/><rect class="rd" x="52" y="140" width="44" height="10" rx="5"/><text class="t-sm rdT" x="102" y="149">NEW</text>
<rect class="ink" x="44" y="178" width="56" height="20" rx="6"/><text class="t-sm whT" x="72" y="192" text-anchor="middle">PAY</text>
<path class="muS" d="M162 104 C200 80 214 74 236 72" fill="none" stroke-width="3" stroke-dasharray="6 6"/>
<path class="rdS" d="M162 150 C196 160 212 168 232 172" fill="none" stroke-width="4"/><path class="rd" d="M240 174 l-14 -10 l-2 14z"/>
<circle class="am" cx="196" cy="160" r="15"/><text class="t-md inkT" x="196" y="166" text-anchor="middle">£</text>
<g class="gr"><path d="M246 62 l44 -26 l44 26z"/><rect x="248" y="64" width="84" height="6"/><rect x="254" y="74" width="9" height="30"/><rect x="272" y="74" width="9" height="30"/><rect x="290" y="74" width="9" height="30"/><rect x="308" y="74" width="9" height="30"/><rect x="246" y="106" width="88" height="8"/></g>
<text class="t-sm inkT" x="290" y="132" text-anchor="middle">REAL SUPPLIER</text>
<g class="rd"><path d="M246 168 l44 -26 l44 26z"/><rect x="248" y="170" width="84" height="6"/><rect x="254" y="180" width="9" height="24"/><rect x="272" y="180" width="9" height="24"/><rect x="290" y="180" width="9" height="24"/><rect x="308" y="180" width="9" height="24"/><rect x="246" y="206" width="88" height="8"/></g>
<text class="t-sm rdT" x="290" y="232" text-anchor="middle">CRIMINAL ACCOUNT</text>
'''),
'sign-in-prompts': ('A phone at night flooded with sign-in approval requests, with a large Deny button.', '''
<rect class="bg" width="360" height="240" rx="24"/>
<path class="am" d="M62 46 a26 26 0 1 0 30 34 a20 20 0 1 1 -30 -34z"/>
<text class="t-md inkT" x="44" y="132">z</text><text class="t-lg inkT" x="56" y="160">z</text>
<rect class="ink" x="120" y="14" width="124" height="216" rx="22"/><rect class="wh" x="130" y="36" width="104" height="180" rx="9"/>
<text class="t-sm inkT" x="182" y="54" text-anchor="middle">23:47</text>
<rect class="mu" x="140" y="62" width="84" height="24" rx="7" opacity=".6"/><rect class="mu" x="140" y="70" width="84" height="24" rx="7" opacity=".8"/>
<rect class="card" x="138" y="80" width="88" height="86" rx="9"/>
<rect class="ink" x="148" y="92" width="58" height="8" rx="4"/><rect class="mu" x="148" y="106" width="68" height="7" rx="3.5"/><rect class="mu" x="148" y="118" width="48" height="7" rx="3.5"/>
<rect class="gr" x="146" y="134" width="38" height="22" rx="7"/><text class="t-sm whT" x="165" y="149" text-anchor="middle">DENY</text>
<rect class="muS" x="188" y="134" width="32" height="22" rx="7" fill="none" stroke-width="2"/><text class="t-xs mutT" x="204" y="148" text-anchor="middle">OK</text>
<rect class="mu" x="140" y="176" width="84" height="24" rx="7" opacity=".7"/>
<circle class="rd" cx="242" cy="22" r="18"/><text class="t-md whT" x="242" y="29" text-anchor="middle">14</text>
<rect class="card" x="262" y="150" width="84" height="56" rx="10"/><text class="t-xs gnT" x="272" y="168">WHATSAPP</text><rect class="mu" x="272" y="176" width="64" height="6" rx="3"/><rect class="mu" x="272" y="188" width="46" height="6" rx="3"/>
<path class="rdS" d="M300 140 l12 -12 M312 140 l-12 -12" stroke-width="4" stroke-linecap="round"/>
'''),
'help-desk': ('A help desk screen asking whether to reset a password, with a Call back first button highlighted, next to an incoming call from an unknown number.', '''
<rect class="bg" width="360" height="240" rx="24"/>
<rect class="card" x="20" y="44" width="118" height="150" rx="16"/>
<circle class="gr" cx="79" cy="86" r="22"/><path class="whS" d="M70 78 c0 12 6 18 18 18 l4 -5 l-6 -4 l-3 3 c-4 -2 -6 -4 -8 -8 l3 -3 l-4 -6z" fill="none" stroke-width="3" stroke-linejoin="round"/>
<text class="t-sm inkT" x="79" y="128" text-anchor="middle">UNKNOWN</text><text class="t-sm inkT" x="79" y="144" text-anchor="middle">NUMBER</text>
<path class="grS" d="M110 74 a18 18 0 0 1 0 24 M118 66 a30 30 0 0 1 0 40" fill="none" stroke-width="3" stroke-linecap="round"/>
<rect class="card" x="30" y="160" width="98" height="24" rx="8"/><text class="t-xs mutT" x="79" y="176" text-anchor="middle">"I'M LOCKED OUT"</text>
<rect class="ink" x="156" y="30" width="186" height="140" rx="12"/><rect class="wh" x="166" y="40" width="166" height="112" rx="6"/>
<rect class="ink" x="232" y="170" width="20" height="24"/><rect class="ink" x="208" y="194" width="68" height="10" rx="5"/>
<circle class="ink" cx="186" cy="64" r="11"/><rect class="wh" x="182" y="62" width="8" height="8" rx="1.5"/><path class="whS" d="M183 62 v-3 a3 3 0 0 1 6 0 v3" fill="none" stroke-width="2"/>
<text class="t-sm inkT" x="204" y="69">RESET PASSWORD?</text>
<rect class="mu" x="178" y="84" width="140" height="6" rx="3"/>
<rect class="gr" x="178" y="100" width="140" height="20" rx="6"/><text class="t-sm whT" x="248" y="114" text-anchor="middle">CALL BACK FIRST</text>
<rect class="rdS" x="178" y="126" width="140" height="18" rx="6" fill="none" stroke-width="2"/><text class="t-xs rdT" x="248" y="139" text-anchor="middle">RESET NOW</text>
'''),
'boss-deepfakes': ('A video call with a senior manager whose face shows a faint glitch, a voice waveform and an AI question mark badge.', '''
<rect class="bg" width="360" height="240" rx="24"/>
<rect class="card" x="22" y="22" width="316" height="196" rx="14"/>
<rect class="ink" x="22" y="22" width="316" height="26" rx="14"/><rect class="ink" x="22" y="36" width="316" height="12"/>
<circle class="rd" cx="40" cy="35" r="5"/><circle class="am" cx="56" cy="35" r="5"/><circle class="gr" cx="72" cy="35" r="5"/>
<rect class="ink" x="36" y="60" width="200" height="146" rx="10"/>
<circle class="mu" cx="136" cy="112" r="28"/><path class="mu" d="M88 196 c4 -36 26 -50 48 -50 s44 14 48 50z"/>
<circle class="rdS" cx="141" cy="109" r="28" fill="none" stroke-width="2" opacity=".8"/><path class="grS" d="M100 100 h20 M150 120 h26 M108 130 h14" stroke-width="2" opacity=".9"/>
<g class="gr"><rect x="52" y="176" width="4" height="12" rx="2"/><rect x="60" y="170" width="4" height="24" rx="2"/><rect x="68" y="174" width="4" height="16" rx="2"/><rect x="76" y="166" width="4" height="32" rx="2"/><rect x="84" y="174" width="4" height="16" rx="2"/></g>
<text class="t-xs whT" x="48" y="78">DIRECTOR</text>
<rect class="mu" x="248" y="60" width="78" height="66" rx="10"/><circle class="card" cx="287" cy="86" r="12"/><rect class="mu" x="248" y="136" width="78" height="70" rx="10"/><circle class="card" cx="287" cy="164" r="12"/>
<circle class="am" cx="226" cy="70" r="22"/><text class="t-md inkT" x="226" y="77" text-anchor="middle">AI?</text>
'''),
'ai-tools': ('An AI chat window where a pasted message contains highlighted client names, phone numbers and prices.', '''
<rect class="bg" width="360" height="240" rx="24"/>
<rect class="card" x="26" y="20" width="308" height="200" rx="14"/>
<path class="gr" d="M52 34 l4 9 l9 4 l-9 4 l-4 9 l-4 -9 l-9 -4 l9 -4z"/><rect class="ink" x="72" y="40" width="88" height="9" rx="4.5"/>
<rect class="mu" x="44" y="68" width="150" height="34" rx="10" opacity=".7"/>
<rect class="soft2" x="96" y="114" width="222" height="70" rx="12"/>
<rect class="mu" x="108" y="126" width="70" height="7" rx="3.5"/><rect class="rd" x="184" y="122" width="56" height="15" rx="4"/><text class="t-xs whT" x="212" y="133" text-anchor="middle">HARWOOD</text><rect class="mu" x="246" y="126" width="60" height="7" rx="3.5"/>
<rect class="rd" x="108" y="144" width="58" height="15" rx="4"/><text class="t-xs whT" x="137" y="155" text-anchor="middle">£84,000</text><rect class="mu" x="172" y="148" width="50" height="7" rx="3.5"/><rect class="rd" x="228" y="144" width="78" height="15" rx="4"/><text class="t-xs whT" x="267" y="155" text-anchor="middle">07700 900123</text>
<rect class="mu" x="108" y="168" width="120" height="7" rx="3.5"/>
<rect class="muS" x="44" y="192" width="214" height="18" rx="9" fill="none" stroke-width="2"/>
<rect class="gr" x="266" y="190" width="54" height="22" rx="8"/><text class="t-sm whT" x="293" y="205" text-anchor="middle">SEND</text>
<path class="rd" d="M314 96 l16 28 h-32z"/><rect class="wh" x="312.5" y="106" width="3.5" height="10" rx="1.5"/><circle class="wh" cx="314.2" cy="120" r="2"/>
'''),
}

def svg(slug, cls='il'):
    alt, body = ILL[slug]
    return f'<svg class="{cls}" viewBox="0 0 360 240" role="img" aria-label="{html.escape(alt)}">{body.strip()}</svg>'

# ---------- content ----------
S = lambda t: t  # authored text, already HTML-safe
GUIDES = [
 dict(slug='qr-codes', game='qr', short='Fake QR codes',
  card='Stickers on parking machines and codes in emails that lead to cloned payment and login pages.',
  title='Fake QR codes: check before you scan',
  lead='A QR code hides the web address behind a pattern, so you cannot see where it leads. Criminals stick their own codes over real ones on parking machines, posters and letters, or send them by email.',
  seen=['Car parks', 'Posters and letters', 'Emails'],
  how=['A criminal puts a fake code where you expect a real one, often a sticker on a pay machine.',
       'You scan it and land on a page that looks like the real payment or sign-in page.',
       'You enter card details or a password, and they go straight to the criminal.'],
  flags=['A sticker on top of, or next to, printed instructions',
         'Pressure to pay quickly or "avoid a fine"',
         'A QR code in an email asking you to sign in or confirm details',
         'A page asking for more than it needs, like full card details for a small fee',
         'A web address that does not match the organisation'],
  safe=['Pause before scanning a code you did not expect, especially a sticker.',
        'Is there another way? The machine, the official app, or typing the address yourself.',
        'Check the address your phone shows before you open it. If in doubt, do not.',
        'Tell the car park operator or council so they can remove it.'],
  now=['Close the page and do not enter anything else.',
       'Entered card details? Call your bank on the number on your card, or call <b>159</b> to be put through to your bank (most UK banks take part).',
       'Entered a password? Change it on the real website, and anywhere you use the same one.',
       'Report it to Report Fraud on <b>0300 123 2040</b>. In Scotland, call Police Scotland on <b>101</b>.'],
  real='Action Fraud received 784 reports of QR code scams between April 2024 and April 2025, with almost £3.5 million lost. Car parks were the most common place, with criminals sticking fake codes on parking machines.',
  real_src=[('Which?: Quishing scams warning', 'https://www.which.co.uk/news/article/quishing-scams-warning-how-to-spot-and-avoid-dodgy-qr-codes-asYsH0h6jjP1'),
            ('PSNI: QR code car park scams', 'https://www.psni.police.uk/latest-news/police-are-encouraging-drivers-be-aware-qr-code-car-park-scams')],
  ai='AI makes a cloned payment page quick and cheap to build, with perfect wording. Judge the route that got you to the page, not how professional it looks.',
  tech='Email filters can miss QR codes inside images or attachments. Include QR codes in your phishing reports and training, and check whether your email security scans them.',
 ),
 dict(slug='bank-details', game='bank', short='Changed bank details',
  card='A real-looking invoice, a "new" bank account. The money goes to criminals and the supplier is never paid.',
  title='Changed bank details: the payment that goes to the wrong account',
  lead='Criminals pretend to be a supplier, a customer or someone senior and ask you to pay into a new account. It is called payment diversion or invoice fraud, and once the money moves it is hard to get back.',
  seen=['Email', 'Invoices', 'Letters'],
  how=['They take over or copy a supplier\'s email, sometimes reading real conversations for weeks.',
       'An email says the bank details have changed, often with a genuine-looking invoice attached.',
       'You update the details and pay. The real supplier is never paid, and the money is gone.'],
  flags=['Any request to change bank details',
         'Urgency: "pay today", "avoid late fees", near holidays or month end',
         '"Don\'t call, just reply by email"',
         'An email address that is one letter off',
         'A request to skip your normal approval steps'],
  safe=['Never change bank details just because an email says so.',
        'Did we expect this change? Is it coming through our normal process?',
        'Call the supplier on a number you already have, never one in the message.',
        'Tell your manager or finance team, and report it, even if no money moved.'],
  now=['Call your bank straight away. Speed gives the best chance of stopping the payment.',
       'Tell your manager and the real supplier.',
       'Keep the emails, invoices and payment records. Do not delete anything.',
       'Report it to Report Fraud on <b>0300 123 2040</b> or at reportfraud.police.uk. In Scotland, call <b>101</b>.'],
  real='The UK Government\'s Stop! Think Fraud campaign calls payment diversion one of the most damaging scams facing UK businesses. UK Finance recorded £41.3 million lost to invoice and mandate fraud in 2025, across 2,305 cases.',
  real_src=[('Stop! Think Fraud: Protecting your business', 'https://stopthinkfraud.campaign.gov.uk/protecting-your-business'),
            ('UK Finance: Annual Fraud Report 2026', 'https://www.ukfinance.org.uk/policy-and-guidance/reports/annual-fraud-report-2026')],
  ai='AI writes in the supplier\'s exact tone with no spelling mistakes, and can sum up a stolen email thread in seconds. Grammar is no longer a clue. The call-back is.',
  tech='Make any change of bank details need a call-back to a number already on file and a second person to approve it. Official guidance also suggests a waiting period before paying a new account for the first time.',
 ),
 dict(slug='sign-in-prompts', game='mfa', short='Sign-in requests you didn\'t start',
  card='Your phone keeps asking you to approve a sign-in. Someone else probably has your password.',
  title='Sign-in requests you didn\'t start',
  lead='If your phone keeps asking you to approve a sign-in you did not start, someone else probably has your password. They are hoping you tap Approve just to make it stop.',
  seen=['Phone alerts', 'Authenticator apps', 'WhatsApp and calls'],
  how=['The criminal gets your password, from a fake login page or an old data leak.',
       'They try to sign in again and again, so your phone fills with requests, often late at night.',
       'They may message you as "IT": "Just approve it and the alerts will stop." One tap lets them in.'],
  flags=['An approval request when you are not signing in',
         'Lots of requests in a row',
         'A message or call from "IT" asking you to approve',
         'A sign-in code arriving that you did not ask for'],
  safe=['Never approve a request you did not start. Tap Deny.',
        'Am I signing in right now? If not, it is not me.',
        'Contact IT or your manager on a number or channel you already know.',
        'Report it, and change that password straight away: someone has it.'],
  now=['Already approved one? Tell IT or your manager now. Minutes matter.',
       'Change the password on the real website, and anywhere you use the same one.',
       'Ask IT to sign the account out everywhere and check what was accessed.',
       'No IT team? Report it to Report Fraud on <b>0300 123 2040</b>.'],
  real='In 2022, an attacker with a contractor\'s stolen Uber password sent repeated sign-in requests, then messaged him on WhatsApp pretending to be Uber IT. He accepted one, and the attacker got into Uber\'s network.',
  real_src=[('Dark Reading: Uber breach and MFA bombing', 'https://www.darkreading.com/cyberattacks-data-breaches/uber-breach-external-contractor-mfa-bombing-attack')],
  ai='The "IT" contact could now be a calm, natural-sounding cloned voice. The rule does not change: you only approve what you started.',
  tech='Turn on number matching for app approvals, or move to phishing-resistant sign-in such as passkeys or security keys. Alert on repeated push requests for the same account.',
 ),
 dict(slug='help-desk', game='helpdesk', short='The "I\'m locked out" call',
  card='A caller pretends to be a colleague and asks IT to reset a password and switch off the extra check.',
  title='The "I\'m locked out" call',
  lead='A caller pretends to be a colleague and asks IT, or whoever looks after the systems, to reset a password or remove the extra security check. If it works, they walk straight in with a real account.',
  seen=['Phone calls', 'IT help desks', 'Chat and email'],
  how=['The criminal collects names, job titles and managers from LinkedIn and the company website.',
       'They call sounding stressed and rushed: new phone, locked out, important meeting.',
       'The password or security check is reset, and the criminal now controls a real staff account.'],
  flags=['A reset of the password and the extra sign-in check at the same time',
         'A new phone or number',
         'A deadline in minutes',
         'A call from an unknown number',
         'Details that anyone could find online'],
  safe=['Do not reset anything on the first call.',
        'Does this match how we normally handle resets?',
        'Call the person back on the number already in your records, or check with their manager.',
        'If it was not them, tell your manager and report it: someone is targeting your business.'],
  now=['Reset an account for the wrong person? Lock it straight away, then reset it with the real person.',
       'Sign the account out everywhere and check what it accessed.',
       'Tell your manager or IT provider.',
       'Systems affected? Organisations under a live cyber attack can call Report Fraud on <b>0300 123 2040</b>, 24 hours a day.'],
  real='In 2025, attackers impersonated staff when contacting IT help desks used by Marks &amp; Spencer and the Co-op and got passwords reset. The NCSC (National Cyber Security Centre) then urged all organisations to review how their help desks check identity before a password reset.',
  real_src=[('BleepingComputer: M&amp;S confirms social engineering', 'https://www.bleepingcomputer.com/news/security/mands-confirms-social-engineering-led-to-massive-ransomware-attack/'),
            ('Which?: What to do about the M&amp;S and Co-op hacks', 'https://www.which.co.uk/news/article/what-to-do-if-youre-worried-about-the-ms-and-co-op-hacks-asrvB1U7al4n')],
  ai='AI can pull a person\'s job, colleagues and writing style from public profiles in seconds, and clone a voice from a short clip. A call-back to a known number beats all of it.',
  tech='Write down how resets are verified: a call-back to the number held by HR, a manager confirming, or an in-person check. Apply extra checks to admin accounts, and log every reset.',
 ),
 dict(slug='boss-deepfakes', game='video', short='The fake boss',
  card='A cloned voice or deepfake video of a director asks for an urgent, secret payment.',
  title='The fake boss: cloned voices and deepfake video',
  lead='Criminals pretend to be a director or business owner and ask for an urgent, secret payment. They now use AI to copy faces and voices, so "it sounded just like them" is no longer proof.',
  seen=['WhatsApp', 'Phone and voice notes', 'Video calls'],
  how=['They copy a senior person\'s photo, voice or video from public clips, calls or social media.',
       'They contact staff on WhatsApp, by phone or on a video call, often from a "new number".',
       'They ask for an urgent, confidential payment and push to skip the normal checks.'],
  flags=['"New number" or a personal app instead of the usual channels',
         'Secrecy: "don\'t tell anyone yet"',
         'Urgency and pressure from someone senior',
         'A request to bypass your payment process',
         'Audio or video that seems slightly off, though good fakes can look perfect'],
  safe=['Pause, however senior the person seems.',
        'Would they really skip our payment process?',
        'End the call and contact them on their known number or in person.',
        'Tell another manager and report it, even if you are not sure.'],
  now=['Call your bank straight away to try to stop the payment.',
       'Tell your manager or finance team, using known contact details.',
       'Keep the messages, call logs and payment records.',
       'Report it to Report Fraud on <b>0300 123 2040</b>. In Scotland, call <b>101</b>.'],
  real='In 2024, an Arup employee in Hong Kong joined a video call with deepfakes of senior colleagues and made 15 transfers totalling about £20 million. The same year, criminals used an AI voice clone of WPP\'s chief executive in a Teams meeting; that attempt failed.',
  real_src=[('ITV News: Arup victim of £20m deepfake scam', 'https://www.itv.com/news/2024-05-17/british-engineering-giant-arup-victim-of-20m-deepfake-scam'),
            ('Marketing Beat: WPP CEO impersonated', 'https://www.marketing-beat.co.uk/2024/05/13/mark-read-deepfake-wpp-ai/')],
  ai='This is AI at its most convincing, and it will keep improving. The defence is a rule everyone knows: any payment request, however senior, is confirmed through a channel the requester did not choose.',
  tech='Agree a call-back rule or code word for payment requests, require two people to approve urgent or new payments, and tell staff plainly that leaders will never ask them to skip the process.',
 ),
 dict(slug='ai-tools', game='chatbot', short='Sharing work data with AI',
  card='Client details, prices or staff plans pasted into an AI tool nobody approved.',
  title='AI tools: what you type can leave the business',
  lead='AI chatbots save real time, and the NCSC is not telling people to stop using them. The risk is what goes in: client details, prices, staff plans or code pasted into a tool nobody approved.',
  seen=['Free chatbots', 'Browser extensions', 'Personal accounts'],
  how=['Someone busy pastes work information into a free AI tool for a quick summary or draft.',
       'The tool\'s provider may store that text and, depending on the settings, use it to improve its service.',
       'The business loses track of where its information is, and may break promises it made to clients.'],
  flags=['A free or personal AI account used for work',
         'Names, phone numbers, prices or contracts in the prompt',
         'No list of approved AI tools at your business',
         'Uploading whole documents "just to summarise"',
         'AI apps or browser extensions from unknown developers'],
  safe=['Pause before you paste.',
        'Would I be happy to see this on a public notice board?',
        'Check which AI tools your business allows, and remove names, numbers and prices first.',
        'Shared something by mistake? Tell your manager so it can be dealt with.'],
  now=['Tell your manager, or whoever looks after data protection.',
       'Delete the conversation in the tool, if it lets you.',
       'If personal data was involved, your business may need to report it to the ICO (Information Commissioner\'s Office) within 72 hours of finding out.',
       'Agree a simple rule for next time: which tools, and what never goes in.'],
  real='In 2023, Samsung staff pasted confidential source code and a recorded meeting into ChatGPT to get help. Samsung then banned generative AI tools on company devices. The NCSC reports research suggesting 71% of employees have used AI tools their employer had not approved.',
  real_src=[('Fortune: Samsung bans ChatGPT after data leak', 'https://fortune.com/2023/05/02/samsung-bans-employee-use-chatgpt-data-leak/'),
            ('NCSC: The hidden risks of shadow AI', 'https://www.ncsc.gov.uk/blogs/the-hidden-risks-of-shadow-ai')],
  ai='This page is about AI itself. AI is a useful tool, not a confidential colleague. Treat every prompt as if someone outside the business could read it.',
  tech='Publish a short list of approved AI tools, switch off training on your data where that setting exists, and set clear rules on what must never be pasted in. Remove unknown AI browser extensions.',
 ),
]

COMMON_SOURCES = [
 ('Report Fraud: Contact us, including live cyber attacks', 'https://www.reportfraud.police.uk/contact-us/'),
 ('Stop Scams UK: Call 159', 'https://stopscamsuk.org.uk/campaign/get-help-now/'),
 ('GOV.UK: Report suspicious emails, websites and text messages', 'https://www.gov.uk/report-suspicious-emails-websites-phishing'),
]

def page(rel, title, desc, body, current='library', extra_sources=(), scripts=(), noindex=False):
    up = '../' * rel  # depth from site root
    cur = ' aria-current="page"'
    nav = lambda key, href, label: f'<a href="{up}{href}"{cur if key == current else ""}>{label}</a>'
    srcs = ''.join(f'<li><a href="{u}">{t}</a></li>' for t, u in list(extra_sources) + COMMON_SOURCES)
    return f'''<!DOCTYPE html>
<html lang="en-GB">
<head>
<meta charset="utf-8">
<meta name="viewport" content="width=device-width, initial-scale=1">
<title>{title} | Check Twice</title>
<meta name="description" content="{desc}">
<link rel="preload" href="{up}fonts/barlow-condensed-latin-700-normal.woff2" as="font" type="font/woff2" crossorigin>
<link rel="icon" href="{up}favicon.svg" type="image/svg+xml">
<link rel="stylesheet" href="{up}assets/site.css">
</head>
<body>
<a class="skip" href="#content">Skip to content</a>
<header class="band top">
  <a class="brand" href="{up}" aria-label="Check Twice home">
    {LOGO}
    <span>CHECK <span class="twice">TWICE</span></span>
  </a>
  <nav class="topnav" aria-label="Main">
    {nav('report', 'report/', 'Report')}
    {nav('learn', 'learn/', 'Learn')}
    {nav('library', 'library/', 'Library')}
    {nav('articles', 'articles/', 'Articles') if ARTICLES_LIVE or current == 'articles' else ''}
    {nav('toolkit', 'toolkit/', 'Toolkit')}
    {nav('contact', 'contact/', 'Feedback')}
  </nav>
</header>

<div class="band live" role="note">
  <div class="wrap">
    <strong>Cyber attack happening now?</strong> <span>Call Report Fraud 24/7 on <a href="tel:03001232040">0300 123 2040</a>.</span>
  </div>
</div>

{body}

<footer class="band">
  <div class="wrap foot">
    <div>
      <nav class="footnav" aria-label="Footer"><a href="{up}report/">Report</a><a href="{up}learn/">Learn</a><a href="{up}library/">Library</a><a href="{up}toolkit/">Toolkit</a><a href="{up}contact/">Feedback</a><a href="{up}about/">About</a><a href="{up}privacy/">Privacy</a></nav>
      <h3>About Check Twice</h3>
      <p>Check Twice is a free, independent project that supports UK businesses to spot, stop and report scams. It is not affiliated with the UK Government, the NCSC (National Cyber Security Centre) or the police.</p>
      <p>Spotted something out of date? <a href="{up}contact/">Tell us anonymously.</a></p>
    </div>
    <div>
      <h3>Sources, checked {CHECKED}</h3>
      <ul>{srcs}</ul>
    </div>
  </div>
</footer>
<script src="{up}assets/common.js" defer></script>
{''.join(f'<script src="{up}assets/{x}" defer></script>' for x in scripts)}
</body>
</html>
'''

REPORT_ROUTE = {'qr-codes': 'p-clicked', 'bank-details': 'p-money', 'sign-in-prompts': 'p-clicked', 'help-desk': 'p-clicked', 'boss-deepfakes': 'p-money', 'ai-tools': 'p-work'}

EXTRA = {
 'qr-codes': dict(module=('01-trust-no-shortcut', 'Module 01: Trust No Shortcut'), related=['bank-details', 'sign-in-prompts'],
  in_short="Don't scan a QR code you weren't expecting, especially a sticker on a pay machine. Pay through the machine, the official app or a web address you type yourself. If you've already entered card details, call your bank now.",
  faq=[("How can I tell if a QR code is fake?", "Often you can't, just by looking. Check whether it's a sticker on top of printed instructions, and read the web address your phone shows before you open it. If the address doesn't match the organisation, close it."),
       ("I scanned it but didn't enter anything. Am I at risk?", "The risk is low if you closed the page without typing anything. Close the tab, and if your phone asked you to install anything, tell whoever looks after your IT."),
       ("Who do I tell about a fake sticker?", "The car park operator or the council, so they can remove it. Report it to Report Fraud as well, or to Police Scotland on 101 if you're in Scotland.")]),
 'bank-details': dict(module=('02-follow-the-money', 'Module 02: Follow the Money'), related=['boss-deepfakes', 'help-desk'],
  in_short="Never change a supplier's bank details because of an email or letter alone. Call the supplier on a number you already had, not one in the message, and confirm the change before any money moves.",
  faq=[("The email came from the supplier's real address. Is it safe?", "Not on its own. Criminals often get into a real email account and send from it. Always confirm by phone, on a number you already had."),
       ("Can we get the money back?", "Sometimes, if you act fast. Call your bank straight away so it can try to stop or recover the payment. Some victims, including very small businesses, can be reimbursed under UK rules, but there are limits and it isn't guaranteed."),
       ("What should our payment process include?", "A rule that any change of bank details is confirmed by a call to a known number and checked by a second person before the first payment. Write it down, so nobody feels awkward following it.")]),
 'sign-in-prompts': dict(module=('03-lock-the-front-door', 'Module 03: Lock the Front Door'), related=['help-desk', 'qr-codes'],
  in_short="If your phone asks you to approve a sign-in you didn't start, tap Deny. Someone probably has your password, so change it straight away and tell your manager or IT.",
  faq=[("What if I already tapped Approve?", "Tell your manager or IT now, change the password from a device you trust, and sign out of other sessions if you can. The faster you act, the less time they have in the account."),
       ("Why do I get so many requests in a row?", "It's a trick called push bombing. They send request after request, hoping you'll approve one just to make it stop."),
       ("Does this mean my account is already hacked?", "Not if you deny it. It does mean your password has probably leaked, so change it, and anywhere else you use the same one.")]),
 'help-desk': dict(module=('03-lock-the-front-door', 'Module 03: Lock the Front Door'), related=['sign-in-prompts', 'boss-deepfakes'],
  in_short="Don't reset a password or the extra sign-in check because of one call or message, however stressed the person sounds. Call them back on the number you already have for them, or check in person.",
  faq=[("What if it really is a colleague who is locked out?", "Then a quick call back on their known number costs them two minutes. A genuine colleague will understand. A criminal will push back or hang up."),
       ("They knew lots of details about the person. Doesn't that prove it?", "No. Names, job titles and even staff numbers are often found online or in old data leaks. Knowing details is not proof of who someone is."),
       ("Who should be allowed to reset sign-ins?", "As few people as possible, following a written check. Whoever does the reset should never accept a new phone number given in the same call.")]),
 'boss-deepfakes': dict(module=('02-follow-the-money', 'Module 02: Follow the Money'), related=['bank-details', 'ai-tools'],
  in_short="If \"the boss\" asks for an urgent or secret payment, follow your normal payment process anyway. Confirm through a channel you already use, such as their usual number or in person. A familiar face or voice is no longer proof.",
  faq=[("Can a video call really be faked?", "Yes. AI can copy a face and a voice from a few minutes of public video. In one real case, staff at an engineering firm paid out about £20 million after a video call with fake senior colleagues."),
       ("Won't I look rude checking with my boss?", "A good manager will thank you. Agree the rule in advance: anyone can pause a payment to check, whoever is asking. Our <a href=\"../../toolkit/permission-to-pause/\">Permission to pause</a> card makes that official."),
       ("What's the quickest way to check?", "Hang up and call them on the number you already have, or message them on your usual work chat. Some teams agree a code word for urgent requests.")]),
 'ai-tools': dict(module=('05-ai-at-work', 'Module 05: AI at Work'), related=['boss-deepfakes', 'sign-in-prompts'],
  in_short="Only use AI tools your business has approved, and never paste in customer details, contracts or passwords. Check anything important an AI tells you against a trusted source before you rely on it.",
  faq=[("Is it safe to use free AI chatbots for work?", "For general questions, often yes. For anything with names, prices, contracts or internal plans, use only a tool your business has approved, because free accounts may keep what you type."),
       ("What if I already pasted something sensitive?", "Tell your manager or IT. Delete the conversation if the tool lets you, and note what was shared, so the business can decide whether anyone needs to be told."),
       ("Can AI answers be wrong?", "Yes, and they often sound confident when they are. Check facts, figures and anything legal against an official source.")]),
}

REVIEWED = '28 December 2026'

LETTERS = [('S', 'top'), ('A', 'sk'), ('F', 'ind out'), ('E', 'xpose it')]

def guide_body(g, prev, nxt):
    how = ''.join(f'<li><span>{t}</span></li>' for t in g['how'])
    flags = ''.join(f'<li>{t}</li>' for t in g['flags'])
    safe = ''.join(f'<div><strong><b>{l}</b>{r}</strong><p>{t}</p></div>' for (l, r), t in zip(LETTERS, g['safe']))
    now = ''.join(f'<li><span>{t}</span></li>' for t in g['now'])
    src = ' · '.join(f'<a href="{u}" target="_blank" rel="noopener noreferrer">{t}</a>' for t, u in g['real_src'])
    seen = ''.join(f'<span class="chip-seen">{s}</span>' for s in g['seen'])
    x = EXTRA[g['slug']]
    by = {gg['slug']: gg for gg in GUIDES}
    faq = ''.join(f'<details class="faq-item"><summary>{q}</summary><p>{a}</p></details>' for q, a in x['faq'])
    rel = ''.join(f'<a class="card rel-card" href="../{r}/"><small>Guide</small><b>{by[r]["short"]}</b></a>' for r in x['related'])
    rel += f'<a class="card rel-card" href="../../learn/{x["module"][0]}/"><small>Learn</small><b>{x["module"][1]}</b></a>'
    return f'''<main id="content">
  <section class="band lib-hero-band">
    <div class="wrap lib-hero">
      <div>
        <p class="crumb"><a href="../">Scam Library</a> <span aria-hidden="true">/</span> {g['short']}</p>
        <h1>{g['title']}</h1>
        <p class="lead">{g['lead']}</p>
        <div class="in-short"><p class="g-h">In short</p><p>{x['in_short']}</p></div>
        <p class="seen"><span class="seen-k">Where it turns up</span>{seen}</p>
        <div class="actions">
          <a class="btn" href="#already">It already happened</a>
          <a class="btn ghost" href="../../game/#unhookable-{g['game']}">Try the challenge</a>
        </div>
      </div>
      {svg(g['slug'])}
    </div>
  </section>

  <section class="band" aria-labelledby="h-how">
    <div class="wrap">
      <h2 class="sec" id="h-how">How it works</h2>
      <ol class="how">{how}</ol>
    </div>
  </section>

  <section class="band calm" aria-labelledby="h-safe">
    <div class="wrap">
      <h2 id="h-safe">The red flags, and the S.A.F.E. move</h2>
      <p>Spot one red flag? That is enough to pause.</p>
      <div class="lib-two">
        <div class="flags-box"><h3>Red flags</h3><ul class="flags">{flags}</ul></div>
        <div class="method method-2">{safe}</div>
      </div>
    </div>
  </section>

  <section class="band" aria-labelledby="h-learn">
    <div class="wrap lib-two">
      <div>
        <h2 class="sec" id="h-learn">What really happened</h2>
        <div class="g-real"><p>{g['real']}</p><p class="g-src">{src}</p></div>
        <div class="g-ai"><p class="g-h">The AI twist</p><p>{g['ai']}</p></div>
        <div class="tech"><p class="g-h">For IT and technical staff</p><p>{g['tech']}</p></div>
      </div>
      <section class="notice already" id="already" aria-labelledby="h-already">
        <div class="nhead"><small>What to do now</small><h2 id="h-already">It already happened</h2></div>
        <ol class="steps">{now}</ol>
        <p class="next-link">Need the full steps? <a href="../../report/#{REPORT_ROUTE[g['slug']]}">Report &amp; Respond in 60 seconds</a></p>
      </section>
    </div>
  </section>

  <section class="band calm" aria-labelledby="h-faq">
    <div class="wrap lib-two">
      <div>
        <h2 id="h-faq">Common questions</h2>
        <div class="faq">{faq}</div>
      </div>
      <div>
        <h2 id="h-rel">Related</h2>
        <div class="rel-grid">{rel}</div>
        <p class="reviewed">Last reviewed: {REVIEWED}</p>
      </div>
    </div>
  </section>

  <nav class="band lib-pager" aria-label="More guides">
    <div class="wrap pager">
      <a href="../{prev['slug']}/"><small>Previous</small><b>{prev['short']}</b></a>
      <a href="../"><small>All guides</small><b>Scam Library</b></a>
      <a href="../{nxt['slug']}/"><small>Next</small><b>{nxt['short']}</b></a>
    </div>
  </nav>
</main>'''

def index_body():
    cards = ''.join(f'''<a class="card lib-card" href="{g['slug']}/">
          {svg(g['slug'], 'il il-sm')}
          <b>{g['short']}</b>
          <span>{g['card']}</span>
          <span class="go">Read the guide</span>
        </a>''' for g in GUIDES)
    return f'''<main id="content">
  <section class="band">
    <div class="wrap">
      <p class="eyebrow">Scam Library</p>
      <h1>Know the trick before it lands.</h1>
      <p class="lead lib-lead">Six scams that hit UK small businesses, in plain English: how they work, the red flags, the S.A.F.E. move that stops them, and what to do if it already happened. Every guide is based on real cases.</p>
      <div class="lib-grid">{cards}</div>
    </div>
  </section>

  <section class="band calm" aria-labelledby="h-genuine">
    <div class="wrap lib-two">
      <div>
        <h2 id="h-genuine">Not everything is a scam.</h2>
        <p>Most messages are genuine. You don't need to suspect everyone, just ask the same three quick questions every time.</p>
        <a class="btn" href="../#unhookable">Test your skills: 8 challenges</a>
      </div>
      <ol class="q3">
        <li><b>Did I expect this?</b><span>An invoice for a real delivery, a call you arranged.</span></li>
        <li><b>Does it match our records?</b><span>The same contact, the same amounts, the same process.</span></li>
        <li><b>Is anything changing?</b><span>New bank details, a new number, a "just this once" shortcut.</span></li>
      </ol>
    </div>
  </section>
</main>'''

def main():
    lib = ROOT / 'library'
    lib.mkdir(exist_ok=True)
    (lib / 'index.html').write_text(page(1, 'Scam Library: the scams that hit UK small businesses',
        'Six common scams against UK small businesses explained in plain English: how they work, the red flags and what to do. Free, based on real cases.', index_body()))
    n = len(GUIDES)
    for i, g in enumerate(GUIDES):
        d = lib / g['slug']; d.mkdir(exist_ok=True)
        desc = re.sub(r'<[^>]+>', '', g['lead'])[:155].rsplit(' ', 1)[0] + '.'
        (d / 'index.html').write_text(page(2, g['title'], html.escape(desc, quote=True), guide_body(g, GUIDES[i - 1], GUIDES[(i + 1) % n]),
            extra_sources=[(t.replace('&amp;', '&amp;'), u) for t, u in g['real_src']]))
    print('library pages:', 1 + n)

if __name__ == '__main__':
    main()
