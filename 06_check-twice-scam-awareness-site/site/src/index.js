// Check Twice Worker
// Serves the static site from /public and handles four endpoints:
//   POST /api/contact      the anonymous "Spotted a mistake?" box
//   GET  /api/check/start  a new final-check paper (10 questions, no answers)
//   POST /api/check/submit grades a paper and, on a pass, issues a signed certificate code
//   GET  /api/verify       checks a certificate code
// Only the mistake box stores anything. The final check and certificates store nothing.
// The mistake box asks for no name or email address.
// Messages are checked by Cloudflare Turnstile (bot check), validated, and stored in D1.
// No IP address, user agent or cookie is stored. Old messages are deleted by a daily cron job.

import { startPaper, readPaper, grade, issueCertificate, verifyCertificate, PAPER_MIN_AGE_MS } from './check.js';

const PAGES = ['', '/report/', '/learn/', '/library/', '/toolkit/', '/privacy/'];
const MESSAGE_MIN = 10;
const MESSAGE_MAX = 1000;
const BODY_MAX_BYTES = 16 * 1024;
const CHECK_BODY_MAX_BYTES = 8 * 1024;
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
    if (url.pathname === '/api/check/start') {
      if (request.method !== 'GET') return json({ ok: false, error: 'method_not_allowed' }, 405, { Allow: 'GET' });
      if (!env.CERT_SECRET) return json({ ok: false, error: 'unavailable' }, 503);
      return json({ ok: true, ...(await startPaper(env)) });
    }
    if (url.pathname === '/api/check/submit') {
      if (request.method !== 'POST') return json({ ok: false, error: 'method_not_allowed' }, 405, { Allow: 'POST' });
      return handleSubmit(request, env);
    }
    if (url.pathname === '/api/verify') {
      if (request.method !== 'GET') return json({ ok: false, error: 'method_not_allowed' }, 405, { Allow: 'GET' });
      if (!env.CERT_SECRET) return json({ ok: false, error: 'unavailable' }, 503);
      return json({ ok: true, ...(await verifyCertificate(env, url.searchParams.get('c'))) });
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

export async function handleSubmit(request, env) {
  const origin = request.headers.get('Origin');
  if (!origin || !listVar(env.ALLOWED_ORIGINS).includes(origin)) return json({ ok: false, error: 'bad_origin' }, 403);
  if (!env.CERT_SECRET) return json({ ok: false, error: 'unavailable' }, 503);
  const length = Number(request.headers.get('Content-Length') || '0');
  if (length > CHECK_BODY_MAX_BYTES) return json({ ok: false, error: 'too_large' }, 413);

  let body;
  try {
    const raw = await request.text();
    if (raw.length > CHECK_BODY_MAX_BYTES) return json({ ok: false, error: 'too_large' }, 413);
    body = JSON.parse(raw);
  } catch {
    return json({ ok: false, error: 'bad_request' }, 400);
  }

  // A bot check on every submission stops anyone guessing answers by sending thousands of papers.
  const token = text(body.turnstile);
  if (!token) return json({ ok: false, error: 'bot_check_missing' }, 400);
  if (!(await verifyTurnstile(token, request, env, 'check'))) return json({ ok: false, error: 'bot_check_failed' }, 403);

  const paper = await readPaper(env, body.paper);
  if (!paper) return json({ ok: false, error: 'paper_expired' }, 400);
  if (Date.now() - paper.iat < PAPER_MIN_AGE_MS) return json({ ok: false, error: 'too_fast' }, 429);

  const result = grade(paper.ids, body.answers);
  const out = { ok: true, ...result };
  if (result.passed) out.certificate = await issueCertificate(env);
  return json(out);
}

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
  const human = await verifyTurnstile(token, request, env, 'contact');
  if (!human) return fail('bot_check_failed', 403);

  // 5. Validate the fields.
  const page = text(form.get('page'));
  const message = text(form.get('message'));

  if (!PAGES.includes(page)) return fail('bad_page');
  if (message.length < MESSAGE_MIN) return fail('message_too_short');
  if (message.length > MESSAGE_MAX) return fail('message_too_long');

  // 6. Store. Parameterised query, so the message can never become SQL.
  try {
    await env.DB.prepare(
      'INSERT INTO corrections (id, created_at, page, message) VALUES (?1, ?2, ?3, ?4)'
    )
      .bind(crypto.randomUUID(), new Date().toISOString(), page, message)
      .run();
  } catch (err) {
    console.error('D1 insert failed', err && err.message);
    return fail('server_error', 500);
  }

  return respond(wantsHtml, true, 'sent', 200);
}

export async function verifyTurnstile(token, request, env, action = 'contact') {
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
    if (env.TURNSTILE_HOSTNAMES && result.action && result.action !== action) return false;
    return true;
  } catch (err) {
    console.error('Turnstile check failed', err && err.message);
    return false;
  }
}

export async function deleteOldMessages(env) {
  const days = Number(env.RETENTION_DAYS || '90');
  const cutoff = new Date(Date.now() - days * 24 * 60 * 60 * 1000).toISOString();
  await env.DB.prepare('DELETE FROM corrections WHERE created_at < ?1').bind(cutoff).run();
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
