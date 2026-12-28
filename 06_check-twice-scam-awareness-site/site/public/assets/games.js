// "Are you unhookable?" Spot the Fake challenges.
// Every scenario uses made-up people and companies. Each one is based on a documented real case,
// shown separately in "What really happened". Nothing the player does is stored or sent.
(() => {
  const GAMES = [
    {
      id: 'qr',
      guide: 'library/qr-codes/',
      aiStatus: 'Simulated',
      title: 'The parking sticker',
      level: 'Warm-up',
      format: 'QR code',
      scene: `
        <div class="sc sc-qr">
          <p class="sc-label">You're late for a client visit. The pay machine has a sticker on it:</p>
          <div class="qr-board">
            <p class="qr-title">PAY HERE FASTER</p>
            <svg class="qr" viewBox="0 0 21 21" aria-hidden="true"><path d="M0 0h7v7H0zM14 0h7v7h-7zM0 14h7v7H0z" fill="currentColor"/><path d="M1 1h5v5H1zM15 1h5v5h-5zM1 15h5v5H1z" fill="#fff"/><path d="M2 2h3v3H2zM16 2h3v3h-3zM2 16h3v3H2zM9 1h2v2H9zM8 4h3v2H8zM9 8h2v2H9zM12 9h2v3h-2zM14 12h3v2h-3zM9 12h2v4H9zM12 15h2v2h-2zM16 16h3v3h-3zM8 18h4v2H8zM18 9h2v2h-2z" fill="currentColor"/></svg>
            <p class="qr-small">Scan to pay by card. Avoid a fine.</p>
          </div>
          <p class="sc-note">The sticker sits slightly crooked over the machine's printed instructions.</p>
        </div>`,
      question: 'What do you do?',
      options: [
        { text: 'Scan it and pay, it is quicker', correct: false },
        { text: 'Pay at the machine or in the parking app I already use', correct: true },
      ],
      clues: [
        '<b>A sticker on top of the real instructions.</b> Fraudsters stick their own codes over or next to genuine ones.',
        '<b>"Avoid a fine" plus "faster".</b> Pressure to skip your normal way of paying.',
        '<b>A QR code hides the web address.</b> You cannot see where it leads before you scan.',
      ],
      move: '<b>Stop</b> before scanning. <b>Ask</b>: is this sticker part of the original sign, or stuck on top? <b>Find out</b> by paying at the machine or in the app you already trust. <b>Expose it</b>: tell the car park operator or the council so they can remove it.',
      real: 'UK councils from Walsall to Carlisle have found fake QR stickers on pay-and-display machines, leading to cloned payment sites. Action Fraud data shows £3.5m was lost to reported QR code scams in 2024.',
      sources: [
        ['Which?: Quishing scams warning', 'https://www.which.co.uk/news/article/quishing-scams-warning-how-to-spot-and-avoid-dodgy-qr-codes-asYsH0h6jjP1'],
        ['PSNI: QR code car park scams', 'https://www.psni.police.uk/latest-news/police-are-encouraging-drivers-be-aware-qr-code-car-park-scams'],
      ],
      ai: 'Making a fake payment page that looks exactly like the real one is now quick and cheap. A polished page proves nothing: how you got there is what matters.',
      owasp: 'Social engineering, not an OWASP software risk.',
    },
    {
      id: 'bank',
      guide: 'library/bank-details/',
      aiStatus: 'Simulated',
      title: 'New bank details',
      level: 'Easy',
      format: 'Email',
      scene: `
        <div class="sc mailx">
          <div class="mail-head">
            <p><span class="k">From</span> Accounts, Northbridge Supplies &lt;accounts@northbridge-supp1ies.co&gt;</p>
            <p><span class="k">Subject</span> URGENT: our bank details have changed</p>
          </div>
          <div class="mail-body">
            <p>Hi, we have moved banks. Invoice NS-2291 for £4,860 is overdue, so please pay it today to our new account to avoid late fees.</p>
            <p>Please don't call the office, we are very busy with year end. Just reply to confirm.</p>
            <p>Thanks, Sarah</p>
          </div>
          <p class="sc-note">It arrives at 4:45pm on a Friday.</p>
        </div>`,
      question: 'Would you pay it?',
      options: [
        { text: 'Pay it, it looks real', correct: false },
        { text: "Something's off: check first", correct: true },
      ],
      clues: [
        '<b>Look-alike address.</b> "supp1ies" uses the number 1 instead of the letter l.',
        '<b>New bank details plus urgency.</b> "Pay today" and "avoid late fees" are pressure, not information.',
        '<b>"Don\'t call us."</b> A real supplier never minds you checking.',
      ],
      move: '<b>Stop.</b> <b>Ask</b> yourself if you expected a change of bank. <b>Find out</b> by calling the supplier on a number you already have, never one in the email. <b>Expose it</b>: tell your manager and forward it to report@phishing.gov.uk.',
      real: 'Fake "change of bank details" requests are one of the most common frauds against UK businesses. This scenario is a composite of that pattern, so there is no single case behind it.',
      sources: [['Report Fraud: report a fraud', 'https://www.reportfraud.police.uk/']],
      ai: 'AI writes these emails in perfect English, in the supplier\'s tone, using details found online. Spelling mistakes are no longer a reliable clue. The process (call back to check) is.',
      owasp: 'Social engineering, not an OWASP software risk.',
    },
    {
      id: 'genuine',
      guide: 'library/bank-details/',
      aiStatus: 'Simulated',
      title: 'The invoice you were expecting',
      level: 'Easy',
      format: 'Email',
      scene: `
        <div class="sc mailx">
          <div class="mail-head">
            <p><span class="k">From</span> Accounts, Northbridge Supplies &lt;accounts@northbridge-supplies.co.uk&gt;</p>
            <p><span class="k">Subject</span> Invoice NS-2304 for October</p>
          </div>
          <div class="mail-body">
            <p>Hi, please find invoice NS-2304 for £1,240, for the October delivery. Payment terms are 30 days as usual, to the account on file.</p>
            <p>Any questions, call the office on the usual number. Thanks, Sarah</p>
          </div>
          <p class="sc-note">You signed for this delivery last week. The address matches your records, and the amount matches the purchase order.</p>
        </div>`,
      question: 'Scam or genuine?',
      options: [
        { text: 'Scam: ignore it and report it', correct: false },
        { text: 'Genuine: process it through our normal payment steps', correct: true },
      ],
      clues: [
        '<b>You expected it.</b> It matches a real delivery and the purchase order.',
        '<b>No new bank details, no rush.</b> Usual terms, the account already on file.',
        '<b>It invites you to check.</b> "Call the usual number" is what a real supplier says.',
      ],
      move: 'Not every message is a scam. <b>Ask</b> the same quick questions every time: did I expect this, does it match our records, is anything changing? When the answers are yes, yes and no, follow your normal process. Checking twice keeps you calm, not suspicious of everyone.',
      real: 'Most business emails are genuine. Training that teaches people to distrust everything slows work down and makes them ignore warnings. The goal is a quick, consistent check, then carry on.',
      sources: [['NCSC: Phishing scams, how to spot and report them', 'https://www.ncsc.gov.uk/collection/phishing-scams']],
      ai: 'AI makes fakes look as polished as this genuine email. So the difference is never how it looks: it is whether it matches what you expected and your own records.',
      realTitle: 'Why this one matters',
      wrong: 'Being careful is good, but this one was genuine. Here is how to tell.',
      owasp: 'A habit check, not an OWASP software risk.',
    },
    {
      id: 'mfa',
      guide: 'library/sign-in-prompts/',
      aiStatus: 'Simulated',
      title: 'Approve this sign-in?',
      level: 'Medium',
      format: 'Phone prompts',
      scene: `
        <div class="sc sc-phone">
          <div class="phone">
            <p class="ph-time">23:47</p>
            <div class="push"><b>Sign-in request</b><span>Approve sign-in to Ashdown Office 365?</span><span class="push-btns"><i>Deny</i><i>Approve</i></span></div>
            <div class="push ghost"><b>Sign-in request</b><span>Approve sign-in?</span></div>
            <div class="push ghost"><b>Sign-in request</b><span>Approve sign-in?</span></div>
            <div class="wa"><b>WhatsApp · "IT Support"</b><span>Hi, it's IT. We're fixing a glitch on your account. Just tap Approve and the alerts will stop.</span></div>
          </div>
          <p class="sc-note">You're not trying to sign in. This is the 14th request in an hour.</p>
        </div>`,
      question: 'What do you do?',
      options: [
        { text: 'Tap Approve so the alerts stop', correct: false },
        { text: 'Tap Deny and tell my manager or IT, using a number I already know', correct: true },
      ],
      clues: [
        '<b>Requests you did not start.</b> Someone else probably has your password and is trying to get in.',
        '<b>So many prompts, so late.</b> Tiring you out is the whole trick.',
        '<b>"IT" on WhatsApp.</b> Real IT will never ask you to approve a sign-in you did not start.',
      ],
      move: '<b>Stop</b>: never approve a prompt you did not trigger. <b>Ask</b>: am I signing in right now? If not, it is not you. <b>Find out</b> by calling IT or your manager on a known number. <b>Expose it</b>: change that password straight away, because someone may already have it.',
      real: 'In 2022, an attacker with a contractor\'s stolen Uber password sent repeated sign-in prompts, then messaged him on WhatsApp pretending to be Uber IT. He accepted one and the attacker got into Uber\'s network.',
      sources: [['Dark Reading: Uber breach and MFA bombing', 'https://www.darkreading.com/cyberattacks-data-breaches/uber-breach-external-contractor-mfa-bombing-attack']],
      ai: 'Today the "IT" message could be a phone call in a calm, cloned voice. However convincing it sounds, the rule stays the same: you only approve what you started.',
      owasp: 'Linked to OWASP A07:2025 Authentication Failures. Your part: never approve a sign-in you did not start.',
    },
    {
      id: 'helpdesk',
      guide: 'library/help-desk/',
      aiStatus: 'Simulated',
      title: '"I\'m locked out"',
      level: 'Medium',
      format: 'Phone call',
      scene: `
        <div class="sc sc-call">
          <p class="sc-label">You look after the office systems. Your phone rings:</p>
          <div class="call-card">
            <p class="caller">Unknown number</p>
            <p class="quote">"Hi, it's Jamie from the Leeds team. I've got a new phone and I'm locked out before a client pitch in ten minutes. Can you reset my password and turn off the extra security check? I'll set it all up again later, promise."</p>
          </div>
          <p class="sc-note">The caller knows Jamie's job title and manager's name. Both are on LinkedIn.</p>
        </div>`,
      question: 'What do you do?',
      options: [
        { text: 'Reset it, Jamie sounds stressed and knows the details', correct: false },
        { text: 'Call Jamie back on the number we already have for them before changing anything', correct: true },
      ],
      clues: [
        '<b>New phone plus "turn off the extra check".</b> That is exactly what an attacker needs to take over the account.',
        '<b>A deadline in minutes.</b> Urgency is there to stop you following the process.',
        '<b>Details anyone can find.</b> Knowing a job title or a manager\'s name proves nothing.',
      ],
      move: '<b>Stop.</b> <b>Ask</b>: does this request make sense? <b>Find out</b> by calling the person back on their known number, or checking with their manager. <b>Expose it</b> if it was not them.',
      real: 'In 2025, attackers impersonated staff when contacting IT help desks used by Marks &amp; Spencer and the Co-op, getting passwords reset. M&amp;S confirmed a "sophisticated impersonation attack" started the ransomware attack that disrupted it for months.',
      sources: [['BleepingComputer: M&amp;S confirms social engineering', 'https://www.bleepingcomputer.com/news/security/mands-confirms-social-engineering-led-to-massive-ransomware-attack/']],
      ai: 'AI tools can gather a person\'s job, colleagues and writing style from public profiles in seconds, and clone a voice from a short clip. Callbacks to known numbers still beat all of it.',
      owasp: 'Linked to OWASP A07:2025 Authentication Failures. Your part: verify identity before any reset.',
    },
    {
      id: 'boss',
      guide: 'library/boss-deepfakes/',
      aiStatus: 'Documented',
      title: 'A quick favour from the boss',
      level: 'Hard',
      format: 'WhatsApp and voice note',
      scene: `
        <div class="sc sc-chat">
          <div class="chat">
            <p class="chat-head"><b>Dan Hollis (MD)</b><span>New number</span></p>
            <p class="bubble">Hi, it's Dan. Lost my phone, this is my new number. Are you at your desk?</p>
            <p class="bubble voice">▶ Voice note 0:14 · "I'm in back-to-back meetings. Need you to sort a supplier payment for me, it's confidential, don't mention it to anyone yet."</p>
            <p class="bubble">I'll send the details. Can you do it in the next 20 minutes?</p>
          </div>
          <p class="sc-note">The voice sounds just like Dan.</p>
        </div>`,
      question: 'What do you do?',
      options: [
        { text: 'It is his voice, so I make the payment', correct: false },
        { text: 'Call Dan on his usual number or ask him in person before doing anything', correct: true },
      ],
      clues: [
        '<b>"New number".</b> The easiest way to step outside the normal channels.',
        '<b>"Confidential, don\'t tell anyone".</b> Secrecy stops you checking with others.',
        '<b>A voice is no longer proof.</b> A few seconds of audio from a video or call is enough to clone one.',
      ],
      move: '<b>Stop.</b> <b>Ask</b>: would Dan really skip our payment process? <b>Find out</b> by calling his usual number. <b>Expose it</b>: tell a manager and report it, even if you are not sure.',
      real: 'In 2024, fraudsters set up a WhatsApp account using the photo of WPP chief executive Mark Read and used an AI voice clone in a Teams meeting, trying to get an agency leader to set up a new business and hand over money and personal details. It did not work.',
      sources: [['Marketing Beat: WPP CEO impersonated', 'https://www.marketing-beat.co.uk/2024/05/13/mark-read-deepfake-wpp-ai/']],
      ai: 'This one is AI already: a cloned voice. The defence is a habit, not a gadget: agree a call-back rule for any payment request that skips the usual process.',
      owasp: 'Social engineering, not an OWASP software risk.',
    },
    {
      id: 'video',
      guide: 'library/boss-deepfakes/',
      aiStatus: 'Documented',
      title: 'The finance director\'s video call',
      level: 'Expert',
      format: 'Video call',
      scene: `
        <div class="sc sc-video">
          <div class="vgrid">
            <span class="tile"><i class="face"></i>Finance Director</span>
            <span class="tile"><i class="face"></i>Head of Legal</span>
            <span class="tile"><i class="face"></i>Group Accountant</span>
            <span class="tile you"><i class="face"></i>You</span>
          </div>
          <p class="sc-label">"This acquisition is strictly confidential. We need 15 transfers to these five accounts today. Can you start now?"</p>
          <p class="sc-note">Everyone looks and sounds right. You had a doubt about the first email, but this is a live call.</p>
        </div>`,
      question: 'What do you do?',
      options: [
        { text: 'Everyone is on camera, so I start the transfers', correct: false },
        { text: 'Pause, end the call and confirm through a separate, known channel first', correct: true },
      ],
      clues: [
        '<b>Secret, urgent and split into many payments.</b> Designed to avoid normal checks.',
        '<b>It started with an email you doubted.</b> Trust that first doubt.',
        '<b>Seeing is no longer believing.</b> Faces and voices can be generated in real time.',
      ],
      move: '<b>Stop</b> the call. <b>Ask</b>: does our process allow this? <b>Find out</b> by contacting the director on a known number or in person. <b>Expose it</b> straight away.',
      real: 'In 2024, an Arup employee in Hong Kong joined a video call with deepfakes of the UK-based chief financial officer and other colleagues, and made 15 transfers totalling HK$200 million (about £20 million). Arup confirmed fake voices and images were used.',
      sources: [['ITV News: Arup victim of £20m deepfake scam', 'https://www.itv.com/news/2024-05-17/british-engineering-giant-arup-victim-of-20m-deepfake-scam']],
      ai: 'This is AI at its most convincing. The answer is still a process: any payment request, however senior, is confirmed through a channel the requester did not choose.',
      owasp: 'Social engineering, not an OWASP software risk.',
    },
    {
      id: 'chatbot',
      guide: 'library/ai-tools/',
      aiStatus: 'Documented',
      title: 'Just ask the chatbot',
      level: 'Expert',
      format: 'AI chatbot',
      scene: `
        <div class="sc sc-ai">
          <p class="sc-label">You need meeting notes fast. You open a free AI chatbot on your phone and start typing:</p>
          <div class="ai-box">
            <p class="ai-you">"Write tidy minutes from this: Client Harwood Ltd, renewal £84k, their director's mobile 07700 900123, our cost price is £51k, we may lose 3 staff in March..."</p>
            <p class="ai-btn">Send</p>
          </div>
          <p class="sc-note">Your company hasn't said which AI tools are approved.</p>
        </div>`,
      question: 'Do you press Send?',
      options: [
        { text: 'Yes, it saves me half an hour', correct: false },
        { text: 'No: remove names, numbers and prices, or use an approved tool', correct: true },
      ],
      clues: [
        '<b>Client names, phone numbers and prices.</b> Personal and commercial information leaves your control.',
        '<b>A free, unapproved tool.</b> You may not know where the text is stored or how it is used.',
        '<b>Staff plans.</b> Information that could hurt people if it leaked.',
      ],
      move: '<b>Stop</b> before pasting. <b>Ask</b>: would I post this on a public notice board? <b>Find out</b> which AI tools your business allows. <b>Expose it</b>: if something sensitive was already shared, tell your manager.',
      real: 'In 2023, Samsung staff pasted confidential source code and a recorded meeting into ChatGPT to get help. Samsung then banned generative AI tools on company devices.',
      sources: [['Fortune: Samsung bans ChatGPT after data leak', 'https://fortune.com/2023/05/02/samsung-bans-employee-use-chatgpt-data-leak/']],
      ai: 'This one is about AI itself. AI tools are useful, but what you type into them can leave the business.',
      owasp: 'Linked to OWASP LLM02:2026 Sensitive Information Disclosure (OWASP Top 10 for LLM Applications, 2026 edition).',
    },
  ];

  const dialog = document.getElementById('unhookable');
  if (!dialog || typeof dialog.showModal !== 'function') return;
  const stage = dialog.querySelector('.g-stage');
  const dots = dialog.querySelector('.g-dots');
  const prev = dialog.querySelector('.g-prev');
  const next = dialog.querySelector('.g-next');
  const scoreEl = dialog.querySelector('.g-score');
  let index = 0;
  const answers = {};
  const picked = {};
  const verdicts = {};
  const GOOD_LINES = [
    "Good catch. You're unhookable on this one.",
    'Caught it! The scammer goes home empty-handed.',
    'Spot on. You checked twice, and it shows.',
    "Nice. That one didn't stand a chance.",
  ];
  const BAD_LINES = [
    'Hooked! Easy to fall for, and exactly what scammers count on.',
    'Alarm bells! This is the click criminals were hoping for.',
    'Ouch. Better to learn it here than with real money.',
    'The scammer wins this round. Here is how to win the next one.',
  ];
  const pickLine = (list) => list[Math.floor(Math.random() * list.length)];

  const BASE = (dialog && dialog.dataset.base) || '';
  const esc = (s) => String(s).replace(/&/g, '&amp;').replace(/"/g, '&quot;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const attr = esc; // titles contain quotes, so attributes must be escaped

  function render() {
    const g = GAMES[index];
    if (!g) return renderEnd();
    const answered = answers[g.id];
    stage.innerHTML = `
      <article class="g-card" aria-labelledby="g-title">
        <p class="g-meta"><span class="g-level">${g.level}</span><span>${g.format}</span><span>${index + 1} of ${GAMES.length}</span></p>
        <h3 id="g-title">${g.title}</h3>
        ${g.scene}
        <p class="g-q">${g.question}</p>
        <div class="g-options" role="group" aria-label="Your answer">
          ${g.options.map((o, i) => `<button type="button" class="btn ${answered ? (o.correct ? 'is-right' : (picked[g.id] === i ? 'ghost is-wrong' : 'ghost')) : 'ghost'}" data-opt="${i}" ${answered ? 'disabled' : ''}>${esc(o.text)}</button>`).join('')}
        </div>
        <div class="g-reveal" ${answered ? '' : 'hidden'} tabindex="-1">
          <p class="verdict g-verdict ${answered === 'right' ? 'good' : ''}">${answered === 'right' ? (verdicts[g.id] ||= pickLine(GOOD_LINES)) : (g.wrong || (verdicts[g.id] ||= pickLine(BAD_LINES)))}</p>
          <ol class="clues">${g.clues.map((c) => `<li>${c}</li>`).join('')}</ol>
          <p class="g-move"><b>The S.A.F.E. move:</b> ${g.move}</p>
          <details class="g-more g-real"><summary class="g-h">${g.realTitle || 'What really happened'}</summary><p>${g.real}</p><p class="g-src">${g.sources.map(([t, u]) => `<a href="${u}" target="_blank" rel="noopener noreferrer">${t}</a>`).join(' · ')}</p></details>
          <details class="g-more g-ai"><summary class="g-h">The AI twist <span class="g-tag">${g.aiStatus === 'Documented' ? 'AI used in the real case' : 'Simulated: how AI could change it'}</span></summary><p>${g.ai}</p></details>
          <p class="g-owasp">${g.owasp}</p>
          <p class="g-guide"><a href="${BASE}${g.guide}">Read the full guide in the Scam Library</a></p>
        </div>
      </article>`;
    dots.innerHTML = GAMES.map((x, i) => `<button type="button" class="g-dot${i === index ? ' on' : ''}${answers[x.id] ? ' done' : ''}" data-go="${i}" aria-label="Challenge ${i + 1}: ${attr(x.title)}${answers[x.id] ? ', answered' : ''}"${i === index ? ' aria-current="step"' : ''}></button>`).join('') + `<button type="button" class="g-dot end${index === GAMES.length ? ' on' : ''}" data-go="${GAMES.length}" aria-label="Your score"></button>`;
    prev.disabled = index === 0;
    next.textContent = index === GAMES.length - 1 ? 'See my score' : 'Next';
    updateScore();
  }

  function renderEnd() {
    const right = Object.values(answers).filter((a) => a === 'right').length;
    const done = Object.keys(answers).length;
    const line = right === GAMES.length ? 'Unhookable. Every single one.' : right >= GAMES.length - 2 ? 'Very hard to hook.' : 'Now you know the tricks. That is the point.';
    stage.innerHTML = `
      <article class="g-card g-end" aria-labelledby="g-title">
        <p class="g-meta"><span class="g-level">Your result</span></p>
        <h3 id="g-title">${done === 0 ? 'No answers yet' : `${right} of ${GAMES.length} correct`}</h3>
        ${done === 0 ? `<p>You haven't tried any challenges yet. Each one takes under a minute.</p><div class="actions"><button class="btn" type="button" data-go="0">Start with challenge 1</button></div>` : `<p class="verdict g-verdict ${right === GAMES.length ? 'good' : ''}">${done < GAMES.length ? `You answered ${done} of ${GAMES.length}.` : line}</p>`}
        ${done > 0 && done < GAMES.length ? `<p>Go back any time to try the rest.</p>` : ''}
        <p>The one habit behind every answer: <b>check twice, through a channel you already trust</b>.</p>
        <div class="method mini-method">
          <div><strong><b>S</b>top</strong></div><div><strong><b>A</b>sk</strong></div><div><strong><b>F</b>ind out</strong></div><div><strong><b>E</b>xpose it</strong></div>
        </div>
        <div class="actions">
          <button class="btn" type="button" data-share data-share-url="https://checktwice.co.uk/game/" data-share-title="Are you unhookable?" data-share-text="${GAMES.length} quick challenges based on real scams. Can your team spot them?">Challenge my team</button>
          <button class="btn ghost" type="button" data-restart>Play again</button>
        </div>
        <p class="g-owasp">Nothing you chose here was saved or sent.</p>
      </article>`;
    dots.querySelectorAll('.g-dot').forEach((d) => d.classList.toggle('on', Number(d.dataset.go) === GAMES.length));
    prev.disabled = false;
    next.textContent = 'Close';
    updateScore();
  }

  function updateScore() {
    const right = Object.values(answers).filter((a) => a === 'right').length;
    scoreEl.textContent = `${right} of ${GAMES.length} correct`;
  }

  function go(i) {
    index = Math.max(0, Math.min(GAMES.length, i));
    render();
    stage.querySelector('h3')?.focus?.();
  }

  stage.addEventListener('click', (e) => {
    const opt = e.target.closest('[data-opt]');
    if (opt) {
      const g = GAMES[index];
      const correct = g.options[Number(opt.dataset.opt)].correct;
      answers[g.id] = correct ? 'right' : 'wrong';
      picked[g.id] = Number(opt.dataset.opt);
      render();
      const r = stage.querySelector('.g-reveal');
      r.classList.add('show');
      r.focus();
      return;
    }
    const start = e.target.closest('[data-go]');
    if (start) { go(Number(start.dataset.go)); return; }
    if (e.target.closest('[data-restart]')) {
      Object.keys(answers).forEach((k) => delete answers[k]);
      Object.keys(picked).forEach((k) => delete picked[k]);
      Object.keys(verdicts).forEach((k) => delete verdicts[k]);
      go(0);
    }
  });
  dots.addEventListener('click', (e) => {
    const d = e.target.closest('[data-go]');
    if (d) go(Number(d.dataset.go));
  });
  prev.addEventListener('click', () => go(index - 1));
  next.addEventListener('click', () => {
    if (index >= GAMES.length) return dialog.close();
    go(index + 1);
  });
  dialog.querySelector('.g-close').addEventListener('click', () => dialog.close());
  dialog.addEventListener('click', (e) => { if (e.target === dialog) dialog.close(); });
  dialog.addEventListener('keydown', (e) => {
    if (e.target.closest('button')) return;
    if (e.key === 'ArrowRight') go(index + 1);
    if (e.key === 'ArrowLeft') go(index - 1);
  });

  document.querySelectorAll('[data-open-game]').forEach((btn) => {
    btn.addEventListener('click', () => {
      index = 0;
      render();
      dialog.showModal();
    });
  });
  const m = location.hash.match(/^#unhookable(?:-([a-z]+))?$/);
  if (m) {
    const at = m[1] ? GAMES.findIndex((x) => x.id === m[1]) : 0;
    index = at > -1 ? at : 0;
    render();
    dialog.showModal();
  }
})();
