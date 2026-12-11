// Contact page: friendly validation, live prompts, and sending without losing what was typed.
(() => {
  const form = document.getElementById('form');
  const done = document.getElementById('done');
  const message = document.getElementById('message');
  const email = document.getElementById('email');
  const hint = document.getElementById('message-hint');
  const count = document.getElementById('message-count');
  const status = document.getElementById('form-status');
  const send = form.querySelector('.send');
  const errs = {
    reason: document.getElementById('reason-err'),
    message: document.getElementById('message-err'),
    email: document.getElementById('email-err'),
  };
  const MAX = 2000;
  const MIN = 10;

  // A prompt for each reason, so nobody stares at an empty box.
  const prompts = {
    correction: 'Which page, and what looks wrong? A link to the official source helps us fix it faster.',
    question: 'Ask anything about protecting your business. Plain English is perfect.',
    feedback: 'What helped, what was confusing, and what would make this more useful for your team?',
    other: 'Tell us what is on your mind. A few sentences are enough.',
    privacy: 'Tell us what concerns you about how we handle your information, or what you would like us to do. Leave an email address so we can acknowledge it.',
  };

  const messages = {
    bad_origin: 'Something went wrong on our side. Please reload the page and try again.',
    too_large: 'Your message is too long. Please shorten it and try again.',
    bad_request: 'Something went wrong on our side. Please try again.',
    bot_check_missing: 'Please wait a moment for the security check to finish, then send again.',
    bot_check_failed: 'The security check didn\'t work this time. Please try again.',
    bad_reason: 'Please choose what your message is about.',
    message_too_short: 'Please write a little more, at least 10 characters.',
    message_too_long: 'Please keep your message under 2,000 characters.',
    bad_email: 'That email address doesn\'t look right. Check it, or leave the box empty.',
    server_error: 'Your message hasn\'t been sent. Please try again in a few minutes. Your text is still here.',
    network: 'Your message hasn\'t been sent. Check your connection and try again. Your text is still here.',
  };

  const fmt = (n) => n.toLocaleString('en-GB');
  const updateCount = () => {
    const n = message.value.length;
    count.textContent = `${fmt(n)} / ${fmt(MAX)}`;
  };

  form.addEventListener('change', (e) => {
    if (e.target.name === 'reason') {
      hint.textContent = prompts[e.target.value] || prompts.other;
      errs.reason.textContent = '';
    }
  });
  message.addEventListener('input', () => {
    updateCount();
    if (message.value.trim().length >= MIN) clear('message');
  });
  email.addEventListener('input', () => clear('email'));
  updateCount();

  function clear(name) {
    errs[name].textContent = '';
    const field = name === 'message' ? message : name === 'email' ? email : null;
    if (field) field.removeAttribute('aria-invalid');
  }

  function setError(name, text) {
    errs[name].textContent = text;
    const field = name === 'message' ? message : name === 'email' ? email : form.querySelector('input[name=reason]');
    if (name !== 'reason') field.setAttribute('aria-invalid', 'true');
    return field;
  }

  function validate() {
    let first = null;
    const flag = (name, text) => {
      const field = setError(name, text);
      if (!first) first = field;
    };
    if (!form.querySelector('input[name=reason]:checked')) flag('reason', messages.bad_reason);
    const text = message.value.trim();
    if (text.length < MIN) flag('message', messages.message_too_short);
    if (text.length > MAX) flag('message', messages.message_too_long);
    const mail = email.value.trim();
    if (mail && !email.checkValidity()) flag('email', messages.bad_email);
    if (first) first.focus();
    return !first;
  }

  const fieldFor = { bad_reason: 'reason', message_too_short: 'message', message_too_long: 'message', bad_email: 'email' };

  form.addEventListener('submit', async (e) => {
    e.preventDefault();
    status.textContent = '';
    status.classList.remove('bad');
    if (!validate()) return;

    send.disabled = true;
    send.textContent = 'Sending...';
    let code = 'network';
    try {
      const res = await fetch(form.action, { method: 'POST', body: new FormData(form), headers: { Accept: 'application/json' } });
      const data = await res.json().catch(() => ({}));
      if (res.ok && data.ok) {
        form.hidden = true;
        done.hidden = false;
        done.classList.add('show');
        done.focus();
        return;
      }
      code = data.error || 'server_error';
    } catch {
      code = 'network';
    } finally {
      send.disabled = false;
      send.textContent = 'Send my message';
    }

    // A Turnstile token can only be used once: get a fresh one for the next try.
    if (window.turnstile) {
      try { window.turnstile.reset(); } catch { /* widget not ready */ }
    }
    if (fieldFor[code]) {
      setError(fieldFor[code], messages[code]).focus();
    } else {
      status.textContent = messages[code] || messages.server_error;
      status.classList.add('bad');
    }
  });
})();
