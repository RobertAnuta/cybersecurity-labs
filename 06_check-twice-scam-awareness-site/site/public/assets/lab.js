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

  /* 1. Password strength */
  var COMMON = ['123456', '123456789', 'password', 'password1', 'qwerty', 'qwerty123', '111111', '12345678', 'abc123', 'iloveyou', 'admin', 'welcome', 'welcome1', 'letmein', 'monkey', 'dragon', 'football', 'liverpool', 'arsenal', 'chelsea', 'manutd', 'sunshine', 'princess', 'baseball', 'shadow', 'master', 'superman', 'trustno1', 'starwars', 'passw0rd', 'p@ssw0rd', 'changeme', 'summer', 'winter', 'spring', 'autumn', 'london', 'england'];
  var WORDS = ['kettle', 'orbit', 'marmalade', 'tulip', 'gravel', 'anchor', 'violin', 'pebble', 'lantern', 'walrus', 'copper', 'meadow', 'biscuit', 'canyon', 'saddle', 'puffin', 'oyster', 'thimble', 'glacier', 'parsnip', 'harbour', 'comet', 'velvet', 'tractor'];

  function grade(pw) {
    var low = pw.toLowerCase();
    var bare = low.replace(/[^a-z]/g, '');
    var words = pw.split(/[\s\-_.,+]+|(?=[A-Z][a-z])/).filter(function (w) { return /^[a-zA-Z]{3,}$/.test(w); });
    var c = {
      len: pw.length >= 15,
      common: pw.length > 0 && COMMON.indexOf(low) < 0 && COMMON.indexOf(bare) < 0 && !COMMON.some(function (w) { return w.length > 5 && low.indexOf(w) === 0; }),
      pattern: pw.length > 0 && !/^[A-Za-z]+[0-9]{1,4}[^A-Za-z0-9]{0,3}$/.test(pw) && !/^(.)\1+$/.test(pw),
      words: words.length >= 3
    };
    var pool = (/[a-z]/.test(pw) ? 26 : 0) + (/[A-Z]/.test(pw) ? 26 : 0) + (/[0-9]/.test(pw) ? 10 : 0) + (/[^A-Za-z0-9]/.test(pw) ? 20 : 0);
    var bits = pw.length * Math.log2(Math.max(pool, 1));
    if (c.words) bits = Math.max(bits, words.length * 11 + 10);
    if (!c.common || !c.pattern) bits = Math.min(bits, 20);
    var level = bits < 28 ? 0 : bits < 45 ? 1 : bits < 60 ? 2 : 3;
    if (level > 1 && !c.len && !c.words) level = 1;
    return { c: c, level: level };
  }
  var LEVELS = [
    ['Very weak', 'A criminal\'s software would probably guess this in seconds.'],
    ['Weak', 'Better, but this is the kind of pattern guessing tools try early.'],
    ['Good', 'This would take a long time to guess. Make it a little longer to be safe.'],
    ['Strong', 'Long and unpredictable. Now store it in a password manager and use it in one place only.']
  ];
  var TIPS = {
    common: 'This is on the lists criminals try first. Avoid names of teams, seasons, places and pets.',
    pattern: 'A word, then numbers, then a symbol is exactly what guessing tools try next. Summer2026! is weak for this reason.',
    len: 'Length matters most. Aim for at least 15 characters.',
    words: 'An easy way to get length: three random words, like kettle orbit marmalade.'
  };

  function initPassword(root) {
    var input = root.querySelector('#pw');
    var fill = root.querySelector('[data-pw-fill]');
    var lvl = root.querySelector('[data-pw-level]');
    var tip = root.querySelector('[data-pw-tip]');
    function update() {
      var pw = input.value;
      if (!pw) { fill.style.width = '0'; fill.className = ''; lvl.textContent = 'Start typing to see the result.'; tip.textContent = ''; root.querySelectorAll('[data-check]').forEach(function (li) { li.className = ''; }); return; }
      var g = grade(pw);
      fill.style.width = (25 + g.level * 25) + '%';
      fill.className = 'l' + g.level;
      lvl.innerHTML = '<b>' + LEVELS[g.level][0] + ':</b> ' + LEVELS[g.level][1];
      root.querySelectorAll('[data-check]').forEach(function (li) { li.className = g.c[li.dataset.check] ? 'ok' : 'no'; });
      var miss = ['common', 'pattern', 'len', 'words'].filter(function (k) { return !g.c[k]; })[0];
      tip.textContent = miss ? TIPS[miss] : 'Nice. One more thing: never reuse it on another site.';
    }
    input.addEventListener('input', update);
    root.querySelector('[data-pw-idea]').addEventListener('click', function () {
      var w = WORDS.slice().sort(function () { return Math.random() - 0.5; }).slice(0, 3);
      input.value = w.join(' ');
      update();
      input.focus();
    });
  }

  var PAIRS = [
    ['P@ssw0rd!', 'kettle orbit marmalade', 1, 'Swapping letters for symbols (a to @, o to 0) is one of the first tricks guessing tools try. Three random words are longer and far harder to guess.'],
    ['Liverpool1892', 'tulip gravel anchor sky', 1, 'A football club and a year someone could find out about you are guessed quickly. Four random words win easily.'],
    ['Biscuit2019 (the dog\'s name and the year you got her)', 'walrus copper meadow', 1, 'Pets, children, birthdays and years appear on social media. Criminals use them. Random words are not about you, so they can\'t be looked up.']
  ];
  function initPwQuiz(root) {
    var box = root.querySelector('[data-pwq]');
    var score = root.querySelector('[data-pwq-score]');
    var right = 0, done = 0;
    PAIRS.forEach(function (p, n) {
      var item = document.createElement('div');
      item.className = 'pwq-item';
      item.innerHTML = '<p class="pwq-n">Pair ' + (n + 1) + ' of ' + PAIRS.length + '</p>';
      box.appendChild(item);
      choices(item, [p[0], p[1]], p[2], function () { return '<p>' + esc(p[3]) + '</p>'; }, function (ok) {
        done++; if (ok) right++;
        if (done === PAIRS.length) score.textContent = 'You picked the stronger password ' + right + ' of ' + PAIRS.length + ' times.';
      });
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
    var right = 0, done = 0;
    MAILS.forEach(function (m, n) {
      var card = document.createElement('section');
      card.className = 'card lab-card';
      card.setAttribute('aria-labelledby', 'h-at' + n);
      var tipId = 'at-full' + n;
      card.innerHTML = '<h2 id="h-at' + n + '">Email ' + (n + 1) + ' of ' + MAILS.length + '</h2>' +
        '<div class="sc mailx"><div class="mail-head"><p><span class="k">From</span> ' + esc(m.from) + ' &lt;' + esc(m.addr) + '&gt;</p><p><span class="k">Subject</span> ' + esc(m.subject) + '</p></div>' +
        '<div class="mail-body">' + m.body + '<p><button type="button" class="att" aria-describedby="' + tipId + '" aria-expanded="false"><span class="att-ic" aria-hidden="true"></span><span class="att-name">' + esc(m.file.length > 18 && m.full !== m.file ? m.file + '…' : m.file) + '</span></button></p>' +
        '<p class="att-full" id="' + tipId + '" hidden>Full file name: <b>' + esc(m.full) + '</b><br>Type: ' + esc(m.type) + '</p></div>' +
        '<p class="sc-note">' + esc(m.note) + '</p></div>' +
        '<p class="lab-q">What do you do?</p>';
      root.appendChild(card);
      var att = card.querySelector('.att');
      var full = card.querySelector('.att-full');
      var show = function (on) { full.hidden = !on; att.setAttribute('aria-expanded', on ? 'true' : 'false'); };
      att.addEventListener('mouseenter', function () { show(true); });
      att.addEventListener('focus', function () { show(true); });
      att.addEventListener('click', function () { show(full.hidden); });
      choices(card, ['Open the attachment', 'Contact the sender using details I already have', 'Report it and delete it'], m.right, function (i) {
        return m.why[i] + '<p><b>What to notice:</b></p><ul>' + m.signs.map(function (s) { return '<li>' + s + '</li>'; }).join('') + '</ul>';
      }, function (ok) {
        done++; if (ok) right++;
        if (done === MAILS.length) {
          var end = document.createElement('p');
          end.className = 'lab-score';
          end.setAttribute('role', 'status');
          end.textContent = 'You made the best call on ' + right + ' of ' + MAILS.length + ' emails.';
          root.appendChild(end);
        }
      });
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
    var p1 = document.createElement('section');
    p1.className = 'card lab-card';
    p1.setAttribute('aria-labelledby', 'h-ap1');
    p1.innerHTML = '<h2 id="h-ap1">Part 1: the request</h2>' +
      '<div class="sc mailx"><div class="mail-head"><p><span class="k">From</span> Docs Team &lt;share@quickdocs-share.example&gt;</p><p><span class="k">Subject</span> Jo shared "Q1 budget" with you</p></div><div class="mail-body"><p>Jo shared a document with you. Click below to view it.</p><p><span class="fake-btn" aria-hidden="true">View document</span></p></div><p class="sc-note">You click View document. No password is asked for. Instead, this appears:</p></div>' +
      '<div class="consent" role="group" aria-labelledby="h-consent"><p class="consent-app"><span class="consent-logo" aria-hidden="true">QD</span><span><b id="h-consent">QuickDocs Viewer</b><br><small>Unverified publisher</small></span></p>' +
      '<p>QuickDocs Viewer wants permission to:</p><ul class="consent-list"><li>Read, send and delete all your email</li><li>See and edit all your files</li><li>Keep access even when you\'re not using it</li></ul>' +
      '<div class="consent-btns"><span class="fake-btn ghost" aria-hidden="true">Cancel</span><span class="fake-btn" aria-hidden="true">Allow</span></div></div>' +
      '<p class="lab-q">What do you do?</p>';
    root.appendChild(p1);
    choices(p1, ['Click Allow. It\'s only to read one document.', 'Click Cancel, then ask Jo or IT about it', 'Click Allow now and remove it later'], 1, function (i) {
      return [
        '<p><b>What just happened:</b> you gave a criminal\'s app access to all your email and files, without ever sharing your password. Changing your password won\'t stop it, and two-step sign-in (MFA, multi-factor authentication) won\'t either. It stays until someone removes it.</p>',
        '<p><b>Right.</b> A document viewer has no reason to send and delete your email. Cancel, then check with Jo using a way you already know, and tell IT.</p>',
        '<p>"Later" is too late. The moment you click Allow, the app can copy your email and files, and send messages as you. It takes seconds.</p>'
      ][i] + '<p><b>What to notice:</b></p><ul><li>An <b>unverified</b> publisher.</li><li>Permissions far bigger than the job: <b>send and delete</b> email to view one file.</li><li><b>Keep access</b> when you\'re not using it.</li></ul>';
    }, function () { p2.hidden = false; });

    var p2 = document.createElement('section');
    p2.className = 'card lab-card';
    p2.hidden = true;
    p2.setAttribute('aria-labelledby', 'h-ap2');
    p2.innerHTML = '<h2 id="h-ap2">Part 2: clean up your connected apps</h2><p>Most work accounts have a page listing the apps you\'ve allowed. Here is yours. Decide which to keep and which to remove.</p>' +
      '<ul class="apps no-gloss">' + APPS.map(function (a, i) {
        return '<li class="app" data-i="' + i + '"><div class="app-info"><b>' + esc(a.name) + '</b><small>' + esc(a.by) + ' · ' + esc(a.used) + '</small><span>Can: ' + esc(a.perms) + '</span></div>' +
          '<fieldset class="app-pick"><legend class="vh">' + esc(a.name) + '</legend><label><input type="radio" name="app' + i + '" value="keep"> Keep</label><label><input type="radio" name="app' + i + '" value="remove"> Remove</label></fieldset><p class="app-why" hidden></p></li>';
      }).join('') + '</ul><div class="actions"><button class="btn" type="button" data-apps-check>Check my choices</button></div><p class="lab-score" role="status" data-apps-score></p>';
    root.appendChild(p2);
    p2.querySelector('[data-apps-check]').addEventListener('click', function () {
      var right = 0, missing = 0;
      APPS.forEach(function (a, i) {
        var li = p2.querySelector('.app[data-i="' + i + '"]');
        var v = (li.querySelector('input:checked') || {}).value;
        if (!v) { missing++; return; }
        var ok = (v === 'keep') === a.keep;
        if (ok) right++;
        li.className = 'app ' + (ok ? 'is-right' : 'is-wrong');
        var why = li.querySelector('.app-why');
        why.hidden = false;
        why.innerHTML = '<b>' + (a.keep ? 'Keep.' : 'Remove.') + '</b> ' + esc(a.why);
      });
      var out = p2.querySelector('[data-apps-score]');
      out.textContent = missing ? 'Choose Keep or Remove for every app first (' + missing + ' left).' : right + ' of ' + APPS.length + ' right. In real life, check this list every few months: search your account settings for "connected apps" or "app permissions", or ask IT.';
    });
  }

  var map = { password: initPassword, 'pw-quiz': initPwQuiz, attachment: initAttachment, apps: initApps };
  document.querySelectorAll('[data-lab]').forEach(function (el) { var f = map[el.dataset.lab]; if (f) f(el); });
})();
