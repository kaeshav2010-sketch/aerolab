const base = 'http://localhost:8787';

const req = async (path, options = {}) => {
  const res = await fetch(base + path, {
    ...options,
    headers: { 'Content-Type': 'application/json', ...(options.headers || {}) },
  });
  const data = await res.json().catch(() => null);
  return { status: res.status, data };
};

const get = (p, token) => req(p, token ? { headers: { Authorization: `Bearer ${token}` } } : {});
const post = (p, body, token) => req(p, {
  method: 'POST',
  body: JSON.stringify(body),
  ...(token ? { headers: { Authorization: `Bearer ${token}` } } : {}),
});

const health = await get('/api/health');
const aircraft = await get('/api/aircraft');
const search = await get('/api/aircraft/search?q=delta%20wing%20fighter');
const describeA = await get('/api/ai/describe');
const describeB = await get('/api/ai/describe');
const formulas = await get('/api/ai/formulas');
const calcInputs = { speed: 180, altitude: 2000, aoa: 5, area: 28, massFlow: 120, ve: 420 };
const calculations = {};
for (const f of formulas.data?.formulas || []) {
  const r = await post('/api/ai/calculate', { formulaKey: f.key, inputs: calcInputs });
  calculations[f.key] = { status: r.status, answer: r.data?.resultDisplay, video: !!r.data?.video?.url, derivation: r.data?.derivation?.length || 0 };
}
const engineTypes = ['high-bypass-turbofan', 'afterburning-turbofan', 'turboprop', 'piston-prop', 'turboshaft'];
const profiles = {};
for (const engineType of engineTypes) {
  const r = await get(`/api/ai/animation-profile?engineType=${encodeURIComponent(engineType)}`);
  profiles[engineType] = { status: r.status, label: r.data?.profile?.label, colors: !!r.data?.profile?.particleColors };
}
const help = await post('/api/ai/help', { name: 'Smoke', email: 'smoke@example.edu', topic: 'Calculations', message: 'How do I see a derivation video?' });
const otp = await post('/api/auth/send-otp', { email: 'smoke@example.edu' });
const creator = await post('/api/auth/creator-login', { email: 'creator@aerolab.edu', password: 'aerolab-creator-2026' });
const creatorToken = creator.data?.token;
const adminUsers = creatorToken ? await get('/api/admin/users', creatorToken) : null;
const adminDescriptions = creatorToken ? await get('/api/admin/descriptions', creatorToken) : null;
const denied = await get('/api/admin/descriptions');

console.log(JSON.stringify({
  health: health.status,
  aircraft: { status: aircraft.status, count: aircraft.data?.total },
  search: { status: search.status, count: search.data?.results?.length, source: search.data?.source },
  describe: { status: describeA.status, source: describeA.data?.source, secondStatus: describeB.status },
  formulas: { status: formulas.status, keys: (formulas.data?.formulas || []).map(f => f.key), calculations },
  profiles,
  help: { status: help.status, source: help.data?.source, storedId: !!help.data?.id },
  otp: { status: otp.status, demo: otp.data?.demo },
  creator: { status: creator.status, role: creator.data?.user?.role },
  adminUsers: { status: adminUsers?.status, total: adminUsers?.data?.total },
  adminDescriptions: { status: adminDescriptions?.status, total: adminDescriptions?.data?.total },
  anonymousAdminBlocked: denied.status,
}, null, 2));
