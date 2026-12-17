import crypto from 'crypto';
import nodemailer from 'nodemailer';
import { otpStore, sessionStore, accountStore, makeId, recordUserLogin } from '../store.js';

const OTP_TTL_MINUTES = Number(process.env.OTP_TTL_MINUTES || 10);
const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret';
const CREATOR_EMAIL = String(process.env.CREATOR_EMAIL || 'mark.aerolabs@gmail.com').toLowerCase();
const CREATOR_PASSWORD = String(process.env.CREATOR_PASSWORD || 'aerolab-creator-2026');

function b64url(input) {
  return Buffer.from(input).toString('base64url');
}
function sign(payload) {
  const header = b64url(JSON.stringify({ alg: 'HS256', typ: 'JWT' }));
  const body = b64url(JSON.stringify(payload));
  const sig = crypto.createHmac('sha256', JWT_SECRET).update(`${header}.${body}`).digest('base64url');
  return `${header}.${body}.${sig}`;
}
export function verifyToken(token) {
  try {
    const [header, body, sig] = String(token || '').split('.');
    if (!header || !body || !sig) return null;
    const expected = crypto.createHmac('sha256', JWT_SECRET).update(`${header}.${body}`).digest('base64url');
    const a = Buffer.from(sig);
    const b = Buffer.from(expected);
    if (a.length !== b.length || !crypto.timingSafeEqual(a, b)) return null;
    const payload = JSON.parse(Buffer.from(body, 'base64url').toString('utf8'));
    if (payload.exp && Date.now() > payload.exp) return null;
    const session = sessionStore.get(token);
    if (!session) return null;
    return { ...payload, token };
  } catch {
    return null;
  }
}

function getMailer() {
  const host = process.env.SMTP_HOST;
  const user = process.env.SMTP_USER;
  const pass = process.env.SMTP_PASS;
  if (!host || !user || !pass) return null;
  return nodemailer.createTransport({
    host,
    port: Number(process.env.SMTP_PORT || 587),
    secure: String(process.env.SMTP_SECURE || 'false') === 'true',
    auth: { user, pass },
  });
}

async function sendResendEmail({ to, subject, text, html }) {
  const from = process.env.RESEND_FROM_EMAIL || process.env.MAIL_FROM || 'AeroLab <onboarding@resend.dev>';
  const res = await fetch('https://api.resend.com/emails', {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${process.env.RESEND_API_KEY}`,
    },
    body: JSON.stringify({ from, to: [to], subject, text, html }),
  });
  if (!res.ok) {
    const detail = await res.text().catch(() => '');
    throw new Error(`Resend delivery failed (${res.status}): ${detail.slice(0, 160)}`);
  }
  return true;
}

function uniqueOtp(emailKey) {
  const now = Date.now();
  const active = new Set(
    [...otpStore.entries()]
      .filter(([key, rec]) => key !== emailKey && rec.expiresAt > now)
      .map(([, rec]) => rec.code)
  );
  let code;
  do {
    code = String(crypto.randomInt(100000, 1000000));
  } while (active.has(code));
  return code;
}

export async function sendOtp(email) {
  const key = email.toLowerCase();
  const code = uniqueOtp(key);
  const expiresAt = Date.now() + OTP_TTL_MINUTES * 60 * 1000;
  otpStore.set(key, { code, expiresAt, attempts: 0, sentAt: Date.now() });

  const from = process.env.RESEND_FROM_EMAIL || process.env.MAIL_FROM || process.env.SMTP_USER || 'AeroLab <onboarding@resend.dev>';
  const subject = 'Your AeroLab verification code';
  const text = `Your AeroLab OTP is: ${code}\n\nIt expires in ${OTP_TTL_MINUTES} minutes.\nIf you did not request this, you can ignore this email.`;
  const html = `<div style="font-family:Arial,sans-serif;line-height:1.6;color:#0b2236">
      <h2 style="margin:0 0 8px">AeroLab verification code</h2>
      <p>Use this one-time password to sign in:</p>
      <p style="font-size:28px;font-weight:700;letter-spacing:6px;margin:16px 0;color:#0b5ea8">${code}</p>
      <p>This code expires in <strong>${OTP_TTL_MINUTES} minutes</strong>.</p>
      <p style="color:#5b6f82;font-size:12px">If you did not request this, you can ignore this email.</p>
    </div>`;

  if (process.env.RESEND_API_KEY) {
    await sendResendEmail({ to: email, subject, text, html });
    return { delivered: true, demo: false, provider: 'resend' };
  }

  const mailer = getMailer();
  if (mailer) {
    await mailer.sendMail({ from, to: email, subject, text, html });
    return { delivered: true, demo: false, provider: 'smtp' };
  }
  // Demo fallback: log to console so the app works without an email provider configured.
  console.log(`[AEROLAB OTP] ${email} -> ${code} (expires ${OTP_TTL_MINUTES}m)`);
  return { delivered: false, demo: true, provider: 'demo', codeHint: 'Check the AeroLab server console for OTP (demo mode).' };
}

export function verifyOtp(email, otp, meta = {}) {
  const key = email.toLowerCase();
  const rec = otpStore.get(key);
  if (!rec) return { ok: false, reason: 'No OTP requested for this email.' };
  if (Date.now() > rec.expiresAt) { otpStore.delete(key); return { ok: false, reason: 'OTP expired. Please request a new one.' }; }
  if (rec.attempts >= 5) { otpStore.delete(key); return { ok: false, reason: 'Too many attempts. Please request a new OTP.' }; }
  if (String(otp).trim() !== rec.code) {
    rec.attempts += 1;
    otpStore.set(key, rec);
    return { ok: false, reason: 'Invalid OTP.' };
  }
  otpStore.delete(key);
  const name = key.split('@')[0].replace(/[._-]/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  const role = key === CREATOR_EMAIL ? 'creator' : 'student';
  const payload = { sub: key, email: key, name, role, iat: Date.now(), exp: Date.now() + 7 * 24 * 60 * 60 * 1000, sid: makeId('sess') };
  const token = sign(payload);
  sessionStore.set(token, { email: key, name, role, createdAt: Date.now() });
  recordUserLogin({ email: key, name, ip: meta.ip, userAgent: meta.userAgent });
  return { ok: true, token, user: { email: key, name, role } };
}

export function loginCreator(email, password, meta = {}) {
  const key = String(email || '').toLowerCase().trim();
  if (key !== CREATOR_EMAIL || String(password || '') !== CREATOR_PASSWORD) {
    return { ok: false, reason: 'Invalid creator credentials.' };
  }
  const name = 'Creator';
  const payload = { sub: key, email: key, name, role: 'creator', iat: Date.now(), exp: Date.now() + 7 * 24 * 60 * 60 * 1000, sid: makeId('sess') };
  const token = sign(payload);
  sessionStore.set(token, { email: key, name, role: 'creator', createdAt: Date.now() });
  recordUserLogin({ email: key, name, ip: meta.ip, userAgent: meta.userAgent });
  return { ok: true, token, user: { email: key, name, role: 'creator' } };
}

function hashPassword(password, salt = crypto.randomBytes(16).toString('hex')) {
  const hash = crypto.scryptSync(String(password), salt, 64).toString('hex');
  return { salt, hash };
}

function verifyPassword(password, salt, expectedHash) {
  const { hash } = hashPassword(password, salt);
  const a = Buffer.from(hash, 'hex');
  const b = Buffer.from(expectedHash, 'hex');
  return a.length === b.length && crypto.timingSafeEqual(a, b);
}

function issueToken({ email, name, role, meta = {} }) {
  const key = email.toLowerCase();
  const payload = { sub: key, email: key, name, role, iat: Date.now(), exp: Date.now() + 7 * 24 * 60 * 60 * 1000, sid: makeId('sess') };
  const token = sign(payload);
  sessionStore.set(token, { email: key, name, role, createdAt: Date.now() });
  recordUserLogin({ email: key, name, ip: meta.ip, userAgent: meta.userAgent });
  return { ok: true, token, user: { email: key, name, role } };
}

export function registerAccount({ email, password, name }, meta = {}) {
  const key = String(email || '').toLowerCase().trim();
  if (!key || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(key)) return { ok: false, reason: 'A valid email is required.' };
  if (!password || String(password).length < 6) return { ok: false, reason: 'Password must be at least 6 characters.' };
  if (accountStore.has(key)) return { ok: false, reason: 'Account already exists. Please log in.' };
  const displayName = String(name || '').trim() || key.split('@')[0].replace(/[._-]/g, ' ').replace(/\b\w/g, c => c.toUpperCase());
  const { salt, hash } = hashPassword(password);
  accountStore.set(key, { email: key, name: displayName, passwordHash: hash, salt, createdAt: new Date().toISOString(), lastLoginAt: null });
  const role = key === CREATOR_EMAIL ? 'creator' : 'student';
  const issued = issueToken({ email: key, name: displayName, role, meta });
  const rec = accountStore.get(key); rec.lastLoginAt = new Date().toISOString(); accountStore.set(key, rec);
  return issued;
}

export function loginAccount({ email, password }, meta = {}) {
  const key = String(email || '').toLowerCase().trim();
  const rec = accountStore.get(key);
  if (!rec) return { ok: false, reason: 'No account found for this email. Please create an account.' };
  if (!verifyPassword(password || '', rec.salt, rec.passwordHash)) return { ok: false, reason: 'Invalid email or password.' };
  rec.lastLoginAt = new Date().toISOString();
  accountStore.set(key, rec);
  const role = key === CREATOR_EMAIL ? 'creator' : 'student';
  return issueToken({ email: key, name: rec.name, role, meta });
}

export function authRequired(req, res, next) {
  const header = req.headers.authorization || '';
  const token = header.startsWith('Bearer ') ? header.slice(7) : null;
  const payload = token ? verifyToken(token) : null;
  if (!payload) return res.status(401).json({ error: 'Unauthorized' });
  req.user = payload;
  next();
}

export function creatorRequired(req, res, next) {
  if (!req.user || req.user.role !== 'creator') return res.status(403).json({ error: 'Creator access only' });
  next();
}

export function getCreatorEmail() { return CREATOR_EMAIL; }
