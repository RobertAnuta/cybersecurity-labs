"""Illustrated figures for the theory steps in Learn modules, keyed by (module number, key idea number).
Plain HTML and CSS (styles in site.css, .fig*), so they stay readable by screen readers, scale on phones
and animate gently when the step opens. Every person and business in them is made up."""

FIGS = {}

# Module 01, key idea 1: the four levers, highlighted in one message
FIGS[('01', 1)] = '''<figure class="fig fig-levers no-gloss" aria-labelledby="fig-01-1">
  <div class="fig-mail">
    <p class="fig-mail-h"><span class="fig-av" aria-hidden="true">IT</span><span><b>IT Service Desk</b> &lt;it-support@helpdesk-secure.example&gt;<br><span class="fig-subj">Action required today: your mailbox will be closed</span></span><span class="mx-tag">Training example</span></p>
    <p>Hi,</p>
    <p>We are upgrading all staff accounts. <mark class="lv lv-u">Your mailbox will be closed at 5pm today<span class="lv-tag">1</span></mark> unless you confirm your details. <mark class="lv lv-a">This is a mandatory request from IT Security.<span class="lv-tag">2</span></mark></p>
    <p><mark class="lv lv-f">Any messages you don't confirm will be deleted.<span class="lv-tag">3</span></mark> <mark class="lv lv-h">It only takes a minute and really helps the team finish on time. Thanks so much!<span class="lv-tag">4</span></mark></p>
    <p><span class="fig-btn" aria-hidden="true">Confirm my account</span></p>
  </div>
  <ol class="lv-key">
    <li class="lv-u"><b>Urgency</b><span>A deadline so you don't stop to think.</span></li>
    <li class="lv-a"><b>Authority</b><span>Someone you're expected to obey.</span></li>
    <li class="lv-f"><b>Fear</b><span>Something bad happens if you don't act.</span></li>
    <li class="lv-h"><b>Helpfulness</b><span>Saying no feels rude.</span></li>
  </ol>
  <figcaption id="fig-01-1">One message, four levers. Once you can name the lever, it loses its power.</figcaption>
</figure>'''

# Module 01, key idea 2: then and now
FIGS[('01', 2)] = '''<figure class="fig fig-then no-gloss" aria-labelledby="fig-01-2">
  <div class="tn-grid">
    <div class="tn-card tn-old">
      <p class="tn-era">Scam email, 10 years ago</p>
      <div class="tn-mail"><p class="tn-logo" aria-hidden="true">BAnK of Brittain</p><p>Dear costumer,</p><p>You acount is suspend!! Click hear to verifiy you detail imediately.</p></div>
      <p class="tn-verdict bad">Easy to spot: spelling, logo, tone</p>
    </div>
    <div class="tn-card tn-new">
      <p class="tn-era">Scam email, today, written by AI</p>
      <div class="tn-mail"><p class="tn-logo2" aria-hidden="true">Northgate Supplies</p><p>Hi Sam,</p><p>Invoice INV-20419 for £1,240 is attached and due before Friday's payment run. Please note our new bank details on page 2. Kind regards, Accounts Team</p></div>
      <p class="tn-verdict ok">Looks perfect: no mistakes at all</p>
    </div>
  </div>
  <div class="tn-tests">
    <p class="tn-test tn-test-old"><span class="tn-x" aria-hidden="true"></span><span><b>Old test:</b> <s>Does it look real?</s> <em>Doesn't work any more.</em></span></p>
    <p class="tn-test tn-test-new"><span class="tn-tick" aria-hidden="true"></span><span><b>New test:</b> Is this request normal? Can I check it another way?</span></p>
  </div>
  <figcaption id="fig-01-2">AI writes flawless emails, so judge the request, not the spelling. Here the giveaway is "new bank details", not the writing.</figcaption>
</figure>'''

# Module 01, key idea 3: inside the message vs stepping outside
FIGS[('01', 3)] = '''<figure class="fig fig-channel no-gloss" aria-labelledby="fig-01-3">
  <div class="ch-grid">
    <div class="ch-zone ch-in">
      <p class="ch-title"><span class="ch-dot" aria-hidden="true"></span>Inside the message</p>
      <p class="ch-sub">The scammer controls all of these</p>
      <ul>
        <li><span class="ch-ic" aria-hidden="true">&#128279;</span>Its link</li>
        <li><span class="ch-ic" aria-hidden="true">&#9742;</span>Its phone number</li>
        <li><span class="ch-ic" aria-hidden="true">&#8617;</span>Reply to the sender</li>
      </ul>
      <p class="ch-verdict">You can't check anything here</p>
    </div>
    <div class="ch-step" aria-hidden="true"><span>Step outside</span></div>
    <div class="ch-zone ch-out">
      <p class="ch-title"><span class="ch-dot" aria-hidden="true"></span>Outside the message</p>
      <p class="ch-sub">You control all of these</p>
      <ul>
        <li><span class="ch-ic" aria-hidden="true">&#9638;</span>The app you already use</li>
        <li><span class="ch-ic" aria-hidden="true">&#9000;</span>The website you type yourself</li>
        <li><span class="ch-ic" aria-hidden="true">&#9743;</span>The number already saved</li>
        <li><span class="ch-ic" aria-hidden="true">&#128694;</span>Walking over to their desk</li>
      </ul>
      <p class="ch-verdict">This is where checking works</p>
    </div>
  </div>
  <figcaption id="fig-01-3">Every scam wants you to stay inside the message. Checking means stepping outside it.</figcaption>
</figure>'''

# Module 01, key idea 4: three quick questions, two outcomes
FIGS[('01', 4)] = '''<figure class="fig fig-q3 no-gloss" aria-labelledby="fig-01-4">
  <p class="q3-start">A message arrives</p>
  <ol class="q3-gates">
    <li><span class="q3-n">1</span><b>Did I expect this?</b></li>
    <li><span class="q3-n">2</span><b>Does it match what we normally do?</b></li>
    <li><span class="q3-n">3</span><b>Is anything changing?</b><small>A new account, number, link or shortcut</small></li>
  </ol>
  <div class="q3-out">
    <p class="q3-ok"><b>All clear</b><span>Expected, normal, nothing new. Carry on with your day.</span></p>
    <p class="q3-check"><b>Any doubt</b><span>Check it another way before you click, reply or pay.</span></p>
  </div>
  <p class="fig-tip"><b>Where does a link really go?</b> Point at it without clicking, or press and hold it on a phone. The real address shows at the bottom of the screen.</p>
  <figcaption id="fig-01-4">Most messages are genuine. The same three questions, every time, take seconds.</figcaption>
</figure>'''

# Ink illustrations shown beside the text of a key idea.
# (module, idea) -> (file name without extension, alt text). The source PNG goes in /home/claude/incoming/m<module>/<idea>.png;
# build_images.py turns it into assets/learn/<name>-360.webp and -720.webp, plus a share image per module.
ILLUS = {
    ('01', 1): ('scammers-pull-strings-urgency-authority-fear-helpfulness', 'A shadowy hand works an office worker like a puppet, using four strings: a clock, a badge, an alarm bell and a heart.'),
    ('01', 2): ('ai-written-phishing-email-new-bank-details', 'A friendly robot types a perfect email while a hooded scammer peeks over the screen. An office worker checks it with a magnifying glass, finds no mistakes and spots the line "New bank details".'),
    ('01', 3): ('step-outside-the-message-call-a-saved-number', 'An office worker climbs out of a giant phone, turning away from a scammer offering a link and a phone number, and reaches for an ordinary desk phone.'),
    ('01', 4): ('three-quick-checks-before-you-click', 'A smiling office worker ticks three boxes on a clipboard while an envelope waits nearby.'),
}
