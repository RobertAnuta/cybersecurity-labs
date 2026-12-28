// The final check and its certificates.
// Nothing here is stored. A paper and a certificate are both signed with HMAC (a keyed hash),
// so the Worker can later prove it issued them without keeping any record.
//
// Paper:       base64url(JSON {ids, iat}) + "." + base64url(HMAC("paper|" + payload))
// Certificate: 8 bytes [format, day (2 bytes), version major, version minor, 3 random bytes]
//              + the first 10 bytes of HMAC("cert|" + those 8 bytes), written in Crockford base32.
// The certificate holds no name, no score and no answers: only the pass date and content version.

import { QUESTIONS, TOPICS, CONTENT_VERSION, PASS_MARK, QUESTIONS_PER_PAPER } from './questions.js';

const PAPER_MAX_AGE_MS = 3 * 60 * 60 * 1000;
// Nobody honestly answers 10 questions this fast. Faster submissions are scripts, so they get no certificate.
export const PAPER_MIN_AGE_MS = 30 * 1000;
const EPOCH = Date.UTC(2026, 0, 1);
const DAY_MS = 24 * 60 * 60 * 1000;
const VALID_DAYS = 365;
const B32 = '0123456789ABCDEFGHJKMNPQRSTVWXYZ';
const enc = new TextEncoder();
const BY_ID = new Map(QUESTIONS.map((q) => [q.id, q]));

// Papers

export async function startPaper(env, now = Date.now()) {
  const pool = [...QUESTIONS];
  shuffle(pool);
  const picked = pool.slice(0, QUESTIONS_PER_PAPER);
  const payload = b64url(enc.encode(JSON.stringify({ ids: picked.map((q) => q.id), iat: now })));
  const sig = b64url(await hmac(env, 'paper|' + payload));
  return {
    paper: `${payload}.${sig}`,
    version: CONTENT_VERSION,
    passMark: PASS_MARK,
    questions: picked.map((q) => ({ id: q.id, q: q.q, o: q.o })),
  };
}

export async function readPaper(env, paper, now = Date.now()) {
  if (typeof paper !== 'string' || paper.length > 2000) return null;
  const [payload, sig] = paper.split('.');
  if (!payload || !sig) return null;
  const expected = await hmac(env, 'paper|' + payload);
  if (!sameBytes(expected, unb64url(sig))) return null;
  let data;
  try {
    data = JSON.parse(new TextDecoder().decode(unb64url(payload)));
  } catch {
    return null;
  }
  if (!Array.isArray(data.ids) || typeof data.iat !== 'number') return null;
  if (now - data.iat > PAPER_MAX_AGE_MS || data.iat - now > 60 * 1000) return null;
  if (data.ids.length !== QUESTIONS_PER_PAPER || !data.ids.every((id) => BY_ID.has(id))) return null;
  return data;
}

export function grade(ids, answers) {
  let right = 0;
  const missed = new Set();
  for (const id of ids) {
    const q = BY_ID.get(id);
    const given = answers && Object.prototype.hasOwnProperty.call(answers, id) ? Number(answers[id]) : -1;
    if (given === q.a) right += 1;
    else missed.add(q.t);
  }
  const score = Math.round((right / ids.length) * 100);
  return {
    score,
    passed: score >= PASS_MARK,
    // Topics only, never which question or which answer was right.
    missedTopics: [...missed].map((t) => ({ name: TOPICS[t].name, module: TOPICS[t].module })),
  };
}

// Certificates

export async function issueCertificate(env, now = Date.now()) {
  const day = Math.floor((now - EPOCH) / DAY_MS);
  const [major, minor] = CONTENT_VERSION.split('.').map(Number);
  const body = new Uint8Array(8);
  body[0] = 1;
  body[1] = (day >> 8) & 255;
  body[2] = day & 255;
  body[3] = major;
  body[4] = minor || 0;
  body.set(crypto.getRandomValues(new Uint8Array(3)), 5);
  const mac = (await hmac(env, concat(enc.encode('cert|'), body))).slice(0, 10);
  const code = formatCode(base32(concat(body, mac)));
  return { code, ...describe(day, major, minor) };
}

export async function verifyCertificate(env, code, now = Date.now()) {
  const bytes = unbase32(String(code || ''));
  if (!bytes || bytes.length !== 18 || bytes[0] !== 1) return { valid: false };
  const body = bytes.slice(0, 8);
  const mac = (await hmac(env, concat(enc.encode('cert|'), body))).slice(0, 10);
  if (!sameBytes(mac, bytes.slice(8))) return { valid: false };
  const day = (body[1] << 8) | body[2];
  const info = describe(day, body[3], body[4]);
  const expired = now > EPOCH + (day + VALID_DAYS) * DAY_MS;
  return { valid: true, expired, ...info };
}

function describe(day, major, minor) {
  const iso = (d) => new Date(EPOCH + d * DAY_MS).toISOString().slice(0, 10);
  return { date: iso(day), expires: iso(day + VALID_DAYS), version: `${major}.${minor}` };
}

// Helpers

async function hmac(env, data) {
  const key = await crypto.subtle.importKey('raw', enc.encode(env.CERT_SECRET), { name: 'HMAC', hash: 'SHA-256' }, false, ['sign']);
  const msg = typeof data === 'string' ? enc.encode(data) : data;
  return new Uint8Array(await crypto.subtle.sign('HMAC', key, msg));
}

function sameBytes(a, b) {
  if (!a || !b || a.length !== b.length) return false;
  let diff = 0;
  for (let i = 0; i < a.length; i++) diff |= a[i] ^ b[i];
  return diff === 0;
}

function concat(a, b) {
  const out = new Uint8Array(a.length + b.length);
  out.set(a);
  out.set(b, a.length);
  return out;
}

function shuffle(list) {
  for (let i = list.length - 1; i > 0; i--) {
    const r = new Uint32Array(1);
    crypto.getRandomValues(r);
    const j = r[0] % (i + 1);
    [list[i], list[j]] = [list[j], list[i]];
  }
}

function b64url(bytes) {
  let s = '';
  for (const b of bytes) s += String.fromCharCode(b);
  return btoa(s).replace(/\+/g, '-').replace(/\//g, '_').replace(/=+$/, '');
}

function unb64url(s) {
  try {
    const bin = atob(s.replace(/-/g, '+').replace(/_/g, '/'));
    return Uint8Array.from(bin, (c) => c.charCodeAt(0));
  } catch {
    return null;
  }
}

function base32(bytes) {
  let bits = 0;
  let value = 0;
  let out = '';
  for (const b of bytes) {
    value = (value << 8) | b;
    bits += 8;
    while (bits >= 5) {
      out += B32[(value >>> (bits - 5)) & 31];
      bits -= 5;
    }
  }
  if (bits > 0) out += B32[(value << (5 - bits)) & 31];
  return out;
}

function unbase32(code) {
  const clean = code.toUpperCase().replace(/^CT-?/, '').replace(/[-\s]/g, '').replace(/O/g, '0').replace(/[IL]/g, '1');
  if (!/^[0-9A-HJKMNP-TV-Z]{29}$/.test(clean)) return null;
  let bits = 0;
  let value = 0;
  const out = [];
  for (const ch of clean) {
    value = (value << 5) | B32.indexOf(ch);
    bits += 5;
    if (bits >= 8) {
      out.push((value >>> (bits - 8)) & 255);
      bits -= 8;
    }
  }
  // The last character carries one padding bit. It must be zero, so each certificate has exactly one valid spelling.
  if (bits > 0 && (value & ((1 << bits) - 1)) !== 0) return null;
  return new Uint8Array(out);
}

function formatCode(s) {
  return 'CT-' + s.match(/.{1,5}/g).join('-');
}
