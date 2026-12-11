// Check Twice Worker
// Serves the static site from /public and handles one endpoint: POST /api/contact.
// Messages are checked by Cloudflare Turnstile (bot check), validated, and stored in D1.
// No IP address, user agent or cookie is stored. Old messages are deleted by a daily cron job.

const REASONS = ['correction', 'question', 'feedback', 'other', 'privacy'];
const MESSAGE_MIN = 10;
const MESSAGE_MAX = 2000;
const EMAIL_MAX = 254;
const BODY_MAX_BYTES = 16 * 1024;
const SITEVERIFY_URL = 'https://challenges.cloudflare.com/turnstile/v0/siteverify';

export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/contact') {
      if (request.method !== 'POST') {
        return json({ ok: false, error: 'method_not_allowed' }, 405, { Allow: 'POST' });
      }
      return handleContact(request, env);
    }
    if (url.pathname.startsWith('/api/')) {
      return json({ ok: false, error: 'not_found' }, 404);
    }
    return env.ASSETS.fetch(request);
  },

  async scheduled(controller, env) {
    await deleteOldMessages(env);
  },
};

export async function handleContact(request, env) {
  const wantsHtml = (request.headers.get('Accept') || '').includes('text/html');
  const fail = (code, status = 400) => respond(wantsHtml, false, code, status);

  // 1. Only accept requests from our own pages.
  const origin = request.headers.get('Origin');
  const allowed = listVar(env.ALLOWED_ORIGINS);
  if (!origin || !allowed.includes(origin)) return fail('bad_origin', 403);

  // 2. Refuse oversized bodies before reading them.
  const length = Number(request.headers.get('Content-Length') || '0');
  if (length > BODY_MAX_BYTES) return fail('too_large', 413);

  let form;
  try {
    form = await request.formData();
  } catch {
    return fail('bad_request');
  }

  // 3. Honeypot: people never see this field, bots often fill it.
  // Pretend it worked so the bot learns nothing, but store nothing.
  if (text(form.get('website'))) return respond(wantsHtml, true, 'sent', 200);

  // 4. Turnstile bot check, verified on the server.
  const token = text(form.get('cf-turnstile-response'));
  if (!token) return fail('bot_check_missing');
  const human = await verifyTurnstile(token, request, env);
  if (!human) return fail('bot_check_failed', 403);

  // 5. Validate the fields.
  const reason = text(form.get('reason'));
  const message = text(form.get('message'));
  const email = text(form.get('email'));

  if (!REASONS.includes(reason)) return fail('bad_reason');
  if (message.length < MESSAGE_MIN) return fail('message_too_short');
  if (message.length > MESSAGE_MAX) return fail('message_too_long');
  if (email && (email.length > EMAIL_MAX || !looksLikeEmail(email))) return fail('bad_email');

  // 6. Store. Parameterised query, so the message can never become SQL.
  try {
    await env.DB.prepare(
      'INSERT INTO messages (id, created_at, reason, message, reply_email) VALUES (?1, ?2, ?3, ?4, ?5)'
    )
      .bind(crypto.randomUUID(), new Date().toISOString(), reason, message, email || null)
      .run();
  } catch (err) {
    console.error('D1 insert failed', err && err.message);
    return fail('server_error', 500);
  }

  return respond(wantsHtml, true, 'sent', 200);
}

export async function verifyTurnstile(token, request, env) {
  if (!env.TURNSTILE_SECRET) {
    console.error('TURNSTILE_SECRET is not set');
    return false;
  }
  const body = new FormData();
  body.append('secret', env.TURNSTILE_SECRET);
  body.append('response', token);
  const ip = request.headers.get('CF-Connecting-IP');
  if (ip) body.append('remoteip', ip); // sent to Turnstile only, never stored
  body.append('idempotency_key', crypto.randomUUID());

  try {
    const res = await fetch(SITEVERIFY_URL, { method: 'POST', body });
    if (!res.ok) return false;
    const result = await res.json();
    if (!result.success) return false;
    const hostnames = listVar(env.TURNSTILE_HOSTNAMES);
    if (hostnames.length && !hostnames.includes(result.hostname)) return false;
    if (env.TURNSTILE_HOSTNAMES && result.action && result.action !== 'contact') return false;
    return true;
  } catch (err) {
    console.error('Turnstile check failed', err && err.message);
    return false;
  }
}

export async function deleteOldMessages(env) {
  const days = Number(env.RETENTION_DAYS || '90');
  const cutoff = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
  await env.DB.prepare('DELETE FROM messages WHERE created_at < ?1').bind(cutoff).run();
}

// Helpers

function text(value) {
  return typeof value === 'string' ? value.trim() : '';
}

function listVar(value) {
  return String(value || '')
    .split(',')
    .map((v) => v.trim())
    .filter(Boolean);
}

function looksLikeEmail(value) {
  return /^[^\s@<>()[\]\\,;:"]+@[^\s@<>()[\]\\,;:"]+\.[^\s@<>()[\]\\,;:"]{2,}$/.test(value);
}

function json(data, status = 200, extra = {}) {
  return new Response(JSON.stringify(data), {
    status,
    headers: {
      'Content-Type': 'application/json; charset=utf-8',
      'Cache-Control': 'no-store',
      'X-Content-Type-Options': 'nosniff',
      ...extra,
    },
  });
}

// JavaScript requests get JSON. A plain form post (no JavaScript) gets sent back to the page.
function respond(wantsHtml, ok, code, status) {
  if (wantsHtml) {
    const target = ok ? '/contact/?sent=1#done' : `/contact/?error=${encodeURIComponent(code)}#form`;
    return new Response(null, { status: 303, headers: { Location: target, 'Cache-Control': 'no-store' } });
  }
  return json(ok ? { ok: true } : { ok: false, error: code }, status);
}
