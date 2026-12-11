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


// 'No cookies' notice: shown once per visit. Closing it is remembered in session storage for this tab only
// (deleted when the tab closes, never sent to us), so it does not keep popping up.
(function () {
  let seen = false;
  try { seen = sessionStorage.getItem('ct-nocookie') === '1'; } catch (e) { seen = false; }
  if (seen || document.querySelector('.nocookie')) return;
  const box = document.createElement('aside');
  box.className = 'nocookie';
  box.setAttribute('aria-label', 'Cookie notice');
  box.innerHTML = '<span class="spot nc-art"><svg class="sp cm" viewBox="0 0 120 96" aria-hidden="true"><circle class="b" cx="60" cy="48" r="44"/><ellipse class="f" cx="60" cy="88" rx="40" ry="4"/><ellipse class="o" cx="92" cy="80" rx="22" ry="6"/><ellipse class="k" cx="92" cy="79" rx="13" ry="3"/><circle class="a" cx="85" cy="78" r="1.6"/><circle class="a" cx="97" cy="80" r="1.3"/><circle class="a" cx="102" cy="77" r="1.1"/><g class="cm-body"><path class="a" d="M34 24l-4-12 10 7zM62 22l6-11 1 12z"/><path class="o" d="M48 18c-18 0-28 14-28 32 0 20 12 34 30 34s28-14 28-32c0-20-12-34-30-34z"/><circle class="cm-eye-w" cx="50" cy="40" r="11"/><g class="cm-eye"><circle class="c" cx="52" cy="41" r="6"/><circle class="dk" cx="53" cy="41" r="2.6"/></g><path class="k" d="M40 60c6 6 14 6 20 0"/><path class="cm-tooth" d="M47 62.5l3 4 3-4z"/><circle class="a" cx="34" cy="70" r="1.5"/><circle class="a" cx="62" cy="72" r="1.3"/><g class="cm-arm"><path class="k" d="M70 58c6 2 8 8 4 12"/></g><path class="k" d="M24 58c-6 2-7 8-3 11"/></g><g class="cm-puff"><circle class="cm-p" cx="22" cy="40" r="6"/><circle class="cm-p" cx="14" cy="32" r="4"/><circle class="cm-p" cx="10" cy="24" r="2.5"/></g></svg></span>' +
    '<div><p class="nc-t">No cookies here. Our monster ate them all.</p>' +
    '<p class="nc-s">We don\'t use tracking or advertising cookies, so there is nothing to accept.</p>' +
    '<button type="button" class="btn nc-ok">Fair enough</button></div>';
  document.body.appendChild(box);
  requestAnimationFrame(() => { box.classList.add('in'); box.querySelector('.spot').classList.add('play'); });
  box.querySelector('.nc-ok').addEventListener('click', () => {
    try { sessionStorage.setItem('ct-nocookie', '1'); } catch (e) { /* storage blocked: just close */ }
    box.remove();
  });
})();
