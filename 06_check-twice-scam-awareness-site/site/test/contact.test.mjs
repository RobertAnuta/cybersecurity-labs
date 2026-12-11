// Run with: node --test test/
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import worker, { deleteOldMessages } from '../src/index.js';

const ORIGIN = 'https://check-twice.example.workers.dev';
let inserted;
let deleted;
let turnstileReply;

function makeEnv(extra = {}) {
  return {
    ALLOWED_ORIGINS: ORIGIN,
    TURNSTILE_HOSTNAMES: 'check-twice.example.workers.dev',
    TURNSTILE_SECRET: 'secret',
    RETENTION_DAYS: '90',
    ASSETS: { fetch: async () => new Response('asset') },
    DB: {
      prepare(sql) {
        return {
          bind(...args) {
            return {
              async run() {
                if (sql.startsWith('INSERT')) inserted.push(args);
                if (sql.startsWith('DELETE')) deleted.push(args);
                return { success: true };
              },
            };
          },
        };
      },
    },
    ...extra,
  };
}

function post(fields, headers = {}) {
  const body = new URLSearchParams(fields);
  return new Request(`${ORIGIN}/api/contact`, {
    method: 'POST',
    body,
    headers: { Origin: ORIGIN, 'Content-Type': 'application/x-www-form-urlencoded', ...headers },
  });
}

const good = {
  reason: 'correction',
  message: 'The Report Fraud number on the money card looks out of date.',
  email: 'owner@example.co.uk',
  website: '',
  'cf-turnstile-response': 'token',
};

beforeEach(() => {
  inserted = [];
  deleted = [];
  turnstileReply = { success: true, hostname: 'check-twice.example.workers.dev', action: 'contact' };
  globalThis.fetch = async () => new Response(JSON.stringify(turnstileReply));
});

test('valid message is stored without IP data', async () => {
  const res = await worker.fetch(post(good, { 'CF-Connecting-IP': '203.0.113.9' }), makeEnv());
  assert.equal(res.status, 200);
  assert.deepEqual(await res.json(), { ok: true });
  assert.equal(inserted.length, 1);
  const [, , reason, message, email] = inserted[0];
  assert.equal(reason, 'correction');
  assert.equal(message, good.message);
  assert.equal(email, 'owner@example.co.uk');
  assert.ok(!JSON.stringify(inserted).includes('203.0.113.9'));
});

test('reply email is optional', async () => {
  const res = await worker.fetch(post({ ...good, email: '' }), makeEnv());
  assert.equal(res.status, 200);
  assert.equal(inserted[0][4], null);
});

test('honeypot pretends success and stores nothing', async () => {
  const res = await worker.fetch(post({ ...good, website: 'http://spam.example' }), makeEnv());
  assert.equal(res.status, 200);
  assert.equal(inserted.length, 0);
});

test('wrong origin is refused', async () => {
  const res = await worker.fetch(post(good, { Origin: 'https://evil.example' }), makeEnv());
  assert.equal(res.status, 403);
  assert.equal(inserted.length, 0);
});

test('missing Turnstile token is refused', async () => {
  const res = await worker.fetch(post({ ...good, 'cf-turnstile-response': '' }), makeEnv());
  assert.equal(res.status, 400);
  assert.equal((await res.json()).error, 'bot_check_missing');
});

test('failed Turnstile check is refused', async () => {
  turnstileReply = { success: false };
  const res = await worker.fetch(post(good), makeEnv());
  assert.equal(res.status, 403);
  assert.equal(inserted.length, 0);
});

test('Turnstile token from another hostname is refused', async () => {
  turnstileReply = { success: true, hostname: 'other.example', action: 'contact' };
  const res = await worker.fetch(post(good), makeEnv());
  assert.equal(res.status, 403);
});

test('missing secret fails closed', async () => {
  const res = await worker.fetch(post(good), makeEnv({ TURNSTILE_SECRET: '' }));
  assert.equal(res.status, 403);
});

test('validation rejects bad input', async () => {
  const cases = [
    [{ reason: 'sales' }, 'bad_reason'],
    [{ message: 'too short' }, 'message_too_short'],
    [{ message: 'x'.repeat(2001) }, 'message_too_long'],
    [{ email: 'not-an-email' }, 'bad_email'],
    [{ email: 'a@b.co<script>' }, 'bad_email'],
  ];
  for (const [change, code] of cases) {
    const res = await worker.fetch(post({ ...good, ...change }), makeEnv());
    assert.equal(res.status, 400, code);
    assert.equal((await res.json()).error, code);
  }
  assert.equal(inserted.length, 0);
});

test('oversized body is refused', async () => {
  const res = await worker.fetch(post(good, { 'Content-Length': String(20000) }), makeEnv());
  assert.equal(res.status, 413);
});

test('GET on the endpoint is not allowed', async () => {
  const res = await worker.fetch(new Request(`${ORIGIN}/api/contact`), makeEnv());
  assert.equal(res.status, 405);
});

test('plain form post without JavaScript is redirected back', async () => {
  const ok = await worker.fetch(post(good, { Accept: 'text/html' }), makeEnv());
  assert.equal(ok.status, 303);
  assert.equal(ok.headers.get('Location'), '/contact/?sent=1#done');
  const bad = await worker.fetch(post({ ...good, reason: 'x' }, { Accept: 'text/html' }), makeEnv());
  assert.equal(bad.headers.get('Location'), '/contact/?error=bad_reason#form');
});

test('other paths go to static assets', async () => {
  const res = await worker.fetch(new Request(`${ORIGIN}/report/`), makeEnv());
  assert.equal(await res.text(), 'asset');
});

test('clean-up deletes messages older than the retention period', async () => {
  await deleteOldMessages(makeEnv());
  assert.equal(deleted.length, 1);
  const cutoff = new Date(deleted[0][0]);
  const days = (Date.now() - cutoff.getTime()) / 86400000;
  assert.ok(days > 89.9 && days < 90.1);
});

test('accepts a privacy complaint as a reason', async () => {
  const { default: worker } = await import('../src/index.js');
  const env = makeEnv();
  const res = await worker.fetch(post({ ...good, reason: 'privacy' }), env);
  assert.equal(res.status, 200);
});
