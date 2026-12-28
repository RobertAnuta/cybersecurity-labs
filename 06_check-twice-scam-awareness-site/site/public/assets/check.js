// Final check: 10 random questions, graded on the server, 2 attempts counted in this browser.
// What is kept on this device only: how many attempts were used and, after a pass, the certificate code.
// The name typed for the certificate never leaves the browser.
(() => {
  const root = document.getElementById('check');
  if (!root) return;
  const SITEKEY = root.dataset.sitekey;
  const SITE = 'https://checktwice.co.uk';
  const KEY = 'ct-final-check';
  const MAX_ATTEMPTS = 2;
  const LOCK_MS = 24 * 60 * 60 * 1000;
  const api = window.ctApi || ((path, opts) => fetch(path, opts).then((r) => r.json()));

  const $ = (sel) => root.querySelector(sel);
  const views = ['locked', 'intro', 'paper', 'result'].reduce((o, v) => ({ ...o, [v]: $(`[data-view="${v}"]`) }), {});
  const show = (name) => {
    Object.entries(views).forEach(([k, el]) => { el.hidden = k !== name; });
    const h = views[name].querySelector('h2, h1');
    if (h) { h.setAttribute('tabindex', '-1'); h.focus(); }
    window.scrollTo({ top: root.offsetTop - 20, behavior: 'auto' });
  };

  const load = () => { try { return JSON.parse(localStorage.getItem(KEY)) || {}; } catch { return {}; } };
  const save = (s) => { try { localStorage.setItem(KEY, JSON.stringify(s)); } catch { /* private mode: nothing kept */ } };
  let state = load();
  state.fails = (state.fails || []).filter((t) => Date.now() - t < LOCK_MS);

  let paper = null;
  let widget = null;
  let token = '';

  const fmtDate = (iso) => new Date(iso + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  const verifyUrl = (code) => `${SITE}/verify/?c=${encodeURIComponent(code)}`;

  const passMark = () => (paper && paper.passMark) || 80;

  function attemptsLeft() { return Math.max(0, MAX_ATTEMPTS - state.fails.length); }

  function renderIntro() {
    const left = attemptsLeft();
    const start = $('[data-start]');
    const note = $('[data-attempts]');
    if (left === 0) {
      const until = new Date(state.fails[0] + LOCK_MS);
      start.disabled = true;
      note.textContent = `You've used both attempts. Go back over the topics you missed, then try again after ${until.toLocaleString('en-GB', { weekday: 'long', hour: '2-digit', minute: '2-digit' })}.`;
    } else {
      start.disabled = false;
      note.textContent = left === MAX_ATTEMPTS ? 'You have 2 attempts.' : 'You have 1 attempt left.';
    }
    if (state.cert) {
      const prev = $('[data-previous]');
      prev.hidden = false;
      prev.querySelector('[data-prev-date]').textContent = fmtDate(state.cert.date);
    }
  }

  async function startPaper() {
    const btn = $('[data-start]');
    btn.disabled = true;
    $('[data-start-error]').textContent = '';
    try {
      const data = await api('/api/check/start', { headers: { Accept: 'application/json' } });
      if (!data.ok) throw new Error(data.error);
      paper = data;
      renderPaper();
      show('paper');
    } catch {
      $('[data-start-error]').textContent = "The check couldn't start. Please try again in a minute.";
    } finally {
      btn.disabled = attemptsLeft() === 0;
    }
  }

  function renderPaper() {
    const list = $('[data-questions]');
    list.textContent = '';
    paper.questions.forEach((q, i) => {
      const fs = document.createElement('fieldset');
      fs.className = 'fc-q';
      const lg = document.createElement('legend');
      lg.innerHTML = `<span class="fc-n">Question ${i + 1} of ${paper.questions.length}</span>`;
      lg.append(document.createTextNode(q.q));
      fs.append(lg);
      const order = q.o.map((_, k) => k);
      for (let k = order.length - 1; k > 0; k--) { const j = Math.floor(Math.random() * (k + 1)); [order[k], order[j]] = [order[j], order[k]]; }
      order.forEach((k) => {
        const label = document.createElement('label');
        label.className = 'fc-opt';
        const input = document.createElement('input');
        input.type = 'radio';
        input.name = q.id;
        input.value = String(k);
        input.required = true;
        label.append(input, document.createTextNode(q.o[k]));
        fs.append(label);
      });
      list.append(fs);
    });
    $('[data-dots]').innerHTML = paper.questions.map(() => '<li></li>').join('');
    showQ(0, false);
    mountBotCheck();
  }

  // One question at a time, like a real online test.
  let qi = 0;
  function showQ(i, focus) {
    const sets = [...root.querySelectorAll('.fc-q')];
    qi = Math.max(0, Math.min(sets.length - 1, i));
    const a = answers();
    sets.forEach((fs, k) => { fs.hidden = k !== qi; });
    [...root.querySelectorAll('[data-dots] li')].forEach((d, k) => { d.className = k === qi ? 'now' : (paper.questions[k].id in a ? 'done' : ''); });
    $('[data-progress]').textContent = `Question ${qi + 1} of ${sets.length}`;
    const last = qi === sets.length - 1;
    $('[data-fc-prev]').disabled = qi === 0;
    $('[data-fc-next]').hidden = last;
    $('[data-fc-next]').disabled = !(paper.questions[qi].id in a);
    $('[data-fc-last]').hidden = !last;
    if (focus) sets[qi].querySelector('input')?.focus();
  }

  function answers() {
    const out = {};
    paper.questions.forEach((q) => {
      const c = root.querySelector(`input[name="${q.id}"]:checked`);
      if (c) out[q.id] = Number(c.value);
    });
    return out;
  }

  function updateProgress() { showQ(qi, false); }

  function mountBotCheck() {
    token = '';
    if (window.ctApi) { token = 'preview'; return; }
    const box = $('[data-turnstile]');
    const render = () => {
      if (widget !== null) { window.turnstile.reset(widget); return; }
      widget = window.turnstile.render(box, {
        sitekey: SITEKEY, action: 'check', size: 'flexible', theme: 'auto',
        callback: (t) => { token = t; },
        'expired-callback': () => { token = ''; },
      });
    };
    if (window.turnstile) render();
    else {
      const s = document.createElement('script');
      s.src = 'https://challenges.cloudflare.com/turnstile/v0/api.js?render=explicit';
      s.async = true;
      s.onload = render;
      document.head.append(s);
    }
  }

  async function submit(e) {
    e.preventDefault();
    const err = $('[data-submit-error]');
    err.textContent = '';
    const a = answers();
    if (Object.keys(a).length < paper.questions.length) {
      err.textContent = 'Please answer every question.';
      const first = paper.questions.findIndex((q) => !(q.id in a));
      showQ(first, true);
      return;
    }
    if (!token) { err.textContent = 'Please wait a moment for the security check to finish, then try again.'; return; }
    const btn = $('[data-submit]');
    btn.disabled = true;
    try {
      const res = await api('/api/check/submit', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Accept: 'application/json' },
        body: JSON.stringify({ paper: paper.paper, answers: a, turnstile: token }),
      });
      if (!res.ok) {
        err.textContent = res.error === 'paper_expired'
          ? 'This paper has expired. Please start a new one; it will not count as an attempt.'
          : res.error === 'too_fast'
            ? 'That was very quick. Take a moment to read each question, then submit again. This did not count as an attempt.'
            : "We couldn't mark your answers. Please try again.";
        btn.disabled = false;
        if (window.turnstile && widget !== null) window.turnstile.reset(widget);
        token = window.ctApi ? 'preview' : '';
        return;
      }
      if (res.passed) {
        state.cert = res.certificate;
        state.fails = [];
      } else {
        state.fails.push(Date.now());
      }
      save(state);
      renderResult(res);
      show('result');
    } catch {
      err.textContent = "We couldn't reach the server. Check your connection and try again.";
    } finally {
      btn.disabled = false;
    }
  }

  function renderResult(res) {
    $('[data-score]').textContent = `You scored ${res.score}%.`;
    $('[data-score]').className = `fc-result-icon${res.passed ? ' pass' : ''}`;
    const pass = $('[data-pass]');
    const fail = $('[data-fail]');
    pass.hidden = !res.passed;
    fail.hidden = res.passed;
    $('[data-result-line]').textContent = res.passed
      ? `The pass mark is ${passMark()}%. You passed.`
      : `You need ${passMark()}% to pass.`;
    const topics = $('[data-topics]');
    topics.textContent = '';
    (res.missedTopics || []).forEach((t) => {
      const li = document.createElement('li');
      const a = document.createElement('a');
      a.href = '..' + t.module.replace(/^\/learn/, '');
      a.textContent = t.name;
      li.append(a);
      topics.append(li);
    });
    $('[data-topics-wrap]').hidden = !(res.missedTopics || []).length;
    if (res.passed) renderCertificate(res.certificate);
    else {
      const left = attemptsLeft();
      $('[data-retry]').hidden = left === 0;
      $('[data-fail-note]').textContent = left === 0
        ? "You've used both attempts. Go back over the topics below, then come back tomorrow."
        : 'You have 1 more attempt. It will have different questions.';
    }
  }

  function renderCertificate(cert) {
    const name = $('[data-name]');
    const out = root.querySelectorAll('[data-cert-name]');
    const box = $('[data-name-box]');
    const nameErr = $('[data-name-err]');
    const sync = () => {
      const v = name.value.trim();
      out.forEach((el) => { el.textContent = v || 'Your name'; el.classList.toggle('is-empty', !v); });
      box.classList.toggle('is-filled', Boolean(v));
      if (v) { nameErr.textContent = ''; name.removeAttribute('aria-invalid'); }
    };
    const needName = () => {
      if (name.value.trim()) return true;
      nameErr.textContent = 'Please type your name first. It appears on your printed certificate.';
      name.setAttribute('aria-invalid', 'true');
      box.scrollIntoView({ block: 'center' });
      name.focus();
      return false;
    };
    name.addEventListener('input', sync);
    sync();
    root.querySelectorAll('[data-cert-date]').forEach((el) => { el.textContent = fmtDate(cert.date); });
    root.querySelectorAll('[data-cert-until]').forEach((el) => { el.textContent = fmtDate(cert.expires); });
    root.querySelectorAll('[data-cert-version]').forEach((el) => { el.textContent = cert.version; });
    root.querySelectorAll('[data-cert-code]').forEach((el) => { el.textContent = cert.code; });
    const url = verifyUrl(cert.code);
    root.querySelectorAll('[data-cert-url]').forEach((el) => { el.textContent = url.replace('https://', ''); if (el.tagName === 'A') el.href = url; });
    const issued = new Date(cert.date + 'T12:00:00Z');
    const until = new Date(cert.expires + 'T12:00:00Z');
    const li = new URL('https://www.linkedin.com/profile/add');
    Object.entries({
      startTask: 'CERTIFICATION_NAME',
      name: 'Scam Awareness Final Check',
      organizationName: 'Check Twice',
      issueYear: issued.getUTCFullYear(), issueMonth: issued.getUTCMonth() + 1,
      expirationYear: until.getUTCFullYear(), expirationMonth: until.getUTCMonth() + 1,
      certUrl: url, certId: cert.code,
    }).forEach(([k, v]) => li.searchParams.set(k, v));
    $('[data-linkedin]').href = li.toString();
    $('[data-print]').onclick = () => { if (needName()) window.print(); };
    $('[data-badge]').onclick = () => downloadBadge(cert);
    $('[data-copy]').onclick = async () => {
      try { await navigator.clipboard.writeText(url); $('[data-copied]').textContent = 'Link copied.'; }
      catch { $('[data-copied]').textContent = url; }
    };
  }

  async function downloadBadge(cert) {
    try { await Promise.all([document.fonts.load('700 120px "Barlow Condensed"'), document.fonts.load('700 40px "Inter"')]); } catch { /* fall back to system fonts */ }
    const c = document.createElement('canvas');
    c.width = 1200; c.height = 1200;
    const x = c.getContext('2d');
    x.fillStyle = '#070B14'; x.fillRect(0, 0, 1200, 1200);
    x.strokeStyle = '#1E293B'; x.lineWidth = 6; roundRect(x, 60, 60, 1080, 1080, 56); x.stroke();
    // Two ticks: the Check Twice mark
    x.lineCap = 'round'; x.lineJoin = 'round'; x.lineWidth = 34;
    x.strokeStyle = '#38BDF8';
    x.beginPath(); x.moveTo(430, 330); x.lineTo(510, 410); x.lineTo(660, 240); x.stroke();
    x.strokeStyle = '#34D399';
    x.beginPath(); x.moveTo(540, 400); x.lineTo(620, 480); x.lineTo(770, 310); x.stroke();
    x.font = '700 96px "Barlow Condensed", "Arial Narrow", sans-serif';
    const w1 = x.measureText('CHECK ').width;
    const w2 = x.measureText('TWICE').width;
    const left = 600 - (w1 + w2) / 2;
    x.textAlign = 'left';
    x.fillStyle = '#F8FAFC'; x.fillText('CHECK ', left, 640);
    x.fillStyle = '#38BDF8'; x.fillText('TWICE', left + w1, 640);
    x.textAlign = 'center';
    x.fillStyle = '#94A3B8'; x.font = '600 44px "Inter", system-ui, sans-serif';
    x.fillText('Scam Awareness Final Check', 600, 730);
    x.fillStyle = '#F59E0B'; roundRect(x, 420, 790, 360, 110, 55); x.fill();
    x.fillStyle = '#070B14'; x.font = '700 64px "Barlow Condensed", "Arial Narrow", sans-serif';
    x.fillText('PASSED', 600, 868);
    const d = new Date(cert.date + 'T12:00:00Z').toLocaleDateString('en-GB', { month: 'long', year: 'numeric' });
    x.fillStyle = '#F8FAFC'; x.font = '600 40px "Inter", system-ui, sans-serif';
    x.fillText(`${d} · content version ${cert.version}`, 600, 990);
    x.fillStyle = '#94A3B8'; x.font = '500 30px "Inter", system-ui, sans-serif';
    x.fillText('Verify at checktwice.co.uk/verify', 600, 1050);
    const a = document.createElement('a');
    a.download = 'check-twice-badge.png';
    a.href = c.toDataURL('image/png');
    document.body.append(a); a.click(); a.remove();
  }

  function roundRect(x, l, t, w, h, r) {
    x.beginPath();
    x.moveTo(l + r, t); x.arcTo(l + w, t, l + w, t + h, r); x.arcTo(l + w, t + h, l, t + h, r);
    x.arcTo(l, t + h, l, t, r); x.arcTo(l, t, l + w, t, r); x.closePath();
  }

  $('[data-start]').addEventListener('click', startPaper);
  $('[data-form]').addEventListener('submit', submit);
  $('[data-form]').addEventListener('change', updateProgress);
  $('[data-fc-prev]').addEventListener('click', () => showQ(qi - 1, true));
  $('[data-fc-next]').addEventListener('click', () => showQ(qi + 1, true));
  $('[data-retry]').addEventListener('click', () => { renderIntro(); show('intro'); });
  const prev = $('[data-show-previous]');
  if (prev) prev.addEventListener('click', () => {
    renderResult({ score: null, passed: true, missedTopics: [], certificate: state.cert });
    $('[data-score]').textContent = 'Your certificate';
    $('[data-result-line]').textContent = `You passed on ${fmtDate(state.cert.date)}.`;
    show('result');
  });
  // The final check opens once the six modules are done in this browser (or if you already hold a certificate).
  const MODULES = [['01', 'trust-no-shortcut'], ['02', 'follow-the-money'], ['03', 'lock-the-front-door'], ['04', 'safe-devices-safe-data'], ['05', 'ai-at-work'], ['06', 'when-it-goes-wrong']];
  let doneMods = [];
  try { doneMods = JSON.parse(localStorage.getItem('ct-learn-done') || '[]'); } catch { doneMods = []; }
  const nextMod = MODULES.find(([n]) => !doneMods.includes(n));
  if (nextMod && !state.cert) {
    const left = MODULES.filter(([n]) => !doneMods.includes(n)).length;
    $('[data-locked-text]').textContent = left === 6
      ? 'The questions cover all six training modules, so start with Module 01. It takes about an hour in total, and your place is kept in this browser.'
      : `You have ${left} module${left === 1 ? '' : 's'} left. The questions cover all six, so finish those first.`;
    const go = $('[data-locked-go]');
    go.href = `../${nextMod[0]}-${nextMod[1]}/#training`;
    go.textContent = left === 6 ? 'Start your training' : `Continue: Module ${nextMod[0]}`;
    show('locked');
  } else {
    renderIntro();
  }
})();
