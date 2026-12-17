import { aircraft } from '../data/aircraft.js';
import { calculateByFormula, listFormulas } from './mechanics.js';

const OPENROUTER_API_KEY = process.env.OPENROUTER_API_KEY;
const OPENROUTER_MODELS = String(process.env.OPENROUTER_MODELS || process.env.OPENROUTER_MODEL || 'openrouter/free,nvidia/nemotron-3.5-lightning:free')
  .split(',').map(s => s.trim()).filter(Boolean);
const OPENROUTER_BASE_URL = (process.env.OPENROUTER_BASE_URL || 'https://openrouter.ai/api/v1').replace(/\/$/, '');

const OPENAI_API_KEY = process.env.OPENAI_API_KEY;
const OPENAI_MODEL = process.env.OPENAI_MODEL || 'gpt-4o-mini';
const OPENAI_BASE_URL = (process.env.OPENAI_BASE_URL || 'https://api.openai.com/v1').replace(/\/$/, '');

const AI_PROVIDER = OPENROUTER_API_KEY ? 'openrouter' : (OPENAI_API_KEY ? 'openai-compatible' : 'local-engine');
const AI_MODELS = OPENROUTER_API_KEY ? OPENROUTER_MODELS : [OPENAI_MODEL];
const AI_BASE_URL = OPENROUTER_API_KEY ? OPENROUTER_BASE_URL : OPENAI_BASE_URL;
const AI_KEY = OPENROUTER_API_KEY || OPENAI_API_KEY;

export function aiSource() { return AI_PROVIDER; }

function contentFromMessage(message) {
  const content = message?.content;
  if (typeof content === 'string' && content.trim()) return content.trim();
  if (Array.isArray(content)) {
    const text = content.map(p => typeof p === 'string' ? p : p?.text || '').join(' ').trim();
    if (text) return text;
  }
  const reasoning = Array.isArray(message?.reasoning_details)
    ? message.reasoning_details.map(r => r?.text || '').join(' ').trim()
    : message?.reasoning;
  return typeof reasoning === 'string' && reasoning.trim() ? reasoning.trim() : null;
}

async function callLLM(messages, { temperature = 0.4, maxTokens = 700 } = {}) {
  if (!AI_KEY) return null;
  const attempts = OPENROUTER_API_KEY ? [true, false] : [false];
  for (const model of AI_MODELS) {
    for (const disableReasoning of attempts) {
      const controller = new AbortController();
      const timer = setTimeout(() => controller.abort(), 9000);
      try {
        const headers = {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${AI_KEY}`,
        };
        if (OPENROUTER_API_KEY) {
          headers['HTTP-Referer'] = process.env.CLIENT_ORIGIN || 'http://localhost:5173';
          headers['X-Title'] = 'AeroLab';
        }
        const res = await fetch(`${AI_BASE_URL}/chat/completions`, {
          method: 'POST',
          headers,
          signal: controller.signal,
          body: JSON.stringify({
            model,
            temperature,
            max_tokens: maxTokens,
            messages,
            ...(OPENROUTER_API_KEY && disableReasoning ? { reasoning: { enabled: false } } : {}),
          }),
        });
        if (!res.ok) {
          const detail = await res.text().catch(() => '');
          if (OPENROUTER_API_KEY && disableReasoning && res.status === 400 && /reasoning/i.test(detail)) continue;
          console.error(`[AI] ${AI_PROVIDER}/${model} error`, res.status, detail.slice(0, 160));
          break;
        }
        const data = await res.json();
        const text = contentFromMessage(data?.choices?.[0]?.message);
        if (text) return text;
        console.error(`[AI] ${AI_PROVIDER}/${model} returned no content`);
      } catch (e) {
        console.error(`[AI] ${AI_PROVIDER}/${model} call failed`, e.message);
      } finally {
        clearTimeout(timer);
      }
    }
  }
  return null;
}

function normalize(s) { return String(s || '').toLowerCase().trim(); }
function tokens(s) { return normalize(s).split(/[^a-z0-9]+/).filter(Boolean); }

export function searchAircraft(query, limit = 8) {
  const q = normalize(query);
  const t = tokens(q);
  if (!q) return aircraft.slice(0, limit).map(a => ({ ...a, score: 0, matchReason: 'Featured aircraft' }));

  const scored = aircraft.map(a => {
    const hay = normalize([a.name, a.manufacturer, a.category, a.role, a.engine, a.engineType, a.description, ...(a.features||[]), ...(a.highlights||[])].join(' '));
    let score = 0;
    const reasons = [];
    if (normalize(a.name) === q || normalize(a.id) === q) { score += 100; reasons.push('exact name match'); }
    if (hay.includes(q)) { score += 30; reasons.push('matches your query'); }
    for (const tok of t) {
      if (!tok) continue;
      if (normalize(a.name).includes(tok)) { score += 12; reasons.push(`name: ${tok}`); }
      if (normalize(a.manufacturer).includes(tok)) { score += 8; reasons.push(`manufacturer: ${tok}`); }
      if (normalize(a.category).includes(tok)) { score += 8; reasons.push(`category: ${tok}`); }
      if (normalize(a.engineType).includes(tok)) { score += 10; reasons.push(`engine type: ${tok}`); }
      if ((a.features||[]).some(f => normalize(f).includes(tok))) { score += 7; reasons.push(`feature: ${tok}`); }
      if (normalize(a.description).includes(tok)) { score += 3; }
      if (normalize(a.engine).includes(tok)) { score += 6; reasons.push(`engine: ${tok}`); }
    }
    // semantic-ish hints
    if (t.includes('fast') || t.includes('supersonic')) { if (/fighter|mach|supersonic|afterburn/.test(hay)) score += 6; }
    if (t.includes('big') || t.includes('heavy') || t.includes('cargo')) { if (/cargo|transport|heavy|a400|c-17/.test(hay)) score += 6; }
    if (t.includes('training') || t.includes('small')) { if (/trainer|cessna|general/.test(hay)) score += 6; }
    if (t.includes('helicopter') || t.includes('rotor') || t.includes('hover')) { if (/helicopter|rotor|turboshaft/.test(hay)) score += 10; }
    if (t.includes('drone') || t.includes('uav') || t.includes('unmanned')) { if (/uav|drone|unmanned/.test(hay)) score += 10; }
    if (t.includes('passenger') || t.includes('airliner') || t.includes('commercial')) { if (/commercial|airliner|passenger/.test(hay)) score += 8; }
    if (t.includes('propeller') || t.includes('turboprop')) { if (/turboprop|propeller|piston/.test(hay)) score += 10; }

    return { ...a, score, matchReason: [...new Set(reasons)].slice(0, 4).join(', ') || 'related match' };
  }).filter(a => a.score > 0).sort((a,b) => b.score - a.score).slice(0, limit);

  return scored;
}

export async function smartSearchAircraft(query) {
  const local = searchAircraft(query, 8);
  // If LLM available, ask it to rerank/pick best ids from catalog (safe: only returns ids)
  const llm = await callLLM([
    { role: 'system', content: 'You are an aerospace assistant. Given a user query and an aircraft catalog, return JSON only: {"ids":["id1",...],"explanation":"short reason"}. Pick up to 6 best matching aircraft ids from the catalog. Match by name, features, engine type, role, or described details. No extra text.' },
    { role: 'user', content: JSON.stringify({ query, catalog: aircraft.map(a => ({ id:a.id, name:a.name, category:a.category, engineType:a.engineType, engine:a.engine, role:a.role, features:a.features, description:a.description })) }) }
  ], { temperature: 0.1 });
  if (llm) {
    try {
      const parsed = JSON.parse(llm.match(/\{[\s\S]*\}/)?.[0] || llm);
      const ids = Array.isArray(parsed.ids) ? parsed.ids : [];
      const byId = new Map(aircraft.map(a => [a.id, a]));
      const picked = ids.map(id => byId.get(id)).filter(Boolean).map(a => ({ ...a, score: 100, matchReason: parsed.explanation || 'AI matched your description' }));
      if (picked.length) {
        const merged = [...picked];
        for (const a of local) if (!merged.some(m => m.id === a.id)) merged.push(a);
        const results = merged.slice(0, 8);
        return {
          query,
          results,
          source: `${AI_PROVIDER}+catalog`,
          explanation: `${parsed.explanation || 'AI-ranked aircraft matches.'} Showing ${results.length} closest catalog models.`,
        };
      }
    } catch { /* fall back */ }
  }
  const explanation = local.length
    ? `Found ${local.length} aircraft matching "${query}" by name/features/details.`
    : `No strong match for "${query}". Try name (A320), feature (delta wing), or detail (twin engine turboprop).`;
  return { query, results: local, source: 'local-engine', explanation };
}

export async function describeSite() {
  const base = {
    name: 'AeroLab',
    audience: 'Aerospace engineering students',
    description: 'AeroLab is an interactive learning studio that helps aerospace engineering students understand aircraft mechanics. It combines visual airflow simulations, clickable engine/airframe parts, aircraft model discovery, and live mechanics calculations so learners can see how lift, drag, thrust, and propulsion work in practice.',
    pillars: [
      { title: 'Visualize Airflow', text: 'Watch air move over wings and through engines with interactive simulations.' },
      { title: 'Explore Aircraft', text: 'Browse aircraft by category and study real configuration details.' },
      { title: 'Calculate Mechanics', text: 'Use live formulas for lift, drag, thrust, Mach number, and force projection.' },
      { title: 'AI-assisted Learning', text: 'Get explanations, search help, and guided answers from the AeroLab AI engine.' }
    ]
  };
  const llm = await callLLM([
    { role: 'system', content: 'You are AeroLab AI. Return JSON only: {"headline":"...","description":"2-3 sentences","highlights":["..."]} describing an educational aircraft mechanics website for aerospace engineering students. Be accurate and inspiring.' },
    { role: 'user', content: 'Describe AeroLab website.' }
  ]);
  if (llm) {
    try { const p = JSON.parse(llm.match(/\{[\s\S]*\}/)?.[0] || llm); return { ...base, ai: p, source: AI_PROVIDER }; } catch {}
  }
  return { ...base, ai: { headline: 'See how aircraft really work.', description: base.description, highlights: base.pillars.map(p=>p.title) }, source: 'local-engine' };
}

export async function helpDeskAnswer({ name, email, topic, message }) {
  const context = `AeroLab features: email OTP login, Discover aircraft models grouped into Commercial, Military, Cargo, General Aviation, Helicopter, UAV, Business, Trainer, Agricultural, and Research categories, smart search by name/features/details, Experience lab with clickable aircraft parts (fan, compressor, combustor, turbine, nozzle, wing), airflow animation differing by engine type, mechanics sidebar with calculations (lift, drag, thrust, Bernoulli, Mach) including formula, derivation, YouTube link, final answer and how it works.`;
  const llm = await callLLM([
    { role: 'system', content: `You are AeroLab's help desk AI for aerospace engineering students. Be clear, practical, and friendly. Answer using the site context. If it's a login/OTP issue, give steps. Keep answer under 180 words.\nContext: ${context}` },
    { role: 'user', content: `Name: ${name||'Student'}\nEmail: ${email||''}\nTopic: ${topic||'General'}\nMessage: ${message}` }
  ], { temperature: 0.3 });
  if (llm) return { answer: llm, source: AI_PROVIDER };

  // fallback rule-based
  const m = normalize(message + ' ' + topic);
  let answer = "Thanks for reaching out to AeroLab Help Desk. ";
  if (/otp|code|verify|login|sign/.test(m)) answer += "For login: enter your email, press Send OTP, then enter the 6-digit code sent to your email. If you don't see it, check spam and wait 30 seconds to resend. In demo mode (no email provider configured), the OTP is shown in the AeroLab server console.";
  else if (/search|find|aircraft|model/.test(m)) answer += "Use Discover search to type an aircraft name (e.g., A320), a feature (delta wing, twin engine), or details (supersonic fighter, turboprop cargo). The AI search matches your description to aircraft models.";
  else if (/animation|airflow|engine|part|click/.test(m)) answer += "Open Experience, then click a part on the 3D aircraft model or the part buttons (fan, compressor, combustor, turbine, nozzle, wing). The animation and explanation update for that part and the selected engine type.";
  else if (/calculat|formula|lift|drag|thrust|mach|bernoulli/.test(m)) answer += "Open the Calculations menu in the Experience sidebar. Choose a formula to see the formula, derivation, a YouTube derivation link, the final answer, and how it works based on your inputs.";
  else answer += "You can explore Discover for aircraft models, use Experience to click parts and watch airflow/engine simulations, and use Calculations to see formulas, derivations, videos, and live answers. Tell me which aircraft or concept you're studying and I can guide you.";
  return { answer, source: 'local-engine' };
}

export function getAnimationProfile(engineType) {
  const map = {
    'high-bypass-turbofan': {
      engineType, label: 'High-bypass turbofan', fanSpeed: 1.0, coreSpeed: 0.9, bypassRatio: 0.75, exhaustTemp: 0.55, hasAfterburner: false, hasPropeller: false, hasRotor: false,
      particleColors: { bypass: 'rgba(124,247,197,', core: 'rgba(255,170,120,', exhaust: 'rgba(255,184,107,', wing: 'rgba(140,210,255,' },
      note: 'Large bypass flow produces most thrust efficiently; core drives the fan.'
    },
    'afterburning-turbofan': {
      engineType, label: 'Afterburning turbofan', fanSpeed: 1.4, coreSpeed: 1.3, bypassRatio: 0.35, exhaustTemp: 1.0, hasAfterburner: true, hasPropeller: false, hasRotor: false,
      particleColors: { bypass: 'rgba(140,210,255,', core: 'rgba(255,150,90,', exhaust: 'rgba(255,120,80,', wing: 'rgba(140,210,255,' },
      note: 'Hotter, faster exhaust and afterburner boost for supersonic/thrust-demanding flight.'
    },
    'turboprop': {
      engineType, label: 'Turboprop', fanSpeed: 0.8, coreSpeed: 0.8, bypassRatio: 0.1, exhaustTemp: 0.45, hasAfterburner: false, hasPropeller: true, hasRotor: false,
      particleColors: { bypass: 'rgba(124,247,197,', core: 'rgba(255,190,120,', exhaust: 'rgba(255,210,140,', wing: 'rgba(140,210,255,' },
      note: 'Turbine drives a propeller; most thrust comes from prop wash rather than jet exhaust.'
    },
    'piston-prop': {
      engineType, label: 'Piston propeller', fanSpeed: 0.7, coreSpeed: 0.0, bypassRatio: 0.0, exhaustTemp: 0.2, hasAfterburner: false, hasPropeller: true, hasRotor: false,
      particleColors: { bypass: 'rgba(124,247,197,', core: 'rgba(200,200,200,', exhaust: 'rgba(200,200,200,', wing: 'rgba(140,210,255,' },
      note: 'Piston engine turns a propeller; thrust is produced by accelerating air backward.'
    },
    'turboshaft': {
      engineType, label: 'Turboshaft / rotor', fanSpeed: 0.9, coreSpeed: 0.9, bypassRatio: 0.0, exhaustTemp: 0.5, hasAfterburner: false, hasPropeller: false, hasRotor: true,
      particleColors: { bypass: 'rgba(124,247,197,', core: 'rgba(255,180,120,', exhaust: 'rgba(255,210,150,', wing: 'rgba(140,210,255,' },
      note: 'Turboshaft power drives a rotor; rotor downwash generates lift/thrust for hover and flight.'
    },
    'turbojet-afterburning': {
      engineType, label: 'Afterburning turbojet', fanSpeed: 0.5, coreSpeed: 1.4, bypassRatio: 0.0, exhaustTemp: 1.0, hasAfterburner: true, hasPropeller: false, hasRotor: false,
      particleColors: { bypass: 'rgba(140,210,255,', core: 'rgba(255,130,80,', exhaust: 'rgba(255,90,60,', wing: 'rgba(140,210,255,' },
      note: 'Little or no bypass air: all flow passes through the hot core, with afterburning for maximum exhaust velocity.'
    }
  };
  return map[engineType] || map['high-bypass-turbofan'];
}

export async function explainCalculation({ formulaKey, inputs }) {
  const calc = calculateByFormula(formulaKey, inputs);
  if (!calc) return { error: 'Unknown formula' };
  const llm = await callLLM([
    { role: 'system', content: 'You are an aerospace calculation tutor. Explain clearly in 3-5 short sentences. Include what the result means physically. No markdown headings.' },
    { role: 'user', content: JSON.stringify({ formula: calc.name, formulaText: calc.formula, inputs: calc.inputs, result: calc.resultDisplay, context: { lift: calc.context.lift, drag: calc.context.drag, thrust: calc.context.thrust, mach: calc.context.mach } }) }
  ], { temperature: 0.2 });
  return { ...calc, aiExplanation: llm || calc.howItWorks, source: llm ? AI_PROVIDER : 'local-engine' };
}

export function getFormulas() { return listFormulas(); }
