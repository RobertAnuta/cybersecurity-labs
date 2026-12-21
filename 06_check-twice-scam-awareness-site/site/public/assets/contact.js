// Mistake box: friendly validation and sending without losing what was typed. Nothing is stored in the browser.
(() => {
  const form = document.getElementById('form');
  const done = document.getElementById('done');
  const message = document.getElementById('message');
  const count = document.getElementById('message-count');
  const err = document.getElementById('message-err');
  const status = document.getElementById('form-status');
  const send = form.querySelector('.send');
  const MAX = 1000;
  const MIN = 10;
  const texts = {
    bad_origin: 'Something went wrong on our side. Please reload the page and try again.',
    too_large: 'That is too long. Please shorten it and try again.',
    bad_request: 'Something went wrong on our side. Please try again.',
    bot_check_missing: 'Please wait a moment for the security check to finish, then send again.',
    bot_check_failed: "The security check didn't work this time. Please try again.",
    bad_page: 'Please choose a page from the list.',
    message_too_short: 'Please write a little more, at least 10 characters.',
    message_too_long: 'Please keep it under 1,000 characters.',
    server_error: "It hasn't been sent. Please try again in a few minutes. Your text is still here.",
    network: "It hasn't been sent. Check your connection and try again. Your text is still here.",
  };
  const fmt = (n) => n.toLocaleString('en-GB');
  const update = () => { count.textContent = `${fmt(message.value.length)} / ${fmt(MAX)}`; };
  message.addEventListener('input', () => { update(); if (message.value.trim().length >= MIN) err.textContent = ''; });
  update();

  const show = (code) => { status.textContent = texts[code] || texts.server_error; };

  // A plain form post without JavaScript comes back here with ?sent=1 or ?error=code.
  const q = new URLSearchParams(location.search);
  if (q.get('sent')) { form.hidden = true; done.hidden = false; done.focus(); }
  if (q.get('error')) show(q.get('error'));

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    status.textContent = '';
    const len = message.value.trim().length;
    if (len < MIN) { err.textContent = texts.message_too_short; message.focus(); return; }
    if (len > MAX) { err.textContent = texts.message_too_long; message.focus(); return; }
    send.disabled = true;
    try {
      const res = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
      const data = await res.json().catch(() => ({ ok: false, error: 'server_error' }));
      if (data.ok) { form.hidden = true; done.hidden = false; done.focus(); return; }
      show(data.error);
      if (window.turnstile) window.turnstile.reset();
    } catch {
      show('network');
    } finally {
      send.disabled = false;
    }
  });
})();
