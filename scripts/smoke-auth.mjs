const base = 'http://localhost:8787';
const post = async (p, body, token) => { const r = await fetch(base + p, { method: 'POST', headers: { 'Content-Type': 'application/json', ...(token ? { Authorization: `Bearer ${token}` } : {}) }, body: JSON.stringify(body) }); return { status: r.status, data: await r.json().catch(() => null) }; };
const get = async (p, token) => { const r = await fetch(base + p, { headers: token ? { Authorization: `Bearer ${token}` } : {} }); return { status: r.status, data: await r.json().catch(() => null) }; };

const verified = await post('/api/auth/verify-otp', { email: 'student@example.edu', otp: '516441' });
const token = verified.data?.token;
const me = token ? await get('/api/auth/me', token) : null;
const denied = token ? await get('/api/admin/users', token) : null;
const creator = await post('/api/auth/creator-login', { email: 'creator@aerolab.edu', password: 'aerolab-creator-2026' });
const admin = creator.data?.token ? await get('/api/admin/users', creator.data.token) : null;
console.log(JSON.stringify({ verified: { status: verified.status, role: verified.data?.user?.role }, me: { status: me?.status }, denied: { status: denied?.status, error: denied?.data?.error }, creator: { status: creator.status, role: creator.data?.user?.role }, admin: { status: admin?.status, total: admin?.data?.total } }, null, 2));
