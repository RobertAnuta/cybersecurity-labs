// Check Twice Learn modules: one step at a time, scenarios, a short check and a printable certificate.
// Without JavaScript every step is simply shown in order. Nothing is stored or sent.
(() => {
  const root = document.querySelector('.ln');
  if (!root) return;
  const steps = [...root.querySelectorAll('.ln-step')];
  const prev = root.querySelector('.ln-prev');
  const next = root.querySelector('.ln-next');
  const bar = root.querySelector('.ln-fill');
  const label = root.querySelector('.ln-count');
  const passMark = Number(root.dataset.pass || 4);
  let at = 0;
  let passed = false;

  root.classList.add('js');

  const needsAnswer = (s) => s.querySelector('.ln-choice') && !s.querySelector('.ln-choice.answered');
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
      next.textContent = 'Get my certificate';
      next.disabled = !passed;
    } else {
      next.textContent = isQuiz(steps[at + 1] || s) ? 'Start the check' : 'Next';
      next.disabled = needsAnswer(s);
    }
    root.classList.toggle('on-cert', isCert(s));
    if (focus) {
      s.querySelector('h2')?.focus();
      root.scrollIntoView({ block: 'start', behavior: 'smooth' });
    }
  }

  // Scenario choices
  root.querySelectorAll('.ln-choice').forEach((box) => {
    box.addEventListener('click', (e) => {
      const btn = e.target.closest('[data-opt]');
      if (!btn || box.classList.contains('answered')) return;
      const pick = btn.dataset.opt;
      const right = pick === box.dataset.correct;
      box.classList.add('answered');
      box.querySelectorAll('[data-opt]').forEach((b) => {
        b.disabled = true;
        b.classList.toggle('is-right', b.dataset.opt === box.dataset.correct);
        b.classList.toggle('is-wrong', b === btn && !right);
      });
      const fb = box.parentElement.querySelector('.ln-fb');
      fb.querySelector('.ln-verdict').textContent = right ? 'Good call.' : 'Not quite. The best answer is highlighted. Easy to do, and exactly what criminals count on.';
      fb.classList.toggle('good', right);
      fb.classList.add('show');
      fb.focus();
      next.disabled = false;
    });
  });

  // Knowledge check
  const quiz = root.querySelector('.ln-quiz');
  if (quiz) {
    const qs = [...quiz.querySelectorAll('.ln-q')];
    const result = quiz.querySelector('.ln-result');
    quiz.addEventListener('submit', (e) => {
      e.preventDefault();
      let score = 0;
      let missing = 0;
      qs.forEach((q) => {
        const sel = q.querySelector('input:checked');
        q.classList.remove('q-right', 'q-wrong');
        q.querySelector('.ln-why').classList.remove('show');
        if (!sel) { missing += 1; return; }
        const ok = sel.value === q.dataset.answer;
        if (ok) score += 1;
        q.classList.add(ok ? 'q-right' : 'q-wrong');
        q.querySelector('.ln-why').classList.add('show');
      });
      if (missing) {
        result.textContent = `Answer all ${qs.length} questions first (${missing} left).`;
        result.className = 'ln-result';
        return;
      }
      passed = score >= passMark;
      result.textContent = passed
        ? `${score} of ${qs.length}. Well done: your certificate is ready.`
        : `${score} of ${qs.length}. You need ${passMark} to pass. Read the explanations, change your answers and check again.`;
      result.className = `ln-result ${passed ? 'good' : 'retry'}`;
      result.focus();
      show(at, false);
    });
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
