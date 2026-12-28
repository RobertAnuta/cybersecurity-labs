// Run with: node --test test/
import { test, beforeEach } from 'node:test';
import assert from 'node:assert/strict';
import worker from '../src/index.js';
import { QUESTIONS, PASS_MARK } from '../src/questions.js';
import { verifyCertificate, issueCertificate, readPaper } from '../src/check.js';

const ORIGIN = 'https://checktwice.example';
const ANSWERS = Object.fromEntries(QUESTIONS.map((q) => [q.id, q.a]));
let turnstileReply;

function makeEnv(extra = {}) {
  return {
    ALLOWED_ORIGINS: ORIGIN,
    TURNSTILE_HOSTNAMES: 'checktwice.example',
    TURNSTILE_SECRET: 'secret',
    CERT_SECRET: 'test-cert-secret-0123456789',
    ASSETS: { fetch: async () => new Response('asset') },
    ...extra,
  };
}

beforeEach(() => {
  turnstileReply = { success: true, hostname: 'checktwice.example', action: 'check' };
  globalThis.fetch = async () => new Response(JSON.stringify(turnstileReply));
});

const get = (path) => new Request(ORIGIN + path);
const submit = (body, headers = {}) =>
  new Request(`${ORIGIN}/api/check/submit`, {
    method: 'POST',
    headers: { Origin: ORIGIN, 'Content-Type': 'application/json', ...headers },
    body: JSON.stringify(body),
  });

// A test clock: start() moves time on by 31 seconds, as if the person took time over the questions.
const realNow = Date.now;
let offset = 0;
Date.now = () => realNow() + offset;

async function startNoWait(env) {
  const res = await worker.fetch(get('/api/check/start'), env);
  return res.json();
}
async function start(env) {
  const data = await startNoWait(env);
  offset += 31 * 1000;
  return data;
}

test('answers sent within 30 seconds of starting are refused, with no certificate', async () => {
  const env = makeEnv();
  const { paper } = await startNoWait(env);
  const res = await worker.fetch(submit({ paper, answers: ANSWERS, turnstile: 'tok' }), env);
  assert.equal(res.status, 429);
  const out = await res.json();
  assert.equal(out.error, 'too_fast');
  assert.equal(out.certificate, undefined);
});

test('a paper has 10 questions and never includes the answers', async () => {
  const data = await start(makeEnv());
  assert.equal(data.questions.length, 10);
  assert.equal(new Set(data.questions.map((q) => q.id)).size, 10);
  for (const q of data.questions) assert.equal('a' in q, false);
  assert.equal(data.passMark, PASS_MARK);
});

test('all correct answers pass and return a certificate that verifies', async () => {
  const env = makeEnv();
  const { paper } = await start(env);
  const res = await worker.fetch(submit({ paper, answers: ANSWERS, turnstile: 'tok' }), env);
  const out = await res.json();
  assert.equal(out.passed, true);
  assert.equal(out.score, 100);
  assert.deepEqual(out.missedTopics, []);
  assert.match(out.certificate.code, /^CT-[0-9A-Z]{5}(-[0-9A-Z]{1,5}){5}$/);
  const v = await (await worker.fetch(get('/api/verify?c=' + encodeURIComponent(out.certificate.code)), env)).json();
  assert.equal(v.valid, true);
  assert.equal(v.expired, false);
  assert.equal(v.version, '1.0');
  assert.equal(v.date, out.certificate.date);
  assert.equal('score' in v, false);
});

test('a fail gives a score and topics, but no answers and no certificate', async () => {
  const env = makeEnv();
  const { paper, questions } = await start(env);
  const answers = Object.fromEntries(questions.map((q, i) => [q.id, i < 3 ? (ANSWERS[q.id] + 1) % q.o.length : ANSWERS[q.id]]));
  const out = await (await worker.fetch(submit({ paper, answers, turnstile: 'tok' }), env)).json();
  assert.equal(out.score, 70);
  assert.equal(out.passed, false);
  assert.equal(out.certificate, undefined);
  assert.ok(out.missedTopics.length >= 1);
  assert.ok(!JSON.stringify(out).includes('"a"'));
});

test('8 out of 10 is a pass', async () => {
  const env = makeEnv();
  const { paper, questions } = await start(env);
  const answers = Object.fromEntries(questions.map((q, i) => [q.id, i < 2 ? -1 : ANSWERS[q.id]]));
  const out = await (await worker.fetch(submit({ paper, answers, turnstile: 'tok' }), env)).json();
  assert.equal(out.score, 80);
  assert.equal(out.passed, true);
});

test('a tampered paper is refused', async () => {
  const env = makeEnv();
  const { paper } = await start(env);
  const [payload, sig] = paper.split('.');
  const fake = Buffer.from(JSON.stringify({ ids: QUESTIONS.slice(0, 10).map((q) => q.id), iat: Date.now() })).toString('base64url');
  const out = await (await worker.fetch(submit({ paper: `${fake}.${sig}`, answers: ANSWERS, turnstile: 'tok' }), env)).json();
  assert.equal(out.error, 'paper_expired');
  assert.ok(payload);
});

test('an old paper is refused', async () => {
  const env = makeEnv();
  const { paper } = await start(env);
  assert.equal(await readPaper(env, paper, Date.now() + 4 * 60 * 60 * 1000), null);
});

test('a paper signed with another secret is refused', async () => {
  const { paper } = await start(makeEnv({ CERT_SECRET: 'other-secret' }));
  const out = await (await worker.fetch(submit({ paper, answers: ANSWERS, turnstile: 'tok' }), makeEnv())).json();
  assert.equal(out.error, 'paper_expired');
});

test('submissions need the bot check and our own origin', async () => {
  const env = makeEnv();
  const { paper } = await start(env);
  let out = await (await worker.fetch(submit({ paper, answers: ANSWERS }), env)).json();
  assert.equal(out.error, 'bot_check_missing');
  turnstileReply = { success: false };
  out = await (await worker.fetch(submit({ paper, answers: ANSWERS, turnstile: 'tok' }), env)).json();
  assert.equal(out.error, 'bot_check_failed');
  turnstileReply = { success: true, hostname: 'checktwice.example', action: 'contact' };
  out = await (await worker.fetch(submit({ paper, answers: ANSWERS, turnstile: 'tok' }), env)).json();
  assert.equal(out.error, 'bot_check_failed');
  out = await (await worker.fetch(submit({ paper, answers: ANSWERS, turnstile: 'tok' }, { Origin: 'https://evil.example' }), env)).json();
  assert.equal(out.error, 'bad_origin');
});

test('the check fails closed without the signing secret', async () => {
  const env = makeEnv({ CERT_SECRET: undefined });
  assert.equal((await worker.fetch(get('/api/check/start'), env)).status, 503);
  assert.equal((await worker.fetch(get('/api/verify?c=CT-1'), env)).status, 503);
});

test('changed, made-up or empty codes do not verify', async () => {
  const env = makeEnv();
  const { code } = await issueCertificate(env);
  // Change one character in the middle, and separately only the padding bit in the last character.
  const i = 10;
  const swap = (c) => (c === '0' ? '1' : '0');
  const middle = code.slice(0, i) + swap(code[i]) + code.slice(i + 1);
  assert.equal((await verifyCertificate(env, middle)).valid, false);
  const B32 = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
  const last = B32[B32.indexOf(code.at(-1)) ^ 1];
  assert.equal((await verifyCertificate(env, code.slice(0, -1) + last)).valid, false);
  assert.equal((await verifyCertificate(env, 'CT-AAAAA-AAAAA-AAAAA-AAAAA-AAAAA-AAAA')).valid, false);
  assert.equal((await verifyCertificate(env, '')).valid, false);
  assert.equal((await verifyCertificate(makeEnv({ CERT_SECRET: 'other' }), code)).valid, false);
});

test('codes always verify, whatever random bytes they hold', async () => {
  const env = makeEnv();
  for (let n = 0; n < 200; n++) {
    const { code } = await issueCertificate(env);
    assert.equal((await verifyCertificate(env, code)).valid, true, code);
  }
});

test('codes are read the same in lower case and without dashes', async () => {
  const env = makeEnv();
  const { code } = await issueCertificate(env);
  assert.equal((await verifyCertificate(env, code.toLowerCase().replace(/-/g, ''))).valid, true);
});

test('a certificate expires after a year', async () => {
  const env = makeEnv();
  const { code } = await issueCertificate(env);
  const later = await verifyCertificate(env, code, Date.now() + 366 * 24 * 60 * 60 * 1000);
  assert.equal(later.valid, true);
  assert.equal(later.expired, true);
});

test('every question has a valid answer and topic', () => {
  assert.equal(QUESTIONS.length, 30);
  for (const q of QUESTIONS) {
    assert.ok(q.a >= 0 && q.a < q.o.length, q.id);
    assert.match(q.t, /^t[1-6]$/);
  }
});
