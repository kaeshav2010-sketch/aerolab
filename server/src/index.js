import 'dotenv/config';
import express from 'express';
import cors from 'cors';
import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import { z } from 'zod';
import { aircraft, categories } from './data/aircraft.js';
import { sendOtp, verifyOtp, authRequired, creatorRequired, loginCreator, getCreatorEmail, registerAccount, loginAccount } from './services/auth.js';
import { smartSearchAircraft, describeSite, helpDeskAnswer, getAnimationProfile, explainCalculation, getFormulas } from './services/aiEngine.js';
import { computeAirflow } from './services/mechanics.js';
import { helpStore, descriptionStore, usersStore, activityStore, makeId, recordActivity } from './store.js';

const app = express();
const PORT = Number(process.env.PORT || 8787);
const CLIENT_ORIGIN = process.env.CLIENT_ORIGIN || process.env.RENDER_EXTERNAL_URL || '';
const MAX_VISITS_PER_IP = 10;
const ipAccess = new Map();

function clientIp(req) {
  return (req.headers['x-forwarded-for']?.toString().split(',')[0].trim() || req.socket.remoteAddress || 'unknown');
}

app.use(cors({ origin: CLIENT_ORIGIN || true, credentials: true }));
app.use(express.json({ limit: '1mb' }));

// Demo access limit: allow 10 website page visits per IP address.
app.use((req, res, next) => {
  if (req.method !== 'GET' || req.path.startsWith('/api/')) return next();
  if (path.extname(req.path)) return next(); // static assets
  const ip = clientIp(req);
  const n = (ipAccess.get(ip) || 0) + 1;
  ipAccess.set(ip, n);
  if (n > MAX_VISITS_PER_IP) {
    return res.status(429).type('html').send(`<!doctype html><html><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>AeroLab access limit</title><style>body{margin:0;min-height:100vh;display:grid;place-items:center;background:#071a2b;color:#e7f3fb;font-family:Arial,sans-serif;padding:24px}.card{max-width:560px;background:#0d2438;border:1px solid #26445d;border-radius:18px;padding:28px}h1{margin:0 0 10px;font-size:28px}p{margin:0;color:#a9c2d5;line-height:1.7}.tag{display:inline-block;margin-bottom:14px;padding:6px 10px;border-radius:999px;background:#112d45;color:#7fd3ff;font-size:12px;font-weight:700;letter-spacing:.08em;text-transform:uppercase}</style></head><body><div class="card"><div class="tag">AeroLab demo</div><h1>Demo access limit reached</h1><p>This IP address has used its 10 demo visits. Please contact the AeroLab team for full access.</p></div></body></html>`);
  }
  res.setHeader('X-AeroLab-Demo-Visits-Remaining', String(Math.max(0, MAX_VISITS_PER_IP - n)));
  next();
});

app.get('/api/health', (_req, res) => res.json({ ok: true, name: 'AeroLab API', time: new Date().toISOString() }));

// AUTH
app.post('/api/auth/send-otp', async (req, res) => {
  const schema = z.object({ email: z.string().email() });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Valid email is required.' });
  try {
    const result = await sendOtp(parsed.data.email.toLowerCase());
    res.json({ ok: true, message: result.demo ? 'OTP generated (demo mode). Check server console.' : 'OTP sent to your email.', ...result });
  } catch (e) {
    console.error('send-otp error', e);
    const detail = String(e?.message || '');
    res.status(500).json({
      error: detail.includes('Resend')
        ? 'OTP email failed. Verify your Resend sender domain, or use onboarding@resend.dev for your own account email.'
        : 'Failed to send OTP. Check email provider configuration.',
    });
  }
});

app.post('/api/auth/verify-otp', (req, res) => {
  const schema = z.object({ email: z.string().email(), otp: z.string().min(4).max(8) });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Email and OTP are required.' });
  const ip = req.headers['x-forwarded-for']?.toString().split(',')[0].trim() || req.socket.remoteAddress || '';
  const result = verifyOtp(parsed.data.email, parsed.data.otp, { ip, userAgent: req.headers['user-agent'] || '' });
  if (!result.ok) return res.status(400).json({ error: result.reason });
  recordActivity({ email: result.user.email, name: result.user.name, type: 'login', detail: 'Signed in with email OTP', meta: { role: result.user.role, ip } });
  res.json({ ok: true, token: result.token, user: result.user });
});

app.post('/api/auth/register', (req, res) => {
  const schema = z.object({ name: z.string().trim().min(1).max(80).optional(), email: z.string().email(), password: z.string().min(6).max(128) });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Valid email and a password (min 6 chars) are required.' });
  const ip = req.headers['x-forwarded-for']?.toString().split(',')[0].trim() || req.socket.remoteAddress || '';
  const result = registerAccount(parsed.data, { ip, userAgent: req.headers['user-agent'] || '' });
  if (!result.ok) return res.status(400).json({ error: result.reason });
  recordActivity({ email: result.user.email, name: result.user.name, type: 'signup', detail: 'Created account and signed in', meta: { role: result.user.role, ip } });
  res.json({ ok: true, token: result.token, user: result.user });
});

app.post('/api/auth/login', (req, res) => {
  const schema = z.object({ email: z.string().email(), password: z.string().min(1).max(128) });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Email and password are required.' });
  const ip = req.headers['x-forwarded-for']?.toString().split(',')[0].trim() || req.socket.remoteAddress || '';
  const result = loginAccount(parsed.data, { ip, userAgent: req.headers['user-agent'] || '' });
  if (!result.ok) return res.status(401).json({ error: result.reason });
  recordActivity({ email: result.user.email, name: result.user.name, type: 'login', detail: 'Signed in with email and password', meta: { role: result.user.role, ip } });
  res.json({ ok: true, token: result.token, user: result.user });
});

app.post('/api/auth/creator-login', (req, res) => {
  const schema = z.object({ email: z.string().email(), password: z.string().min(1) });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Email and password are required.' });
  const ip = req.headers['x-forwarded-for']?.toString().split(',')[0].trim() || req.socket.remoteAddress || '';
  const result = loginCreator(parsed.data.email, parsed.data.password, { ip, userAgent: req.headers['user-agent'] || '' });
  if (!result.ok) return res.status(401).json({ error: result.reason });
  recordActivity({ email: result.user.email, name: result.user.name, type: 'login', detail: 'Creator signed in with password', meta: { role: result.user.role, ip } });
  res.json({ ok: true, token: result.token, user: result.user });
});

app.get('/api/auth/me', authRequired, (req, res) => {
  res.json({ ok: true, user: { email: req.user.email, name: req.user.name, role: req.user.role || 'student' } });
});

app.get('/api/auth/creator-info', (_req, res) => {
  res.json({ ok: true, creatorEmail: getCreatorEmail() });
});

// CREATOR ONLY - users list
app.get('/api/admin/users', authRequired, creatorRequired, (_req, res) => {
  const users = Array.from(usersStore.values()).sort((a, b) => String(b.lastSeenAt).localeCompare(String(a.lastSeenAt)));
  res.json({ ok: true, total: users.length, users });
});

// AIRCRAFT
app.get('/api/aircraft', (req, res) => {
  const q = String(req.query.q || '').trim();
  const category = String(req.query.category || '').trim();
  let list = aircraft;
  if (category && category !== 'All') list = list.filter(a => a.category === category);
  if (q) {
    const nq = q.toLowerCase();
    list = list.filter(a => [a.name, a.manufacturer, a.category, a.role, a.engine, a.engineType, a.description, ...(a.features||[])].join(' ').toLowerCase().includes(nq));
  }
  res.json({ ok: true, total: list.length, categories, results: list });
});

app.get('/api/aircraft/search', async (req, res) => {
  const q = String(req.query.q || '').trim();
  if (!q) return res.json({ ok: true, query: q, results: aircraft.slice(0, 8), source: 'default', explanation: 'Showing featured aircraft. Type a name, feature, or detail to search.' });
  const out = await smartSearchAircraft(q);
  recordActivity({ email: req.user?.email || 'visitor', name: req.user?.name || 'visitor', type: 'search', detail: `Searched aircraft: ${q}`, meta: { query: q, results: out?.results?.length || 0, source: out?.source } });
  res.json({ ok: true, ...out });
});

app.get('/api/aircraft/:id', (req, res) => {
  const a = aircraft.find(x => x.id === req.params.id);
  if (!a) return res.status(404).json({ error: 'Aircraft not found' });
  res.json({ ok: true, aircraft: a, animationProfile: getAnimationProfile(a.engineType) });
});

// AI / CONTENT
app.get('/api/ai/describe', async (req, res) => {
  try {
    const data = await describeSite();
    descriptionStore.unshift({ id: makeId('desc'), createdAt: new Date().toISOString(), headline: data?.ai?.headline, description: data?.ai?.description, highlights: data?.ai?.highlights, source: data?.source });
    recordActivity({ email: req.user?.email || 'visitor', name: req.user?.name || 'visitor', type: 'describe', detail: 'Generated AeroLab web description', meta: { source: data?.source } });
    res.json({ ok: true, ...data });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Failed to generate description' });
  }
});

// CREATOR ONLY - generated web descriptions history
app.get('/api/admin/descriptions', authRequired, creatorRequired, (_req, res) => {
  res.json({ ok: true, total: descriptionStore.length, descriptions: descriptionStore.slice(0, 50) });
});

// CREATOR ONLY - activity log (who logged in, what they tried)
app.get('/api/admin/activity', authRequired, creatorRequired, (_req, res) => {
  res.json({ ok: true, total: activityStore.length, activity: activityStore.slice(0, 200), helpRequests: helpStore.slice(0, 100) });
});

app.post('/api/ai/help', async (req, res) => {
  const schema = z.object({ name: z.string().optional(), email: z.string().optional(), topic: z.string().optional(), message: z.string().min(2) });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Message is required.' });
  try {
    const out = await helpDeskAnswer(parsed.data);
    const record = { id: makeId('help'), ...parsed.data, answer: out.answer, source: out.source, createdAt: new Date().toISOString() };
    helpStore.unshift(record);
    recordActivity({ email: parsed.data.email || 'visitor', name: parsed.data.name || 'visitor', type: 'help', detail: `Help desk: ${parsed.data.topic || 'General'}`, meta: { topic: parsed.data.topic || 'General', message: parsed.data.message, source: out.source } });
    res.json({ ok: true, ...out, id: record.id });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Help desk AI failed.' });
  }
});

app.get('/api/ai/formulas', (_req, res) => {
  res.json({ ok: true, formulas: getFormulas() });
});

app.post('/api/ai/calculate', async (req, res) => {
  const schema = z.object({
    formulaKey: z.string().default('lift'),
    inputs: z.object({
      speed: z.number().optional(),
      altitude: z.number().optional(),
      aoa: z.number().optional(),
      area: z.number().optional(),
      massFlow: z.number().optional(),
      ve: z.number().optional(),
      weightKg: z.number().optional(),
    }).optional()
  });
  const parsed = schema.safeParse(req.body);
  if (!parsed.success) return res.status(400).json({ error: 'Invalid calculation request.' });
  try {
    const out = await explainCalculation(parsed.data);
    if (out.error) return res.status(400).json({ error: out.error });
    recordActivity({ email: req.user?.email || 'visitor', name: req.user?.name || 'visitor', type: 'calculation', detail: `Calculated ${parsed.data.formulaKey}`, meta: { formulaKey: parsed.data.formulaKey, inputs: parsed.data.inputs || {}, source: out.source } });
    res.json({ ok: true, ...out });
  } catch (e) {
    console.error(e);
    res.status(500).json({ error: 'Calculation failed.' });
  }
});

app.get('/api/ai/animation-profile', (req, res) => {
  const engineType = String(req.query.engineType || 'high-bypass-turbofan');
  const aircraftId = String(req.query.aircraftId || '');
  const a = aircraft.find(x => x.id === aircraftId);
  const profile = getAnimationProfile(a?.engineType || engineType);
  res.json({ ok: true, profile, aircraft: a || null });
});

app.post('/api/ai/simulate', (req, res) => {
  const inputs = req.body?.inputs || {};
  const result = computeAirflow(inputs);
  const engineType = String(req.body?.engineType || 'high-bypass-turbofan');
  const profile = getAnimationProfile(engineType);
  res.json({ ok: true, result, profile });
});

// In production the same service also serves the built React app (single deployed URL).
const distDir = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '../../dist');
if (fs.existsSync(distDir)) {
  app.use(express.static(distDir));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api/')) return next();
    res.sendFile(path.join(distDir, 'index.html'));
  });
}

app.use((err, _req, res, _next) => {
  console.error(err);
  res.status(500).json({ error: 'Internal server error' });
});

app.listen(PORT, (err) => {
  if (err) {
    console.error('Failed to start server', err);
    process.exit(1);
  }
  console.log(`AeroLab API running on http://localhost:${PORT}`);
  console.log(`CORS origin: ${CLIENT_ORIGIN}`);
  console.log(`Creator email: ${getCreatorEmail()} (set CREATOR_EMAIL / CREATOR_PASSWORD in .env)`);
  if (!process.env.RESEND_API_KEY && !process.env.SMTP_HOST) console.log('Email provider not configured: OTP codes will be printed to this console (demo mode).');
  if (process.env.RESEND_API_KEY) console.log('OTP email provider: Resend API.');
  else if (process.env.SMTP_HOST) console.log('OTP email provider: SMTP relay.');
  if (process.env.OPENROUTER_API_KEY) console.log(`AI provider: OpenRouter (${process.env.OPENROUTER_MODEL || 'openrouter/free'}).`);
  else if (process.env.OPENAI_API_KEY) console.log(`AI provider: OpenAI-compatible (${process.env.OPENAI_MODEL || 'gpt-4o-mini'}).`);
  else console.log('AI provider: built-in AeroLab local engine fallback.');
});
