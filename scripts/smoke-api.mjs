const base = 'http://localhost:8787';
const get = async (p) => { const r = await fetch(base + p); return { status: r.status, data: await r.json().catch(() => null) }; };
const post = async (p, body) => { const r = await fetch(base + p, { method: 'POST', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) }); return { status: r.status, data: await r.json().catch(() => null) }; };

const health = await get('/api/health');
const search = await get('/api/aircraft/search?q=delta%20wing%20fighter');
const calc = await post('/api/ai/calculate', { formulaKey: 'lift', inputs: { speed: 180, altitude: 2000, aoa: 5, area: 28 } });
const desc = await get('/api/ai/describe');
const help = await post('/api/ai/help', { name: 'Tester', email: 'test@example.edu', topic: 'Login', message: 'How does OTP login work?' });
const otp = await post('/api/auth/send-otp', { email: 'student@example.edu' });

console.log(JSON.stringify({ health, search: { status: search.status, count: search.data?.results?.length, source: search.data?.source }, calc: { status: calc.status, result: calc.data?.resultDisplay, source: calc.data?.source }, desc: { status: desc.status, source: desc.data?.source }, help: { status: help.status, source: help.data?.source, answer: help.data?.answer?.slice(0, 80) }, otp }, null, 2));
