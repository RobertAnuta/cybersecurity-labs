/* Check Twice Practice Lab. Everything runs in this page: nothing typed or clicked is saved or sent. */
(function () {
  'use strict';
  var esc = function (s) { return String(s).replace(/[&<>"']/g, function (c) { return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c]; }); };
  var GOOD = ['Spot on.', 'Nicely done.', 'That is the habit.', 'Exactly right.'];
  var BAD = ['Alarm bells!', 'Not this time.', 'That one got you.', 'Close, but no.'];
  var pick = function (a) { return a[Math.floor(Math.random() * a.length)]; };

  function choices(box, options, right, explain, done) {
    var wrap = document.createElement('div');
    wrap.className = 'g-options';
    options.forEach(function (text, i) {
      var b = document.createElement('button');
      b.type = 'button';
      b.className = 'btn ghost';
      b.textContent = text;
      b.addEventListener('click', function () {
        var ok = i === right;
        wrap.querySelectorAll('button').forEach(function (x, j) {
          x.disabled = true;
          if (j === right) x.classList.add('is-right');
          else if (j === i) x.classList.add('is-wrong');
        });
        var fb = document.createElement('div');
        fb.className = 'ln-fb' + (ok ? ' good' : '');
        fb.setAttribute('role', 'status');
        fb.innerHTML = '<p class="ln-verdict"><b>' + (ok ? pick(GOOD) : pick(BAD)) + '</b></p>' + explain(i);
        box.appendChild(fb);
        if (done) done(ok);
      });
      wrap.appendChild(b);
    });
    box.appendChild(wrap);
  }

  /* 0. Guess the password from public posts (a made-up person) */
  var POSTS = [
    { ic: 'cake', when: '12 March', text: 'Happy 7th birthday to our Alfie! Where did the time go?' },
    { ic: 'ball', when: '2 July', text: 'Season ticket renewed for the 10th year in a row. Come on you Harbour Town!' },
    { ic: 'dog', when: '18 August', text: 'Gotcha day! Biscuit came home with us in 2019 and has chewed every shoe since. Best decision ever.' },
    { ic: 'ring', when: '5 October', text: 'Ten years married to my best friend today. Here\'s to the next ten.' }
  ];
  var ICONS = {
    cake: '<path d="M10 30h28v10H10z" fill="#F472B6"/><path d="M12 22h24v8H12z" fill="#FBCFE8"/><path d="M24 12v8" stroke="#F59E0B" stroke-width="3" stroke-linecap="round"/><circle cx="24" cy="10" r="3" fill="#FBBF24"/>',
    ball: '<circle cx="24" cy="26" r="14" fill="#F8FAFC" stroke="#334155" stroke-width="2"/><path d="M24 19l6 4-2 7h-8l-2-7z" fill="#334155"/>',
    dog: '<ellipse cx="24" cy="28" rx="12" ry="11" fill="#D6A36A"/><ellipse cx="13" cy="22" rx="5" ry="9" fill="#9A6A3A"/><ellipse cx="35" cy="22" rx="5" ry="9" fill="#9A6A3A"/><circle cx="20" cy="26" r="2" fill="#1E293B"/><circle cx="28" cy="26" r="2" fill="#1E293B"/><ellipse cx="24" cy="32" rx="3" ry="2" fill="#1E293B"/>',
    ring: '<circle cx="20" cy="28" r="9" fill="none" stroke="#FBBF24" stroke-width="3"/><circle cx="29" cy="28" r="9" fill="none" stroke="#E5E7EB" stroke-width="3"/><path d="M20 16l3-4 3 4z" fill="#7DD3FC"/>'
  };
  var HINTS = [
    'Most people build passwords from someone or something they love: a child, a pet, a team.',
    'It\'s the pet. And most people add a year that matters to them.',
    'The pet\'s name with a capital letter, the year she came home, then ! because the system asked for a symbol.'
  ];

  /* A focused stage: one step at a time, with a progress bar and a result screen.
     When the result screen is reached, the host gets the class lab-done and a lab:done event,
     so a Learn module can unlock its Next button. */
  function stage(host, opts) {
    var el = document.createElement('section');
    el.className = 'lab-stage';
    var hid = 'st-h-' + Math.random().toString(36).slice(2, 7);
    el.setAttribute('aria-labelledby', hid);
    el.innerHTML = '<div class="st-bar"><span class="st-tag">' + esc(opts.tag || 'Simulation') + '</span><h3 id="' + hid + '" class="st-title">' + esc(opts.title) + '</h3><span class="st-count" aria-live="polite"></span></div>' +
      '<div class="st-prog" aria-hidden="true"><i></i></div><div class="st-body" tabindex="-1"></div><div class="st-foot"><button type="button" class="btn st-next" hidden>Next</button></div>';
    host.appendChild(el);
    var body = el.querySelector('.st-body'), next = el.querySelector('.st-next'), count = el.querySelector('.st-count'), bar = el.querySelector('.st-prog i');
    var i = 0, score = 0, scored = 0, n = opts.steps.length;
    function show() {
      body.innerHTML = '';
      next.hidden = true;
      count.textContent = (i + 1) + ' of ' + n;
      bar.style.width = (i / n * 100) + '%';
      opts.steps[i](body, function (ok, label) {
        if (ok !== null && ok !== undefined) { scored++; if (ok) score++; }
        bar.style.width = ((i + 1) / n * 100) + '%';
        next.textContent = label || (i === n - 1 ? 'See my result' : 'Next');
        next.hidden = false;
      });
    }
    function top() { body.focus({ preventScroll: true }); if (el.getBoundingClientRect().top < 0) el.scrollIntoView({ block: 'start' }); }
    next.addEventListener('click', function () {
      i++;
      if (i < n) show();
      else {
        next.hidden = true;
        count.textContent = 'Done';
        bar.style.width = '100%';
        var res = document.createElement('div');
        res.className = 'st-result' + (score === scored ? ' all' : '');
        res.innerHTML = (scored ? '<p class="st-big"><b>' + score + '</b> of ' + scored + '</p>' : '') + '<div class="st-msg">' + opts.result(score, scored) + '</div><button type="button" class="btn ghost" data-again>Try again</button>';
        body.innerHTML = '';
        body.appendChild(res);
        res.querySelector('[data-again]').addEventListener('click', function () { i = 0; score = 0; scored = 0; show(); top(); });
        host.classList.add('lab-done');
        host.dispatchEvent(new CustomEvent('lab:done', { bubbles: true }));
      }
      top();
    });
    show();
  }

  /* Passwords: read, investigate two made-up people, then a short test */
  function profile(p) {
    return '<div class="gp-profile"><p class="gp-tag">Training example: ' + esc(p.first) + ' is a made-up person</p><div class="gp-who"><span class="gp-av" aria-hidden="true" style="background:' + p.colour + '">' + p.initials + '</span><span><b>' + esc(p.name) + '</b><small>' + esc(p.bio) + '</small></span></div>' +
      '<ul class="gp-posts">' + p.posts.map(function (x, k) {
        return '<li class="gp-post" style="--d:' + (k * 0.35) + 's"><svg viewBox="0 0 48 48" aria-hidden="true">' + ICONS[x.ic] + '</svg><div><p>' + esc(x.text) + '</p><small>' + esc(x.when) + ' · Public</small></div></li>';
      }).join('') + '</ul></div>';
  }
  var JADE = { first: 'Jade', name: 'Jade Fernsby', initials: 'JF', colour: '#9D174D', bio: '@jade.fernsby · Office manager · Southport', posts: POSTS };
  var MARCUS = { first: 'Marcus', name: 'Marcus Bell', initials: 'MB', colour: '#1E40AF', bio: '@marcus.bell · Warehouse supervisor · Leeds', posts: [
    { ic: 'dog', when: '3 February', text: 'Throwback to me and Rex, my first dog, in 1995. Best boy there ever was.' },
    { ic: 'house', when: '21 April', text: 'Back home in Whitby for the weekend. Nothing beats the town you grew up in.' },
    { ic: 'school', when: '9 June', text: 'Brilliant reunion with the class of \'98 from St Anne\'s Primary. Some of you haven\'t aged a day!' },
    { ic: 'cake', when: '4 September', text: 'Poppy\'s first day at big school today. Proud dad.' }
  ] };
  ICONS.house = '<path d="M10 24L24 12l14 12v14H10z" fill="#FDE68A"/><path d="M8 25L24 11l16 14" fill="none" stroke="#B45309" stroke-width="3" stroke-linecap="round" stroke-linejoin="round"/><rect x="20" y="28" width="8" height="10" fill="#B45309"/>';
  ICONS.school = '<rect x="10" y="18" width="28" height="20" fill="#BFDBFE"/><path d="M8 19L24 10l16 9" fill="#1D4ED8"/><rect x="21" y="28" width="6" height="10" fill="#1E3A8A"/><rect x="13" y="22" width="5" height="5" fill="#fff"/><rect x="30" y="22" width="5" height="5" fill="#fff"/>';

  var SECQ = [
    { q: 'What was the name of your first pet?', ok: ['rex'], hints: ['Look for an old photo or a throwback post.', 'His first dog appears in the February post.'] },
    { q: 'In which town did you grow up?', ok: ['whitby'], hints: ['People love posting about going "back home".', 'It\'s in the April post.'] },
    { q: 'What was the name of your primary school?', ok: ['stannes', 'stannesprimary', 'saintannes', 'saintannesprimary', 'stannesprimaryschool'], hints: ['School reunions are a gift to criminals.', 'Check the June post. St Anne\'s is enough.'] }
  ];

  var TEST = [
    { o: ['Password123!', 'Liverpool2026!', 'Lantern-Pebble-Violin8', 'Qwerty!2026'], a: 2, why: 'Three random words are long and unpredictable. The others are on the lists guessing tools try first.' },
    { o: ['Biscuit2019!', 'B1scu1t2019!', 'Biscuit-2019-Dog!', 'Walrus-Copper-Meadow82'], a: 3, why: 'Swapping letters for numbers, or adding more about the dog, doesn\'t help. Anything about you can be found.' },
    { o: ['Summer2026!', 'Summer2026!Summer2026!', 'S#mm3r2026', 'Thimble-Comet-Saddle41'], a: 3, why: 'Repeating a weak password makes it longer, but guessing tools try repeats too.' },
    { o: ['Jade1984!', 'Glacier-Parsnip-Harbour3', '123456789qwe', '!!!!!!!!!!!!!!!'], a: 1, why: 'Names with a birth year, keyboard patterns and one repeated character are all guessed quickly.', q: 'Which is the most secure password?' },
    { q: 'You already have a strong password for your bank. What should you use for your work email?', o: ['The same strong password. It\'s strong, after all.', 'The bank password with a 2 on the end', 'A new strong password, saved in a password manager', 'A strong password written on a note under the keyboard'], a: 2, why: 'If one site is breached, criminals try the same password everywhere else. One password per account, and a password manager remembers them for you.' }
  ];

  function initPasswords(root) {
    var steps = [];
    // 1. Read
    steps.push(function (body, answered) {
      body.innerHTML = '<p class="st-q">How criminals guess passwords</p><div class="gp-facts">' +
        '<div class="gp-fact"><b>1. Lists first</b><span>Their software starts with millions of passwords from old leaks. In leaked data analysed by the NCSC, 123456 was used by over 23 million accounts.</span></div>' +
        '<div class="gp-fact"><b>2. Then you</b><span>Next they try what you love: pets, children, teams, birthdays. A lot of it is on social media for anyone to see.</span></div>' +
        '<div class="gp-fact"><b>3. Then the pattern</b><span>A name, a year, then a symbol at the end. It\'s what most people do when a system asks for a number and a symbol.</span></div></div>' +
        '<p>Now it\'s your turn to think like a criminal. You\'ll look at two public profiles. Everything you need is in the posts.</p>';
      answered(null, 'Start investigating');
    });
    // 2. Jade: guess the password
    steps.push(function (body, answered) {
      var tries = 0, hint = 0;
      body.innerHTML = '<p class="st-q">Investigation 1: guess Jade\'s work password</p><div class="gp-wrap no-gloss">' + profile(JADE) +
        '<div class="gp-login"><div class="gp-screen"><p class="gp-sys">Work account sign-in</p><p class="gp-user">jade.fernsby@your-business.example</p>' +
        '<label for="gp-in">Password</label><div class="gp-row"><input id="gp-in" type="text" autocomplete="off" autocapitalize="off" spellcheck="false" maxlength="40"><button class="btn" type="button" data-gp-try>Try it</button></div>' +
        '<p class="gp-rule">Must include a capital letter, a number and a symbol.</p></div>' +
        '<div class="gp-fb" aria-live="polite" data-gp-fb></div><ol class="gp-hints" data-gp-hints></ol><button class="btn ghost" type="button" data-gp-show hidden>Show me the answer</button></div></div>';
      var input = body.querySelector('#gp-in'), fb = body.querySelector('[data-gp-fb]'), hints = body.querySelector('[data-gp-hints]'), show = body.querySelector('[data-gp-show]'), btn = body.querySelector('[data-gp-try]');
      function addHint() {
        if (hint < HINTS.length) { var li = document.createElement('li'); li.innerHTML = '<b>Hint ' + (hint + 1) + ':</b> ' + esc(HINTS[hint]); hints.appendChild(li); hint++; }
        if (hint === HINTS.length) show.hidden = false;
      }
      function solved(byHand) {
        input.disabled = true; btn.disabled = true; show.hidden = true;
        body.querySelector('.gp-screen').classList.add('open');
        fb.className = 'gp-fb ok';
        fb.innerHTML = '<p><b>' + (byHand ? 'Access granted in ' + tries + (tries === 1 ? ' guess.' : ' guesses.') : 'The password was Biscuit2019!') + '</b></p><p>It met every rule the system asked for, and it was still weak. A criminal\'s software would try every name and year from those posts in well under a second.</p>';
        answered(byHand ? true : false, 'Next investigation');
      }
      function attempt() {
        var v = input.value.trim(); if (!v) return;
        tries++;
        var n = v.toLowerCase().replace(/[^a-z0-9]/g, '');
        if (n === 'biscuit2019') return solved(true);
        var msg = /biscuit/.test(n) ? 'You\'ve found the name! Most people add a number to it. Which year goes with Biscuit?'
          : /alfie/.test(n) && /2019/.test(n) ? 'Children\'s names are very common, and that\'s the right year. But it isn\'t Alfie.'
          : /alfie/.test(n) ? 'Good thinking: children\'s names are very common. Not this time, though.'
          : /2019/.test(n) ? 'Right year. Now, what does it go with?'
          : /harbour|town/.test(n) ? 'Football teams are a classic choice. Close, but not this one.'
          : 'Look at the posts again: names and years are the usual ingredients.';
        fb.className = 'gp-fb no';
        fb.innerHTML = '<p><b>Access denied.</b> ' + esc(msg) + '</p>';
        addHint();
        input.select();
      }
      btn.addEventListener('click', attempt);
      input.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); attempt(); } });
      show.addEventListener('click', function () { solved(false); });
    });
    // 3. Marcus: answer the security questions
    steps.push(function (body, answered) {
      body.innerHTML = '<p class="st-q">Investigation 2: reset Marcus\'s password</p><p>Marcus has a strong password. But his account lets anyone reset it by answering three security questions. Can you get in?</p><div class="gp-wrap no-gloss">' + profile(MARCUS) +
        '<div class="gp-login"><div class="gp-screen"><p class="gp-sys">Forgotten your password?</p><p class="gp-user">marcus.bell@your-business.example</p>' +
        SECQ.map(function (s, k) {
          return '<div class="sq" data-k="' + k + '"><label for="sq' + k + '">' + esc(s.q) + '</label><div class="gp-row"><input id="sq' + k + '" type="text" autocomplete="off" spellcheck="false" maxlength="40"><button class="btn ghost" type="button" data-sq-try>Check</button></div><p class="sq-fb" aria-live="polite"></p></div>';
        }).join('') + '</div><div class="gp-fb" aria-live="polite" data-sq-done></div></div></div>';
      var solved = 0, helped = false;
      body.querySelectorAll('.sq').forEach(function (row) {
        var k = Number(row.dataset.k), s = SECQ[k], input = row.querySelector('input'), b = row.querySelector('[data-sq-try]'), out = row.querySelector('.sq-fb'), miss = 0;
        function check() {
          var n = input.value.toLowerCase().replace(/[^a-z]/g, '');
          if (!n) return;
          if (s.ok.indexOf(n) >= 0) {
            input.disabled = true; b.disabled = true; row.classList.add('ok');
            out.innerHTML = '<b>Correct.</b>';
            if (++solved === SECQ.length) finish();
          } else {
            out.innerHTML = '<b>Not quite.</b> ' + esc(s.hints[Math.min(miss, s.hints.length - 1)]);
            if (miss >= 1) helped = true;
            miss++;
          }
        }
        b.addEventListener('click', check);
        input.addEventListener('keydown', function (e) { if (e.key === 'Enter') { e.preventDefault(); check(); } });
      });
      function finish() {
        body.querySelector('.gp-screen').classList.add('open');
        var d = body.querySelector('[data-sq-done]');
        d.className = 'gp-fb ok';
        d.innerHTML = '<p><b>Password reset. You\'re in Marcus\'s account.</b></p><p>His strong password didn\'t matter: the answers to his security questions were public. Treat them like passwords. Use made-up answers and keep them in a password manager.</p>';
        answered(!helped, 'Start the test');
      }
    });
    // 4. Test: which is the most secure?
    TEST.forEach(function (t, k) {
      steps.push(function (body, answered) {
        body.innerHTML = '<p class="st-q">Test ' + (k + 1) + ' of ' + TEST.length + ': ' + esc(t.q || 'Which is the most secure password?') + '</p>';
        var opts = t.o;
        choices(body, opts, t.a, function () { return '<p>' + esc(t.why) + '</p>'; }, function (ok) { answered(ok); });
        if (!t.q) body.querySelector('.g-options').classList.add('pw-opts');
      });
    });
    stage(root, {
      tag: 'Simulation',
      title: 'Think like a criminal',
      steps: steps,
      result: function (r, n) {
        return '<p>' + (r === n ? 'Perfect. You think like a criminal, so you can stay ahead of one.' : 'Well done for getting through it. Here\'s what the safest answers had in common.') + '</p>' +
          '<ul class="st-why"><li><b>Long and random.</b> Three or more random words, joined with hyphens and a number, like Lantern-Pebble-Violin8.</li><li><b>Nothing about you.</b> No pets, children, teams, towns or years. Jade and Marcus showed how easy those are to find.</li><li><b>One per account.</b> A password manager remembers them, including made-up answers to security questions.</li><li><b>A second lock.</b> Turn on 2-step verification so a guessed password isn\'t enough.</li></ul>';
      }
    });
  }

  /* 2. Suspicious attachment */
  var MAILS = [
    { from: 'QuickPay Billing', addr: 'accounts@quickpay-billing.example', subject: 'Overdue invoice INV-20419: payment required today', body: '<p>Dear customer,</p><p>Please find attached your overdue invoice. To avoid a late fee, review it and arrange payment today.</p><p>Accounts Team</p>', file: 'Invoice_INV-20419.pdf', full: 'Invoice_INV-20419.pdf.exe', type: 'Application (a program that runs on your computer)', note: 'Your business has never used QuickPay Billing.', right: 2,
      why: ['<p><b>If you had opened it:</b> the file is a program, not a PDF. Running it could install software that lets a criminal into your computer or locks your files.</p>', '<p>Checking is never wrong, but here you don\'t even need to: you have never dealt with this company. Report it and delete it.</p>', '<p><b>Right.</b> Unknown sender, pressure to act today, and a file that ends in .exe. Report it to IT or forward it to report@phishing.gov.uk, then delete it.</p>'],
      signs: ['The full name ends in <b>.pdf.exe</b>. The .pdf part is a disguise.', 'A company you have <b>never used</b>.', '<b>Pressure:</b> "payment required today" and a late fee.'] },
    { from: 'Mark Ellis, Ellis Supplies', addr: 'mark@ellis-supplies.example', subject: 'Remittance advice December', body: '<p>Hi,</p><p>Remittance advice attached for your records. When it opens, click <b>Enable content</b> so it displays properly.</p><p>Thanks, Mark</p>', file: 'Remittance_Dec.docm', full: 'Remittance_Dec.docm', type: 'Word document with macros (small programs inside the file)', note: 'Ellis Supplies is a real supplier you use, and this is Mark\'s usual address. You weren\'t expecting this.', right: 1,
      why: ['<p><b>If you had opened it and clicked Enable content:</b> the macros inside would run. This is a common way criminals install harmful software, often from a real supplier\'s email account that has been taken over.</p>', '<p><b>Right.</b> A known sender can still be a hacked account. Call Mark on the number you already have, not one in the email, and ask if he sent it. Never click Enable content on a file you weren\'t expecting.</p>', '<p>Reporting is a good instinct, but this sender is real and the email might be genuine. Calling Mark on a number you already have tells you for sure, and if his account has been hacked he needs to know.</p>'],
      signs: ['The name ends in <b>.docm</b>: the m means it contains macros.', 'It asks you to <b>Enable content</b>.', '<b>Unexpected</b>, even though the sender is real.'] },
    { from: 'Priya Shah (Office Manager)', addr: 'priya.shah@your-business.example', subject: 'Re: January rota', body: '<p>Hi, here is the January rota you asked me for this morning.</p><p>Priya</p>', file: 'Rota_January.pdf', full: 'Rota_January.pdf', type: 'PDF document', note: 'You asked Priya for the rota in person this morning. Her address is the usual one.', right: 0,
      why: ['<p><b>Right.</b> You asked for it, it comes from the person you asked, from her usual address, and the file is a plain PDF. Checking everything is good, but so is getting on with your day.</p>', '<p>Not wrong, but not needed. You asked Priya for this yourself a few hours ago. Saving checks for unexpected files keeps them meaningful.</p>', '<p>Reporting genuine emails wears out the people who check them. This is the rota you asked for, from the person you asked.</p>'],
      signs: ['<b>You expected it.</b> You asked for it this morning.', 'Usual sender, plain <b>.pdf</b>, nothing to enable.', 'It asks for <b>nothing</b>.'] }
  ];
  function initAttachment(root) {
    stage(root, {
      title: 'Your inbox',
      steps: MAILS.map(function (m, n) {
        return function (body, answered) {
          var tipId = 'at-full' + n;
          body.innerHTML = '<div class="sc mailx"><div class="mail-head"><p><span class="k">From</span> ' + esc(m.from) + ' &lt;' + esc(m.addr) + '&gt;</p><p><span class="k">Subject</span> ' + esc(m.subject) + '</p></div>' +
            '<div class="mail-body">' + m.body + '<p><button type="button" class="att" aria-describedby="' + tipId + '" aria-expanded="false"><span class="att-ic" aria-hidden="true"></span><span class="att-name">' + esc(m.full !== m.file ? m.file + '…' : m.file) + '</span></button></p>' +
            '<p class="att-full" id="' + tipId + '" hidden>Full file name: <b>' + esc(m.full) + '</b><br>Type: ' + esc(m.type) + '</p></div>' +
            '<p class="sc-note">' + esc(m.note) + '</p></div><p class="st-q">What do you do?</p>';
          var att = body.querySelector('.att'), full = body.querySelector('.att-full');
          var show = function (on) { full.hidden = !on; att.setAttribute('aria-expanded', on ? 'true' : 'false'); };
          att.addEventListener('mouseenter', function () { show(true); });
          att.addEventListener('focus', function () { show(true); });
          att.addEventListener('click', function () { show(full.hidden); });
          choices(body, ['Open the attachment', 'Contact the sender using details I already have', 'Report it and delete it'], m.right, function (i) {
            return m.why[i] + '<p><b>What to notice:</b></p><ul>' + m.signs.map(function (x) { return '<li>' + x + '</li>'; }).join('') + '</ul>';
          }, answered);
        };
      }),
      result: function (r, n) { return r === n ? 'Three for three. You check the full file name and you know when a file is fine.' : 'The habit: look at the full file name, and never click Enable content on a file you weren\'t expecting.'; }
    });
  }

  /* 3. App permissions */
  var APPS = [
    { name: 'Calendar Sync', by: 'Added by your IT team', used: 'Used today', perms: 'See your calendar', keep: true, why: 'Approved by IT, does one job and only sees your calendar.' },
    { name: 'PDF Converter Pro', by: 'Unverified publisher', used: 'Last used 4 months ago', perms: 'Read, send and delete all your email. Keep access when you\'re not using it.', keep: false, why: 'A file converter has no reason to send or delete your email, and you stopped using it months ago.' },
    { name: 'Team Rota', by: 'Added by your IT team', used: 'Used this week', perms: 'See your name and email address', keep: true, why: 'Approved, in use, and it only knows who you are.' },
    { name: 'Free Gift Card Checker', by: 'Unverified publisher', used: 'Last used 1 year ago', perms: 'Read all your files. Read your contacts.', keep: false, why: 'Unverified, unused and with access to all your files and contacts. Classic consent phishing.' },
    { name: 'Meeting Notes AI', by: 'Unverified publisher', used: 'Used yesterday', perms: 'Read all your email and files', keep: false, why: 'You may find it useful, but an unapproved AI tool reading all email and files can leak business data. Remove it and ask IT for an approved option.' }
  ];
  function initApps(root) {
    stage(root, {
      title: 'Your work account',
      steps: [
        function (body, answered) {
          body.innerHTML = '<p class="st-q">Part 1: the request</p>' + '<div class="sc mailx"><div class="mail-head"><p><span class="k">From</span> Docs Team &lt;share@quickdocs-share.example&gt;</p><p><span class="k">Subject</span> Jo shared "Q1 budget" with you</p></div><div class="mail-body"><p>Jo shared a document with you. Click below to view it.</p><p><span class="fake-btn" aria-hidden="true">View document</span></p></div><p class="sc-note">You click View document. No password is asked for. Instead, this appears:</p></div>' +
      '<div class="consent" role="group" aria-labelledby="h-consent"><p class="consent-app"><span class="consent-logo" aria-hidden="true">QD</span><span><b id="h-consent">QuickDocs Viewer</b><br><small>Unverified publisher</small></span></p>' +
      '<p>QuickDocs Viewer wants permission to:</p><ul class="consent-list"><li>Read, send and delete all your email</li><li>See and edit all your files</li><li>Keep access even when you\'re not using it</li></ul>' +
      '<div class="consent-btns"><span class="fake-btn ghost" aria-hidden="true">Cancel</span><span class="fake-btn" aria-hidden="true">Allow</span></div></div>' +
      '<p class="lab-q">What do you do?</p>';
          choices(body, ['Click Allow. It\'s only to read one document.', 'Click Cancel, then ask Jo or IT about it', 'Click Allow now and remove it later'], 1, function (i) {
      return [
        '<p><b>What just happened:</b> you gave a criminal\'s app access to all your email and files, without ever sharing your password. Changing your password won\'t stop it, and two-step sign-in (MFA, multi-factor authentication) won\'t either. It stays until someone removes it.</p>',
        '<p><b>Right.</b> A document viewer has no reason to send and delete your email. Cancel, then check with Jo using a way you already know, and tell IT.</p>',
        '<p>"Later" is too late. The moment you click Allow, the app can copy your email and files, and send messages as you. It takes seconds.</p>'
      ][i] + '<p><b>What to notice:</b></p><ul><li>An <b>unverified</b> publisher.</li><li>Permissions far bigger than the job: <b>send and delete</b> email to view one file.</li><li><b>Keep access</b> when you\'re not using it.</li></ul>';
    }, answered);
        },
        function (body, answered) {
          body.innerHTML = '<p class="st-q">Part 2: clean up your connected apps</p><p>Most work accounts have a page listing the apps you\'ve allowed. Here is yours. Decide which to keep and which to remove.</p>' +
      '<ul class="apps no-gloss">' + APPS.map(function (a, i) {
        return '<li class="app" data-i="' + i + '"><div class="app-info"><b>' + esc(a.name) + '</b><small>' + esc(a.by) + ' · ' + esc(a.used) + '</small><span>Can: ' + esc(a.perms) + '</span></div>' +
          '<fieldset class="app-pick"><legend class="vh">' + esc(a.name) + '</legend><label><input type="radio" name="app' + i + '" value="keep"> Keep</label><label><input type="radio" name="app' + i + '" value="remove"> Remove</label></fieldset><p class="app-why" hidden></p></li>';
      }).join('') + '</ul><div class="actions"><button class="btn" type="button" data-apps-check>Check my choices</button></div><p class="lab-score" role="status" data-apps-score></p>';
          var btn = body.querySelector('[data-apps-check]');
          btn.addEventListener('click', function () {
      var right = 0, missing = 0;
      APPS.forEach(function (a, i) {
        var li = body.querySelector('.app[data-i="' + i + '"]');
        var v = (li.querySelector('input:checked') || {}).value;
        if (!v) { missing++; return; }
        var ok = (v === 'keep') === a.keep;
        if (ok) right++;
        li.className = 'app ' + (ok ? 'is-right' : 'is-wrong');
        var why = li.querySelector('.app-why');
        why.hidden = false;
        why.innerHTML = '<b>' + (a.keep ? 'Keep.' : 'Remove.') + '</b> ' + esc(a.why);
      });
      var out = body.querySelector('[data-apps-score]');
      if (!missing) { btn.disabled = true; body.querySelectorAll('input').forEach(function (x) { x.disabled = true; }); answered(right === APPS.length); }
      out.textContent = missing ? 'Choose Keep or Remove for every app first (' + missing + ' left).' : right + ' of ' + APPS.length + ' right. In real life, check this list every few months: search your account settings for "connected apps" or "app permissions", or ask IT.';
          });
        }
      ],
      result: function (r, n) { return r === n ? 'You stopped the request and cleaned up every app correctly.' : 'Remember: an app that wants far more than its job needs gets Cancel, and old apps you no longer use get removed.'; }
    });
  }

  var map = { passwords: initPasswords, attachment: initAttachment, apps: initApps };
  document.querySelectorAll('[data-lab]').forEach(function (el) { var f = map[el.dataset.lab]; if (f) f(el); });
})();
