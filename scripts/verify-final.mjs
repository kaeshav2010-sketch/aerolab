const base = 'http://localhost:8787';

const get = async (path, token) => {
  const res = await fetch(base + path, { headers: token ? { Authorization: `Bearer ${token}` } : {} });
  return { status: res.status, data: await res.json().catch(() => ({})) };
};
const post = async (path, body, token) => {
  const res = await fetch(base + path, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) },
    body: JSON.stringify(body),
  });
  return { status: res.status, data: await res.json().catch(() => ({})) };
};

const [health, aircraft, search, describe, help, calc, otpA, otpB, creator, denied] = await Promise.all([
  get('/api/health'),
  get('/api/aircraft'),
  get('/api/aircraft/search?q=delta%20wing%20fighter'),
  get('/api/ai/describe'),
  post('/api/ai/help', { name: 'Final', email: 'final@example.edu', topic: 'Experience', message: 'How do I test aircraft parts?' }),
  post('/api/ai/calculate', { formulaKey: 'lift', inputs: { speed: 180, altitude: 2000, aoa: 5, area: 28 } }),
  post('/api/auth/send-otp', { email: 'user-one@example.edu' }),
  post('/api/auth/send-otp', { email: 'user-two@example.edu' }),
  post('/api/auth/creator-login', { email: 'creator@aerolab.edu', password: 'aerolab-creator-2026' }),
  get('/api/admin/users'),
]);

const token = creator.data?.token;
const [adminUsers, adminDescriptions] = token
  ? await Promise.all([get('/api/admin/users', token), get('/api/admin/descriptions', token)])
  : [null, null];

console.log(JSON.stringify({
  health: health.status,
  catalog: { status: aircraft.status, total: aircraft.data?.total, categories: aircraft.data?.categories?.length },
  search: { status: search.status, results: search.data?.results?.length, source: search.data?.source },
  describe: { status: describe.status, source: describe.data?.source },
  help: { status: help.status, source: help.data?.source },
  calculation: { status: calc.status, source: calc.data?.source, answer: calc.data?.resultDisplay },
  otp: { first: otpA.status, second: otpB.status, providerA: otpA.data?.provider, providerB: otpB.data?.provider },
  auth: { creator: creator.status, role: creator.data?.user?.role, anonymousAdminBlocked: denied.status },
  admin: { users: adminUsers?.status, totalUsers: adminUsers?.data?.total, descriptions: adminDescriptions?.status, totalDescriptions: adminDescriptions?.data?.total },
}, null, 2));
