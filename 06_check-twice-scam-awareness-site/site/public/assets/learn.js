// Check Twice Learn modules: one step at a time, scenarios, a short check and a printable certificate.
// Without JavaScript every step is simply shown in order. Nothing is stored or sent.
// Training path: six modules in order, then the final check. Progress is kept only in this browser.
const LN_KEY = 'ct-learn-done';
const lnDone = () => { try { return JSON.parse(localStorage.getItem(LN_KEY) || '[]'); } catch (e) { return []; } };
const finalPassed = () => { try { return Boolean((JSON.parse(localStorage.getItem('ct-final-check')) || {}).cert); } catch (e) { return false; } };
const markTrack = () => {
  const done = lnDone();
  const fin = finalPassed();
  document.querySelectorAll('[data-track] li').forEach((li) => {
    const ok = li.dataset.k === 'final' ? fin : done.includes(li.dataset.k);
    li.classList.toggle('is-done', ok);
    const st = li.querySelector('.tr-state');
    if (st) st.textContent = ok ? ' (completed)' : '';
  });
  const cards = document.querySelectorAll('.ln-card[data-module]');
  cards.forEach((c) => {
    const ok = done.includes(c.dataset.module);
    c.classList.toggle('is-done', ok);
    const tag = c.querySelector('.ln-done');
    if (tag) tag.hidden = !ok;
    const go = c.querySelector('[data-go-text]');
    if (go) go.textContent = `${ok ? 'Review' : 'Start'} module ${c.dataset.module}`;
  });
  const allDone = done.length >= 6;
  document.querySelectorAll('[data-final-link], .final-cta .btn').forEach((l) => {
    l.classList.toggle('is-locked', !allDone && !fin);
    if (l.matches('[data-final-link]')) l.textContent = allDone || fin ? 'Final check' : 'Final check (after the 6 modules)';
  });
  const go = document.querySelector('[data-start-training]');
  if (go && cards.length) {
    const next = [...cards].find((c) => !done.includes(c.dataset.module));
    const text = document.querySelector('[data-start-text]');
    const eyebrow = document.querySelector('[data-start-eyebrow]');
    if (fin && !next) {
      go.textContent = 'See your certificate';
      go.href = 'final-check/';
      eyebrow.textContent = 'Training complete';
      text.textContent = 'You have finished all six modules and passed the final check. Well done.';
    } else if (!next) {
      go.textContent = 'Take the final check';
      go.href = 'final-check/';
      eyebrow.textContent = 'All six modules done';
      text.textContent = 'One step left: 10 questions, 80% to pass, and your certificate.';
    } else if (done.length) {
      go.textContent = `Continue: Module ${next.dataset.module}`;
      go.href = next.getAttribute('href');
      eyebrow.textContent = `${done.length} of ${cards.length} modules done`;
      text.textContent = 'Pick up where you left off.';
    }
  }
};
markTrack();

(() => {
  const root = document.querySelector('.ln');
  if (!root) return;
  const scoreOut = root.querySelector('.ln-score');
  let stopped = 0;
  const addScore = () => { stopped += 1; scoreOut.hidden = false; scoreOut.textContent = `Scams stopped: ${stopped}`; scoreOut.classList.remove('pop'); void scoreOut.offsetWidth; scoreOut.classList.add('pop'); };
  const steps = [...root.querySelectorAll('.ln-step')];
  const prev = root.querySelector('.ln-prev');
  const next = root.querySelector('.ln-next');
  const bar = root.querySelector('.ln-fill');
  const label = root.querySelector('.ln-count');
  const passMark = Number(root.dataset.pass || 4);
  const RIGHT_LINES = [
    'Good call.',
    'Spot on. Scammer foiled.',
    "Nicely done. That's checking twice.",
    'Exactly right. No hook, no catch.',
    "Sharp eyes. That's the one.",
  ];
  const WRONG_LINES = [
    "Hooked! The best answer is highlighted. That's why we practise here, not with real money.",
    'Alarm bells! That is the move criminals are hoping for. The safer answer is highlighted.',
    'Ouch, the scammer wins this round. Have a look at the highlighted answer.',
    'Not this time. Even careful people fall for this one. The best answer is highlighted.',
    'Close, but a scammer would be rubbing their hands. The safer answer is highlighted.',
  ];
  const pickLine = (list) => list[Math.floor(Math.random() * list.length)];
  let at = 0;
  let passed = false;

  // Reading time: Next unlocks after roughly 70% of the time an average adult takes to read the step
  // (about 238 words a minute). Steps seen before unlock straight away.
  const WPM = 238;
  const FACTOR = 0.63; // about 70% of average reading time, then 10% less
  const MAX_WAIT = 40;
  const readyAt = new Map();
  let tick = null;
  const words = (el) => (el.innerText || '').trim().split(/\s+/).filter(Boolean).length;
  const waitFor = (el) => Math.min(MAX_WAIT, Math.round((words(el) / WPM) * 60 * FACTOR));
  const waitLeft = () => Math.max(0, Math.ceil(((readyAt.get(at) || 0) - Date.now()) / 1000));

  root.classList.add('js');

  const needsAnswer = (s) => (s.querySelector('.ln-choice') && !s.querySelector('.ln-choice.answered')) || (s.querySelector('[data-lab]') && !s.querySelector('[data-lab].lab-done'));
  root.addEventListener('lab:done', (e) => { if (!e.target._counted) { e.target._counted = true; addScore(); } updateNext(); });
  const isQuiz = (s) => s.classList.contains('quiz-step');
  const isCert = (s) => s.classList.contains('cert-step');

  function show(i, focus = true) {
    at = Math.max(0, Math.min(steps.length - 1, i));
    steps.forEach((s, k) => { s.hidden = k !== at; });
    const s = steps[at];
    bar.style.setProperty('--p', String((at + 1) / steps.length));
    label.textContent = `Step ${at + 1} of ${steps.length}`;
    prev.disabled = at === 0;
    const last = at === steps.length - 1;
    next.hidden = last;
    if (isQuiz(s)) {
      next.classList.remove('is-waiting');
      next.textContent = 'Finish the module';
      next.disabled = !passed;
      next.title = passed ? '' : 'Pass the quick check to finish the module';
    } else {
      if (!readyAt.has(at) && s.querySelector('[data-lab]')) readyAt.set(at, 0);
      if (!readyAt.has(at)) {
        const secs = waitFor(s);
        readyAt.set(at, secs >= 3 ? Date.now() + secs * 1000 : 0);
      }
      next.classList.remove('is-waiting');
      const left = waitLeft();
      if (left > 0) {
        next.style.setProperty('--wait', `${left}s`);
        void next.offsetWidth;
        next.classList.add('is-waiting');
      }
      updateNext();
    }
    root.classList.toggle('on-cert', isCert(s));
    if (isCert(s) && passed) {
      try { const d = lnDone(); if (!d.includes(root.dataset.module)) { d.push(root.dataset.module); localStorage.setItem(LN_KEY, JSON.stringify(d)); } } catch (e) { /* storage blocked: nothing to remember */ }
      markTrack();
      const n = lnDone().length;
      const big = s.querySelector('[data-win-score]');
      if (big) big.innerHTML = stopped ? `<b>${stopped}</b> scams stopped in this module` : '';
      const prog = s.querySelector('[data-win-progress]');
      if (prog) prog.textContent = n >= 6 ? 'All six modules done. One step left: the final check and your certificate.' : `${n} of 6 modules done. Keep going: the final check and your certificate come after Module 06.`;
    }
    s.scrollTop = 0;
    if (focus) {
      s.querySelector('h2')?.focus({ preventScroll: true });
      (document.getElementById('training') || root).scrollIntoView({ block: 'start', behavior: 'smooth' });
    }
  }

  function updateNext() {
    const s = steps[at];
    if (isQuiz(s) || isCert(s)) return;
    const base = isQuiz(steps[at + 1] || s) ? 'Start the check' : 'Next';
    const left = waitLeft();
    clearTimeout(tick);
    if (left > 0) {
      next.disabled = true;
      next.textContent = `${base} (${left})`;
      next.setAttribute('aria-label', `${base}, available in ${left} seconds`);
      tick = setTimeout(updateNext, 1000);
      return;
    }
    next.classList.remove('is-waiting');
    next.removeAttribute('aria-label');
    next.textContent = base;
    next.disabled = needsAnswer(s);
  }

  // Scenario choices
  root.querySelectorAll('.ln-choice').forEach((box) => {
    box.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-opt]');
      if (!btn || box.classList.contains('answered')) return;
      const pick = btn.dataset.opt;
      const right = pick === box.dataset.correct;
      box.classList.add('answered');
      if (right) addScore();
      box.querySelectorAll('[data-opt]').forEach((b) => {
        b.disabled = true;
        b.classList.toggle('is-right', b.dataset.opt === box.dataset.correct);
        b.classList.toggle('is-wrong', b === btn && !right);
      });
      const fb = box.parentElement.querySelector('.ln-fb');
      fb.querySelector('.ln-verdict').textContent = pickLine(right ? RIGHT_LINES : WRONG_LINES);
      fb.classList.toggle('good', right);
      fb.classList.add('show');
      fb.focus();
      // The explanation is new text, so give time to read it too.
      const extra = waitFor(fb);
      if (extra >= 3) {
        readyAt.set(at, Math.max(readyAt.get(at) || 0, Date.now() + extra * 1000));
        next.classList.remove('is-waiting');
        next.style.setProperty('--wait', `${waitLeft()}s`);
        void next.offsetWidth;
        next.classList.add('is-waiting');
      }
      updateNext();
    });
  });

  // Knowledge check
  const quiz = root.querySelector('.ln-quiz');
  if (quiz) {
    // One question at a time, like a real online test. Results only at the end; a fail restarts from question 1.
    const qs = [...quiz.querySelectorAll('.ln-q')];
    const passMark = Number(root.dataset.pass || 4);
    const result = quiz.querySelector('.ln-result');
    const count = quiz.querySelector('.qz-count');
    const dots = [...quiz.querySelectorAll('.qz-dots li')];
    const qPrev = quiz.querySelector('[data-qz-prev]');
    const qNext = quiz.querySelector('[data-qz-next]');
    const qSubmit = quiz.querySelector('[data-qz-submit]');
    const nav = quiz.querySelector('.qz-nav');
    const bar = quiz.querySelector('.qz-bar');
    let qi = 0;
    const shuffle = (q) => {
      const labels = [...q.querySelectorAll('label')];
      for (let i = labels.length - 1; i > 0; i -= 1) { const j = Math.floor(Math.random() * (i + 1)); [labels[i], labels[j]] = [labels[j], labels[i]]; }
      const why = q.querySelector('.ln-why');
      labels.forEach((l) => q.insertBefore(l, why));
    };
    const answered = (q) => Boolean(q.querySelector('input:checked'));
    const showQ = (i, focus) => {
      qi = i;
      qs.forEach((q, k) => { q.hidden = k !== i; });
      count.textContent = `Question ${i + 1} of ${qs.length}`;
      dots.forEach((d, k) => { d.className = k === i ? 'now' : (answered(qs[k]) ? 'done' : ''); });
      qPrev.disabled = i === 0;
      const last = i === qs.length - 1;
      qNext.hidden = last;
      qSubmit.hidden = !last;
      qNext.disabled = !answered(qs[i]);
      qSubmit.disabled = !qs.every(answered);
      if (focus) qs[i].querySelector('input')?.focus();
    };
    const start = () => {
      passed = false;
      qs.forEach((q) => {
        q.classList.remove('q-right', 'q-wrong', 'q-review');
        q.querySelectorAll('input').forEach((x) => { x.checked = false; x.disabled = false; });
        q.querySelector('.ln-why').classList.remove('show');
        shuffle(q);
      });
      result.innerHTML = '';
      result.className = 'ln-result';
      nav.hidden = false;
      bar.hidden = false;
      quiz.classList.remove('is-done');
      showQ(0, false);
      show(at, false);
    };
    quiz.addEventListener('change', () => { showQ(qi, false); });
    qPrev.addEventListener('click', () => showQ(qi - 1, true));
    qNext.addEventListener('click', () => showQ(qi + 1, true));
    quiz.addEventListener('submit', (e) => {
      e.preventDefault();
      if (!qs.every(answered)) return;
      let score = 0;
      qs.forEach((q) => {
        const ok = q.querySelector('input:checked').value === q.dataset.answer;
        if (ok) score += 1;
        q.classList.add(ok ? 'q-right' : 'q-wrong');
        q.querySelectorAll('input').forEach((x) => { x.disabled = true; });
      });
      passed = score >= passMark;
      nav.hidden = true;
      bar.hidden = true;
      quiz.classList.add('is-done');
      if (passed) {
        qs.forEach((q) => { q.hidden = false; q.classList.add('q-review'); q.querySelector('.ln-why').classList.add('show'); });
        result.innerHTML = `<p class="qz-score"><b>${score} of ${qs.length}</b> Passed. Well done: module complete.</p><p>Your answers are below with a short explanation. Press <b>Finish the module</b> when you're ready.</p>`;
      } else {
        qs.forEach((q) => { q.hidden = true; });
        const missed = qs.filter((q) => q.classList.contains('q-wrong'))
          .map((q) => `<li>${q.querySelector('.q-t').textContent}</li>`).join('');
        result.innerHTML = `<p class="qz-score"><b>${score} of ${qs.length}</b> Not this time. You need ${passMark} to pass.</p><p>Have another look at these before you try again:</p><ul class="qz-missed">${missed}</ul><button class="btn" type="button" data-qz-again>Start the check again</button>`;
        result.querySelector('[data-qz-again]').addEventListener('click', () => { start(); qs[0].querySelector('input')?.focus(); });
      }
      result.className = `ln-result ${passed ? 'good' : 'retry'}`;
      result.focus();
      show(at, false);
    });
    start();
  }

  // Certificate
  const nameIn = root.querySelector('#cert-name-in');
  const nameOut = root.querySelector('.cert-name');
  const dateOut = root.querySelector('.cert-date');
  if (dateOut) dateOut.textContent = new Date().toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });
  if (nameIn && nameOut) {
    const upd = () => { nameOut.textContent = nameIn.value.trim() || 'Your name'; };
    nameIn.addEventListener('input', upd);
    upd();
  }

  prev.addEventListener('click', () => show(at - 1));
  next.addEventListener('click', () => { if (!next.disabled) show(at + 1); });
  root.querySelector('.ln-nav').hidden = false;
  show(0, false);
})();


// Bait buttons inside scenarios: clicking one shows a short 'you've been hacked' banner. Nothing is stored or sent.
document.addEventListener('click', (e) => {
  const bait = e.target.closest('[data-bait]');
  if (bait) {
    const sc = bait.closest('.sc') || bait.parentElement;
    let box = sc.querySelector(':scope > .bait');
    const tpl = document.getElementById('bait-tpl');
    if (!box && tpl) { box = tpl.content.firstElementChild.cloneNode(true); sc.appendChild(box); }
    if (!box) return;
    box._from = bait;
    box.hidden = false;
    const art = box.querySelector('.spot');
    if (art) { art.classList.remove('play'); void art.offsetWidth; art.classList.add('play'); }
    return;
  }
  const close = e.target.closest('[data-bait-close]');
  if (close) { const box = close.closest('.bait'); box.hidden = true; if (box._from) box._from.focus(); }
});


// Link preview: pointing at a link (or focusing it) shows its real address at the bottom of the screen,
// the way an email app or browser does. On a phone, the first tap shows the address, the second tap opens it.
(() => {
  const links = [...document.querySelectorAll('[data-href]')];
  if (!links.length) return;
  const bar = document.createElement('div');
  bar.className = 'linkbar';
  bar.setAttribute('aria-hidden', 'true');
  bar.hidden = true;
  document.body.appendChild(bar);
  let lastPointer = 'mouse';
  let armed = null;
  const showBar = (el, extra) => {
    bar.textContent = '';
    const url = document.createElement('span');
    url.textContent = el.dataset.href;
    bar.appendChild(url);
    if (extra) { const t = document.createElement('b'); t.textContent = extra; bar.appendChild(t); }
    bar.hidden = false;
  };
  const hideBar = () => { bar.hidden = true; };
  links.forEach((el, i) => {
    const d = document.createElement('span');
    d.id = `href-${i}`;
    d.className = 'vh';
    d.textContent = `Link address: ${el.dataset.href}`;
    el.after(d);
    el.setAttribute('aria-describedby', d.id);
    el.addEventListener('mouseenter', () => { if (lastPointer === 'mouse') showBar(el); });
    el.addEventListener('mouseleave', () => { if (lastPointer === 'mouse') hideBar(); });
    el.addEventListener('focus', () => { if (lastPointer !== 'touch') showBar(el); });
    el.addEventListener('blur', () => { hideBar(); if (armed === el) armed = null; });
  });
  document.addEventListener('pointerdown', (e) => { lastPointer = e.pointerType || 'mouse'; }, true);
  document.addEventListener('click', (e) => {
    const el = e.target.closest('[data-href]');
    if (!el) { if (lastPointer === 'touch') { hideBar(); armed = null; } return; }
    if (lastPointer === 'touch' && armed !== el) {
      e.preventDefault();
      e.stopImmediatePropagation();
      armed = el;
      showBar(el, 'Tap again to open');
      return;
    }
    armed = null;
    hideBar();
  }, true);
})();
