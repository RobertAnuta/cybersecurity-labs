// Certificate check: sends the code to /api/verify and shows what it proves. Nothing is stored.
(() => {
  const form = document.getElementById('verify');
  if (!form) return;
  const input = document.getElementById('code');
  const out = document.getElementById('verify-result');
  const api = window.ctApi || ((path, opts) => fetch(path, opts).then((r) => r.json()));
  const fmt = (iso) => new Date(iso + 'T12:00:00Z').toLocaleDateString('en-GB', { day: 'numeric', month: 'long', year: 'numeric' });

  function show(kind, title, lines) {
    out.hidden = false;
    out.className = `card verify-card is-${kind}`;
    out.textContent = '';
    const h = document.createElement('h2');
    h.textContent = title;
    out.append(h);
    lines.forEach((t) => { const p = document.createElement('p'); p.textContent = t; out.append(p); });
    out.focus();
  }

  async function check(code) {
    if (!code.trim()) { show('bad', 'Please enter a code', ['Codes start with CT- and are printed on the certificate.']); return; }
    try {
      const r = await api('/api/verify?c=' + encodeURIComponent(code.trim()), { headers: { Accept: 'application/json' } });
      if (!r.ok) throw new Error(r.error);
      if (!r.valid) {
        show('bad', "We can't confirm this code", ['Check it was typed correctly, including the CT- at the start. If it still does not work, the certificate was not issued by Check Twice.']);
      } else if (r.expired) {
        show('old', 'This certificate has expired', [`It was issued on ${fmt(r.date)} (content version ${r.version}) and was valid until ${fmt(r.expires)}.`, 'Training should be repeated every year. The person can take the final check again at any time.']);
      } else {
        show('ok', 'Valid certificate', [`Passed the Check Twice scam awareness final check on ${fmt(r.date)}.`, `Content version ${r.version}. Valid until ${fmt(r.expires)}.`]);
      }
    } catch {
      show('bad', "We couldn't check the code right now", ['Please try again in a minute.']);
    }
  }

  form.addEventListener('submit', (e) => { e.preventDefault(); check(input.value); });
  const fromLink = new URLSearchParams(location.search).get('c');
  if (fromLink) { input.value = fromLink; check(fromLink); }
})();
