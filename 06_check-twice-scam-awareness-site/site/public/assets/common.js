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
        <span class="mx-av" style="--h:${hue(name)}" aria-hidden="true">${esc(initials)}</span>
        <div class="mx-who"><b>${esc(name)}</b>${addr ? ` <span class="mx-addr">&lt;${esc(addr)}&gt;</span>` : ''}<span class="mx-to">to me</span></div>
        <span class="mx-time">${esc(box.dataset.time || '09:14')}</span>
        <span class="mx-star" aria-hidden="true">${icon(ICONS.star)}</span>
      </div>${extra}`;
  }
  const run = (root) => root.querySelectorAll && root.querySelectorAll('.mailx').forEach(enhance);
  run(document);
  new MutationObserver((list) => list.forEach((r) => r.addedNodes.forEach((n) => { if (n.nodeType === 1) { if (n.matches('.mailx')) enhance(n); run(n); } })))
    .observe(document.body, { childList: true, subtree: true });
})();
