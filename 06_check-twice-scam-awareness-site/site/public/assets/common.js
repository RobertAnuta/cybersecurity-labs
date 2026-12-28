document.documentElement.classList.add('js');
// Small screens: the Menu button shows and hides the page links.
(function () {
  const btn = document.querySelector('.menu-btn');
  const list = document.getElementById('nav-links');
  if (!btn || !list) return;
  btn.hidden = false;
  const set = (open) => { btn.setAttribute('aria-expanded', String(open)); list.classList.toggle('open', open); };
  btn.addEventListener('click', () => set(btn.getAttribute('aria-expanded') !== 'true'));
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape' && btn.getAttribute('aria-expanded') === 'true') { set(false); btn.focus(); } });
})();

// Shared behaviour: copy buttons, share buttons, print buttons.
(() => {
  const flash = (btn, label) => {
    const old = btn.dataset.label || btn.innerHTML;
    btn.dataset.label = old;
    btn.textContent = label;
    setTimeout(() => { btn.innerHTML = old; delete btn.dataset.label; }, 1800);
  };

  const copyText = async (value) => {
    if (navigator.clipboard && window.isSecureContext) {
      await navigator.clipboard.writeText(value);
      return true;
    }
    return false;
  };

  document.addEventListener('click', async (e) => {
    const copy = e.target.closest('[data-copy]');
    if (copy) {
      try {
        flash(copy, (await copyText(copy.dataset.copy)) ? 'Copied' : 'Copy not allowed');
      } catch {
        flash(copy, 'Copy not allowed');
      }
      return;
    }

    const share = e.target.closest('[data-share]');
    if (share) {
      const url = new URL(share.dataset.shareUrl || '../report/', location.href).href;
      const data = { title: share.dataset.shareTitle || document.title, text: share.dataset.shareText || '', url };
      if (navigator.share) {
        try { await navigator.share(data); } catch { /* person closed the share sheet */ }
        return;
      }
      try {
        flash(share, (await copyText(url)) ? 'Link copied' : 'Copy the address bar link');
      } catch {
        flash(share, 'Copy the address bar link');
      }
      return;
    }

    if (e.target.closest('[data-print]')) window.print();
  });
})();


// Spot illustrations: play two calm cycles when they come into view, and again on hover.
(function () {
  const spots = document.querySelectorAll('.spot');
  if (!spots.length) return;
  const play = (el) => { el.classList.remove('play'); void el.offsetWidth; el.classList.add('play'); };
  if ('IntersectionObserver' in window) {
    const io = new IntersectionObserver((entries) => entries.forEach((e) => { if (e.isIntersecting) { play(e.target); io.unobserve(e.target); } }), { threshold: 0.6 });
    spots.forEach((s) => io.observe(s));
  }
  spots.forEach((s) => { const host = s.closest('a,.card') || s; host.addEventListener('mouseenter', () => play(s)); });
})();


// 'No cookies' note in the footer, with the cookie monster.
(function () {
  // The no-cookies note sits quietly in the footer instead of a pop-up: there is nothing to accept.
  const foot = document.querySelector('footer .foot');
  if (!foot || foot.querySelector('.nocookie-foot')) return;
  const note = document.createElement('div');
  note.className = 'nocookie-foot';
  note.innerHTML = '<span class="spot nc-art"><svg class="sp cm" viewBox="0 0 120 96" aria-hidden="true"><circle class="b" cx="60" cy="48" r="44"/><ellipse class="f" cx="60" cy="88" rx="40" ry="4"/><ellipse class="o" cx="92" cy="80" rx="22" ry="6"/><ellipse class="k" cx="92" cy="79" rx="13" ry="3"/><circle class="a" cx="85" cy="78" r="1.6"/><circle class="a" cx="97" cy="80" r="1.3"/><circle class="a" cx="102" cy="77" r="1.1"/><g class="cm-body"><path class="a" d="M34 24l-4-12 10 7zM62 22l6-11 1 12z"/><path class="o" d="M48 18c-18 0-28 14-28 32 0 20 12 34 30 34s28-14 28-32c0-20-12-34-30-34z"/><circle class="cm-eye-w" cx="50" cy="40" r="11"/><g class="cm-eye"><circle class="c" cx="52" cy="41" r="6"/><circle class="dk" cx="53" cy="41" r="2.6"/></g><path class="k" d="M40 60c6 6 14 6 20 0"/><path class="cm-tooth" d="M47 62.5l3 4 3-4z"/><circle class="a" cx="34" cy="70" r="1.5"/><circle class="a" cx="62" cy="72" r="1.3"/><g class="cm-arm"><path class="k" d="M70 58c6 2 8 8 4 12"/></g><path class="k" d="M24 58c-6 2-7 8-3 11"/></g><g class="cm-puff"><circle class="cm-p" cx="22" cy="40" r="6"/><circle class="cm-p" cx="14" cy="32" r="4"/><circle class="cm-p" cx="10" cy="24" r="2.5"/></g></svg></span>' +
    '<p><b>No cookies here. Our monster ate them all.</b> We don\'t use tracking or advertising cookies, so there is nothing to accept.</p>';
  foot.appendChild(note);
})();

// Email scenes: turn the simple From/Subject block into a realistic, generic email reader
// (toolbar, sender avatar, address, time). Not a copy of any real email product.
(function () {
  const ICONS = {
    back: 'M15 6l-6 6 6 6', reply: 'M10 8L5 12l5 4M5 12h9a5 5 0 0 1 5 5', fwd: 'M14 8l5 4-5 4M19 12h-9a5 5 0 0 0-5 5',
    bin: 'M5 7h14M10 7V5h4v2M7 7l1 12h8l1-12', more: 'M12 6h.01M12 12h.01M12 18h.01', star: 'M12 4l2.4 5 5.6.6-4.2 3.8 1.2 5.6L12 16.2 7 19l1.2-5.6L4 9.6 9.6 9z',
  };
  const icon = (d) => `<svg viewBox="0 0 24 24" aria-hidden="true"><path d="${d}" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg>`;
  const esc = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
  const hue = (s) => [...s].reduce((h, c) => (h * 31 + c.charCodeAt(0)) % 360, 7);

  function enhance(box) {
    if (box.dataset.mx) return;
    const head = box.querySelector('.mail-head');
    if (!head) return;
    box.dataset.mx = '1';
    const rows = {};
    head.querySelectorAll('p').forEach((p) => {
      const k = p.querySelector('.k');
      if (!k) return;
      rows[k.textContent.trim().toLowerCase()] = p.textContent.slice(k.textContent.length).trim();
    });
    // Not an email (a system notice or a settings screen): show it as a notification, with no subject line.
    if (!rows.subject) {
      const src = rows.from || rows.notice || 'Notification';
      const msg = rows.message || (rows.from ? rows.notice : '') || '';
      box.classList.add('is-ntf');
      head.classList.add('nt-head');
      head.innerHTML = `<div class="nt"><span class="nt-ic" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M6 16V11a6 6 0 1 1 12 0v5l2 2H4zM10 20a2 2 0 0 0 4 0" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></span><div class="nt-t"><p class="nt-src">${esc(src)} <span class="mx-tag">Training example</span></p>${msg ? `<p class="nt-msg">${esc(msg)}</p>` : ''}</div></div>`;
      box.querySelector('.mail-body')?.classList.add('ctx');
      return;
    }
    const from = rows.from || '';
    const m = from.match(/^(.*?)\s*<([^>]+)>\s*$/);
    const name = (m ? m[1] : from).replace(/^"|"$/g, '').trim() || 'Unknown sender';
    const addr = m ? m[2] : '';
    const initials = name.replace(/[^A-Za-z ]/g, '').split(/\s+/).filter(Boolean).slice(0, 2).map((w) => w[0].toUpperCase()).join('') || '?';
    const extra = Object.entries(rows).filter(([k]) => !['from', 'subject'].includes(k))
      .map(([k, v]) => `<p class="mx-extra"><span>${esc(k.charAt(0).toUpperCase() + k.slice(1))}</span> ${esc(v)}</p>`).join('');
    head.classList.add('mx-head');
    head.innerHTML = `
      <div class="mx-bar" aria-hidden="true">${icon(ICONS.back)}${icon(ICONS.bin)}<span class="mx-sp"></span>${icon(ICONS.reply)}${icon(ICONS.fwd)}${icon(ICONS.more)}</div>
      <p class="mx-subj">${esc(rows.subject || '(no subject)')} <span class="mx-tag">Training example</span></p>
      <div class="mx-from">
        <span class="mx-av" aria-hidden="true">${esc(initials)}</span>
        <div class="mx-who"><b>${esc(name)}</b>${addr ? ` <span class="mx-addr">&lt;${esc(addr)}&gt;</span>` : ''}<span class="mx-to">to me</span></div>
        <span class="mx-time">${esc(box.dataset.time || '09:14')}</span>
        <span class="mx-star" aria-hidden="true">${icon(ICONS.star)}</span>
      </div>${extra}`;
    // Set through the style object, not a style attribute, so the site's Content Security Policy allows it.
    head.querySelector('.mx-av').style.setProperty('--h', String(hue(name)));
  }
  const run = (root) => root.querySelectorAll && root.querySelectorAll('.mailx').forEach(enhance);
  run(document);
  new MutationObserver((list) => list.forEach((r) => r.addedNodes.forEach((n) => { if (n.nodeType === 1) { if (n.matches('.mailx')) enhance(n); run(n); } })))
    .observe(document.body, { childList: true, subtree: true });
})();

// Plain-English glossary. The first time a term appears on a page it gets a dotted underline;
// pointing at it, focusing it with the keyboard or tapping it shows a short explanation.
// Nothing is stored or sent. Terms are matched in the page text after it loads.
(() => {
  // [pattern, title, explanation]. Patterns ending in /i are case-insensitive; the rest must match exactly.
  const TERMS = [
    ['NCSC', 'NCSC', 'National Cyber Security Centre: the UK government\'s official body for cyber security advice.'],
    ['ICO', 'ICO', 'Information Commissioner\'s Office: the UK regulator for data protection. Businesses report serious personal data breaches to it.'],
    ['FCA', 'FCA', 'Financial Conduct Authority: the UK regulator for banks and financial firms.'],
    ['HMRC', 'HMRC', 'HM Revenue and Customs: the UK tax office. Scammers often pretend to be HMRC.'],
    ['PSNI', 'PSNI', 'Police Service of Northern Ireland.'],
    ['UK GDPR|GDPR', 'UK GDPR', 'The UK\'s main data protection law. It sets rules for how organisations use information about people.'],
    ['OWASP', 'OWASP', 'Open Worldwide Application Security Project: a non-profit that publishes well-known lists of the biggest security risks in software.'],
    ['LLM', 'LLM', 'Large language model: the type of AI behind chatbots such as ChatGPT, Copilot or Gemini.'],
    ['MFA', 'MFA', 'Multi-factor authentication: signing in needs your password plus something else, such as a code or a tap on your phone.'],
    ['2SV|2-step verification|two-step verification/i', '2-step verification', 'A second check when you sign in, such as a code or an app approval, so a stolen password alone is not enough.'],
    ['SPF', 'SPF', 'Sender Policy Framework: a setting on your web address that tells other email systems which servers may send email for you.'],
    ['DKIM', 'DKIM', 'DomainKeys Identified Mail: a digital signature on your emails that proves they really came from your business.'],
    ['DMARC', 'DMARC', 'A setting that tells other email systems what to do with emails that pretend to come from your web address, such as block them.'],
    ['AI', 'AI', 'Artificial intelligence: computer tools that write text, answer questions or copy voices and faces.'],
    ['IT', 'IT', 'Information technology: computers, phones, email and the people who look after them.'],
    ['CEO fraud/i', 'CEO fraud', 'A scam where criminals pretend to be the boss to make someone send money or information quickly.'],
    ['CEO', 'CEO', 'Chief executive officer: the person in charge of a company.'],
    ['HR', 'HR', 'Human resources: the people who handle staff matters such as pay, contracts and sickness.'],
    ['PIN', 'PIN', 'Personal identification number: a short secret number, like the one for your bank card.'],
    ['USB stick|USB/i', 'USB stick', 'A small plug-in device for storing files. One you find could carry harmful software.'],
    ['IP address/i', 'IP address', 'The number that identifies an internet connection, a bit like a postal address for your device.'],
    ['URL', 'URL', 'A web address, such as checktwice.co.uk.'],
    ['PDF', 'PDF', 'A common type of document file that looks the same on any device.'],
    ['CSV', 'CSV', 'A simple spreadsheet file that opens in Excel, Google Sheets or Numbers.'],
    ['BSL|British Sign Language', 'British Sign Language', 'The sign language used by many Deaf people in the UK.'],
    ['QR codes?/i', 'QR code', 'A square barcode you scan with your phone camera. It opens a web address you cannot see until you scan it.'],
    ['phishing/i', 'Phishing', 'A message pretending to be from someone you trust, sent to trick you into clicking, paying or sharing details.'],
    ['quishing/i', 'Quishing', 'Phishing that uses a QR code instead of a link.'],
    ['social engineering/i', 'Social engineering', 'Tricking people, rather than breaking into computers, by using pressure, trust or curiosity.'],
    ['payment diversion/i', 'Payment diversion', 'A scam where criminals get you to pay a real bill into their account, usually by faking new bank details.'],
    ['invoice and mandate fraud|invoice fraud|mandate fraud/i', 'Invoice and mandate fraud', 'Criminals pretend to be a supplier or customer and get payments sent to their own account.'],
    ['ransomware/i', 'Ransomware', 'Harmful software that locks your files and demands payment to unlock them.'],
    ['malware|malicious software/i', 'Malware', 'Harmful software that can steal information, spy on you or damage files.'],
    ['deepfakes?/i', 'Deepfake', 'A fake video, photo or voice recording made with AI to look or sound like a real person.'],
    ['voice cloning/i', 'Voice cloning', 'Using AI to copy someone\'s voice from a short recording.'],
    ['passkeys?/i', 'Passkey', 'A newer way to sign in using your phone or computer\'s fingerprint, face or PIN instead of a password. It cannot be phished.'],
    ['password managers?/i', 'Password manager', 'An app that creates and remembers strong, different passwords for all your accounts.'],
    ['authenticator apps?/i', 'Authenticator app', 'A phone app that shows a sign-in code or asks you to approve sign-ins.'],
    ['push bombing/i', 'Push bombing', 'Sending sign-in approval requests again and again, hoping you approve one just to make them stop.'],
    ['number matching/i', 'Number matching', 'A sign-in check where you type the number shown on screen into your phone, so you cannot approve a request by accident.'],
    ['phishing-resistant/i', 'Phishing-resistant', 'A sign-in method, such as a passkey, that does not work on a fake website even if you are tricked.'],
    ['least privilege/i', 'Least privilege', 'Giving each person only the access they need for their job, and no more.'],
    ['admin rights/i', 'Admin rights', 'Full control of a computer or account, including installing software and changing settings.'],
    ['patching/i', 'Patching', 'Installing software updates that fix security problems.'],
    ['endpoint protection/i', 'Endpoint protection', 'Security software on laptops and phones that spots and blocks harmful software.'],
    ['immutable backups?/i', 'Immutable backup', 'A backup that cannot be changed or deleted for a set time, so ransomware cannot wipe it.'],
    ['offline backups?/i', 'Offline backup', 'A copy of your files kept disconnected from your network, for example on a drive in a drawer.'],
    ['remote lock and wipe/i', 'Remote lock and wipe', 'Locking or erasing a lost phone or laptop from another device.'],
    ['encrypt(?:ed|ion)? devices|encrypt(?:ed|ion)?/i', 'Encryption', 'Scrambling information so only someone with the right key or password can read it.'],
    ['syncing|synced|sync/i', 'Syncing', 'Keeping the same files on several devices. If a file is deleted or locked on one, the change copies to the others.'],
    ['backups?/i', 'Backup', 'A separate copy of your files you can restore if the originals are lost, deleted or locked.'],
    ['data breach/i', 'Data breach', 'When information about people is lost, stolen or seen by someone who should not see it.'],
    ['personal data/i', 'Personal data', 'Any information about a person who can be identified, such as a name, email address or phone number.'],
    ['prompt injection/i', 'Prompt injection', 'Hidden instructions written into a document or web page to trick an AI tool into doing something you did not ask for.'],
    ['chatbots?/i', 'Chatbot', 'An AI tool you type questions into, such as ChatGPT, Copilot or Gemini.'],
    ['pop-ups?/i', 'Pop-up', 'A small window that suddenly appears over a web page.'],
    ['browser/i', 'Browser', 'The app you use to visit websites, such as Chrome, Safari or Edge.'],
    ['recovery email|recovery details/i', 'Recovery details', 'The backup email address or phone number used to get back into an account if you are locked out.'],
    ['help desks?/i', 'Help desk', 'The IT support team people contact when they are locked out or have a problem.'],
    ['Report Fraud', 'Report Fraud', 'The UK police service for reporting fraud and cyber crime in England, Wales and Northern Ireland. It replaced Action Fraud in December 2025.'],
    ['Action Fraud', 'Action Fraud', 'The old name of Report Fraud, the UK fraud reporting service.'],
    ['7726', '7726', 'A free UK number you can forward suspicious text messages to. It spells SPAM on a phone keypad.'],
    ['159', '159', 'A UK phone number that connects you safely to most banks if you think you are being scammed.'],
    ['Relay UK', 'Relay UK', 'A free service that lets people who are deaf or have a speech difficulty make phone calls by typing.'],
    ['textphone/i', 'Textphone', 'A phone that sends and receives typed messages, used by some deaf people.'],
    ['SignVideo', 'SignVideo', 'A service that connects British Sign Language users to an interpreter by video.'],
    ['content version/i', 'Content version', 'Which edition of the Check Twice training you took. It goes up when the training changes in a way that matters.'],
    ['Turnstile', 'Turnstile', 'A quick, private check from Cloudflare that tells people apart from automated bots, usually without a puzzle.'],
    ['Cloudflare', 'Cloudflare', 'The company that hosts and protects this website.'],
    ['web address/i', 'Web address', 'The address of a website, such as checktwice.co.uk. Check it before you trust a page.'],
    ['legitimate interests/i', 'Legitimate interests', 'A lawful reason, under UK data protection law, to use information when it is needed and the impact on people is low.'],
  ];
  const SKIP = 'a, button, label, input, textarea, select, option, script, style, code, h1, .term, .mx-head, .fc-cert, .crumb, svg, [aria-hidden="true"], .vh, .no-gloss';
  const compiled = TERMS.map(([pat, title, text], i) => {
    const ci = pat.endsWith('/i');
    const body = ci ? pat.slice(0, -2) : pat;
    return { re: new RegExp(`(^|[^\\w@.,£$/-])(${body})(?![\\w-])`, ci ? 'i' : ''), title, text, key: title, i };
  });

  let tip;
  let defs;
  let count = 0;
  function ensure() {
    if (tip) return;
    tip = document.createElement('div');
    tip.className = 'gloss-tip';
    tip.setAttribute('role', 'tooltip');
    tip.hidden = true;
    document.body.appendChild(tip);
    defs = document.createElement('div');
    defs.hidden = true;
    document.body.appendChild(defs);
  }
  function show(el) {
    const t = compiled[Number(el.dataset.term)];
    tip.innerHTML = '';
    const b = document.createElement('b'); b.textContent = t.title;
    const p = document.createElement('span'); p.textContent = t.text;
    tip.append(b, p);
    tip.hidden = false;
    const r = el.getBoundingClientRect();
    const w = Math.min(320, window.innerWidth - 24);
    tip.style.width = `${w}px`;
    const left = Math.max(12, Math.min(r.left + r.width / 2 - w / 2, window.innerWidth - w - 12));
    tip.style.left = `${left}px`;
    const below = r.bottom + 8;
    const h = tip.offsetHeight;
    tip.style.top = `${below + h > window.innerHeight - 8 ? Math.max(8, r.top - h - 8) : below}px`;
    el.setAttribute('aria-expanded', 'true');
    current = el;
  }
  let current = null;
  function hide() {
    if (!tip || tip.hidden) return;
    tip.hidden = true;
    if (current) current.setAttribute('aria-expanded', 'false');
    current = null;
  }

  function apply(root, used) {
    if (!root) return;
    ensure();
    const walker = document.createTreeWalker(root, NodeFilter.SHOW_TEXT, {
      acceptNode(n) {
        if (!n.nodeValue.trim()) return NodeFilter.FILTER_REJECT;
        const p = n.parentElement;
        if (!p || p.closest(SKIP)) return NodeFilter.FILTER_REJECT;
        return NodeFilter.FILTER_ACCEPT;
      },
    });
    const nodes = [];
    while (walker.nextNode()) nodes.push(walker.currentNode);
    while (nodes.length) {
      const node = nodes.shift();
      const text = node.nodeValue;
      let best = null;
      compiled.forEach((t) => {
        if (used.has(t.key)) return;
        const m = t.re.exec(text);
        if (m && (!best || m.index + m[1].length < best.at)) best = { t, at: m.index + m[1].length, len: m[2].length };
      });
      if (!best) continue;
      used.add(best.t.key);
      const hit = node.splitText(best.at);
      const rest = hit.splitText(best.len);
      const btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'term';
      btn.dataset.term = String(best.t.i);
      btn.textContent = hit.nodeValue;
      btn.setAttribute('aria-expanded', 'false');
      const d = document.createElement('span');
      d.id = `gloss-${(count += 1)}`;
      d.textContent = `${best.t.title}: ${best.t.text}`;
      defs.appendChild(d);
      btn.setAttribute('aria-describedby', d.id);
      hit.replaceWith(btn);
      // The same text can hold more terms after this one
      if (rest.nodeValue.trim()) nodes.unshift(rest);
    }
  }

  const pageUsed = new Set();
  const main = document.querySelector('main');
  apply(main, pageUsed);

  // Content that appears later: game challenges get their own set, so each challenge explains its own terms.
  new MutationObserver((list) => list.forEach((r) => r.addedNodes.forEach((n) => {
    if (n.nodeType !== 1 || n.closest('.term')) return;
    if (n.closest('dialog')) apply(n, new Set());
    else if (main && main.contains(n)) apply(n, pageUsed);
  }))).observe(document.body, { childList: true, subtree: true });

  document.addEventListener('mouseover', (e) => { const t = e.target.closest('.term'); if (t) show(t); });
  document.addEventListener('mouseout', (e) => { const t = e.target.closest('.term'); if (t && !t.contains(e.relatedTarget) && document.activeElement !== t) hide(); });
  document.addEventListener('focusin', (e) => { const t = e.target.closest('.term'); if (t) show(t); else hide(); });
  document.addEventListener('click', (e) => {
    const t = e.target.closest('.term');
    if (t) { if (current === t && !tip.hidden) hide(); else show(t); return; }
    hide();
  });
  document.addEventListener('keydown', (e) => { if (e.key === 'Escape') hide(); });
  window.addEventListener('scroll', hide, { passive: true });
})();

// Leaving the site: a link to another website first says where it goes, then opens it in a new tab.
(() => {
  const OURS = ['checktwice.co.uk', 'www.checktwice.co.uk'];
  let dlg = null;
  let target = null;
  const build = () => {
    dlg = document.createElement('dialog');
    dlg.className = 'leave';
    dlg.setAttribute('aria-labelledby', 'leave-h');
    dlg.innerHTML = '<p class="leave-ic" aria-hidden="true"><svg viewBox="0 0 24 24"><path d="M14 4h6v6M20 4l-9 9M18 14v5a1 1 0 0 1-1 1H5a1 1 0 0 1-1-1V7a1 1 0 0 1 1-1h5" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round"/></svg></p>'
      + '<h2 id="leave-h">You are leaving Check Twice</h2>'
      + '<p>This link opens another website in a new tab:</p>'
      + '<p class="leave-host" data-leave-host></p><p class="leave-url" data-leave-url></p>'
      + '<p class="leave-fine">We only link to sites we trust, but we are not responsible for them. Check the address before you type anything there.</p>'
      + '<div class="leave-btns"><button class="btn" type="button" data-leave-go>Open in a new tab</button><button class="btn ghost" type="button" data-leave-stay>Stay on Check Twice</button></div>';
    document.body.append(dlg);
    dlg.querySelector('[data-leave-go]').addEventListener('click', () => {
      if (target) window.open(target.href, '_blank', 'noopener,noreferrer');
      dlg.close();
    });
    dlg.querySelector('[data-leave-stay]').addEventListener('click', () => dlg.close());
    dlg.addEventListener('click', (e) => { if (e.target === dlg) dlg.close(); });
  };
  document.addEventListener('click', (e) => {
    const a = e.target.closest && e.target.closest('a[href]');
    if (!a || e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return;
    if (a.hasAttribute('download') || a.hasAttribute('data-no-leave')) return;
    let u;
    try { u = new URL(a.getAttribute('href'), location.href); } catch (err) { return; }
    if (!/^https?:$/.test(u.protocol) || u.host === location.host || OURS.includes(u.hostname)) return;
    e.preventDefault();
    if (!dlg) build();
    target = u;
    dlg.querySelector('[data-leave-host]').textContent = u.hostname.replace(/^www\./, '');
    dlg.querySelector('[data-leave-url]').textContent = u.href.length > 90 ? u.href.slice(0, 87) + '...' : u.href;
    if (typeof dlg.showModal === 'function') dlg.showModal(); else window.open(u.href, '_blank', 'noopener,noreferrer');
    dlg.querySelector('[data-leave-go]').focus();
  });
})();
