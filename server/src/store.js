// Simple in-memory store (swap with DB in production)
export const otpStore = new Map(); // email -> { code, expiresAt, attempts }
export const sessionStore = new Map(); // token -> { email, name, createdAt, role }
export const helpStore = []; // { id, name, email, topic, message, answer, createdAt }
export const descriptionStore = []; // { id, headline, description, highlights, source, createdAt }
export const usersStore = new Map(); // email -> { email, name, firstSeenAt, lastSeenAt, loginCount, lastIp, userAgent }
export const activityStore = []; // { id, email, name, type, detail, meta, createdAt }
export const accountStore = new Map(); // email -> { email, name, passwordHash, salt, createdAt, lastLoginAt }

export function makeId(prefix = 'id') {
  return `${prefix}_${Date.now().toString(36)}_${Math.random().toString(36).slice(2, 9)}`;
}

export function recordActivity({ email, name, type, detail, meta }) {
  const rec = {
    id: makeId('act'),
    email: String(email || 'anonymous').toLowerCase(),
    name: name || email || 'anonymous',
    type: type || 'event',
    detail: detail || '',
    meta: meta || {},
    createdAt: new Date().toISOString(),
  };
  activityStore.unshift(rec);
  if (activityStore.length > 500) activityStore.length = 500;
  return rec;
}

export function recordUserLogin({ email, name, ip, userAgent }) {
  const key = String(email).toLowerCase();
  const now = new Date().toISOString();
  const existing = usersStore.get(key);
  if (existing) {
    existing.name = name || existing.name;
    existing.lastSeenAt = now;
    existing.loginCount = (existing.loginCount || 0) + 1;
    existing.lastIp = ip || existing.lastIp;
    existing.userAgent = userAgent || existing.userAgent;
    usersStore.set(key, existing);
    return existing;
  }
  const rec = { email: key, name: name || key, firstSeenAt: now, lastSeenAt: now, loginCount: 1, lastIp: ip || '', userAgent: userAgent || '' };
  usersStore.set(key, rec);
  return rec;
}
