import { useEffect, useRef, useState } from 'react'
import { useSearchParams } from 'react-router-dom'
import { motion, AnimatePresence } from 'framer-motion'
import { Play, Pause, Wind, Gauge, RotateCcw, Activity, Fan, Box, Layers, Calculator, Youtube, ExternalLink, Sparkles, CheckCircle2 } from 'lucide-react'
import { aircraft as fallbackAircraft } from '../data/content'
import Aircraft3D from '../components/Aircraft3D'
import { api } from '../lib/api'
import { onImageError } from '../lib/images'
import './ExperiencePage.css'

type PartId = 'fan' | 'compressor' | 'combustor' | 'turbine' | 'nozzle' | 'wing' | 'fuselage' | 'cockpit' | 'tail'

type Part = {
  id: PartId
  label: string
  short: string
  color: string
  working: string[]
  details: string
  metricLabel: string
  metric: (s: Sim) => string
  modelName: string
  partNo: string
  spec: string
  videoUrl: string
  technicalName?: string
  keywords?: string
}

type Sim = {
  speed: number      // m/s
  altitude: number   // m
  aoa: number        // deg
  area: number       // m^2
  massFlow: number   // kg/s
  ve: number         // exhaust velocity m/s
}

function engineShort(engine: string) {
  return engine.replace(/^\d+\s*x\s*/i, '').split('/')[0].split(',')[0].replace(/\s+high-bypass turbofan.*/i,'').replace(/\s+turbofan.*/i,'').replace(/\s+turboprop.*/i,'').replace(/\s+piston.*/i,'').replace(/\s+turboshaft.*/i,'').replace(/\s+turbojet.*/i,'').trim();
}
function realPartInfo(partId: PartId, model: { name: string; engine: string; engineType: string; manufacturer: string; category: string }) {
  const e = model.engine;
  const es = engineShort(e);
  const n = model.name;
  const isProp = model.engineType === 'piston-prop';
  const isTurboProp = model.engineType === 'turboprop';
  const isHeli = model.engineType === 'turboshaft';
  const map: Record<PartId, {modelName:string; partNo:string; spec:string; technicalName:string; keywords:string}> = {
    fan: isProp
      ? { modelName: `${es} propeller`, partNo: `${es} propeller assembly`, technicalName: `${es} aircraft propeller (constant-speed propeller)`, spec: `Real propeller/air-intake system used on ${n}; converts piston-engine power into thrust.`, keywords: `${n} propeller, ${es} propeller, ${n} engine, aircraft propeller blade` }
      : isTurboProp
      ? { modelName: `${es} propeller & inlet`, partNo: `${es} propeller/inlet assembly`, technicalName: `${es} turboprop propeller and inlet`, spec: `Real turboprop propeller/inlet used on ${n}; propeller produces primary thrust.`, keywords: `${n} propeller, ${es} turboprop, ${n} engine inlet, turboprop propeller` }
      : isHeli
      ? { modelName: `${es} engine inlet / particle separator`, partNo: `${es} inlet assembly`, technicalName: `${es} turboshaft engine air inlet`, spec: `Real engine inlet/air-intake system used on ${n} (${e}).`, keywords: `${n} engine inlet, ${es} turboshaft, ${n} engine, helicopter engine inlet` }
      : { modelName: `${es} fan module`, partNo: `${es} fan/inlet assembly`, technicalName: `${es} turbofan fan and inlet module`, spec: `Real fan/inlet module used on ${n} (${e}); draws air and splits bypass/core flow.`, keywords: `${n} engine, ${es} fan blades, ${es} turbofan, ${n} inlet fan` },
    compressor: isProp
      ? { modelName: `${es} induction system`, partNo: `${es} intake/induction assembly`, technicalName: `${es} aircraft engine induction system (intake manifold/carburetor)`, spec: `Real induction/air-intake system for ${es} on ${n}.`, keywords: `${es} induction system, ${n} engine, Lycoming IO-360 intake, piston aircraft induction` }
      : isHeli
      ? { modelName: `${es} compressor section`, partNo: `${es} compressor module`, technicalName: `${es} turboshaft axial/centrifugal compressor`, spec: `Real compressor section of ${es} used on ${n}; compresses air for combustion.`, keywords: `${es} compressor, ${n} turboshaft, helicopter engine compressor, ${es} engine` }
      : { modelName: `${es} compressor module`, partNo: `${es} compressor section`, technicalName: `${es} ${isTurboProp ? 'turboprop' : 'turbofan'} compressor (LPC/HPC stages)`, spec: `Real compressor stages of ${es} used on ${n}; raises intake air pressure.`, keywords: `${es} compressor, ${n} engine compressor, ${es} LPC HPC, axial compressor` },
    combustor: isProp
      ? { modelName: `${es} cylinder combustion chamber`, partNo: `${es} cylinder assembly`, technicalName: `${es} piston engine cylinder/combustion chamber`, spec: `Real piston-engine combustion chambers/cylinders for ${es} on ${n}.`, keywords: `${es} cylinders, ${n} engine, piston engine combustion chamber, ${es} specs` }
      : { modelName: `${es} combustor`, partNo: `${es} combustion chamber`, technicalName: `${es} ${isHeli ? 'turboshaft' : isTurboProp ? 'turboprop' : 'gas turbine'} annular combustor`, spec: `Real combustion chamber used in ${es} on ${n}; mixes fuel and compressed air.`, keywords: `${es} combustor, ${n} engine combustion chamber, gas turbine combustor, ${es}` },
    turbine: isProp
      ? { modelName: `${es} crankshaft & exhaust valve train`, partNo: `${es} power section`, technicalName: `${es} crankshaft/power section`, spec: `Real power-delivery/crankshaft section for ${es} piston engine on ${n}.`, keywords: `${es} crankshaft, ${n} engine, Lycoming IO-360 power section, piston engine` }
      : isHeli
      ? { modelName: `${es} power turbine`, partNo: `${es} turbine module`, technicalName: `${es} turboshaft gas generator & power turbine`, spec: `Real turbine module of ${es} on ${n}; extracts energy to drive the rotor transmission.`, keywords: `${es} power turbine, ${n} engine turbine, turboshaft turbine, ${es}` }
      : { modelName: `${es} turbine module`, partNo: `${es} turbine section`, technicalName: `${es} ${isTurboProp ? 'turboprop' : 'turbofan'} HPT/LPT turbine section`, spec: `Real turbine stages of ${es} on ${n}; extract hot-gas energy to drive compressor/fan/propeller.`, keywords: `${es} turbine, ${n} engine turbine, HPT LPT, ${es} turbine blades` },
    nozzle: isProp
      ? { modelName: `${es} exhaust system`, partNo: `${es} exhaust pipe/muffler`, technicalName: `${es} aircraft exhaust manifold and muffler`, spec: `Real exhaust outlet system for ${es} on ${n}.`, keywords: `${es} exhaust system, ${n} exhaust, aircraft muffler, piston engine exhaust` }
      : isHeli
      ? { modelName: `${es} exhaust outlet`, partNo: `${es} exhaust assembly`, technicalName: `${es} turboshaft exhaust outlet`, spec: `Real exhaust outlet for ${es} on ${n}; discharges turbine exhaust gases.`, keywords: `${es} exhaust, ${n} engine exhaust, turboshaft exhaust outlet` }
      : { modelName: `${es} exhaust nozzle`, partNo: `${es} nozzle assembly`, technicalName: `${es} ${model.engineType === 'afterburning-turbofan' || model.engineType === 'turbojet-afterburning' ? 'variable-area exhaust nozzle (afterburner nozzle)' : 'turbofan exhaust nozzle'}`, spec: `Real exhaust nozzle used on ${es} (${n}); accelerates exhaust to produce thrust.`, keywords: `${es} nozzle, ${n} exhaust nozzle, jet engine nozzle, ${es} afterburner nozzle` },
    wing: isHeli
      ? { modelName: `${n} main rotor system`, partNo: `${n} main rotor assembly`, technicalName: `${n} main rotor blades and rotor hub`, spec: `Real main rotor lift system of ${n}; rotating airfoils generate lift and control.`, keywords: `${n} main rotor, ${n} rotor blades, helicopter rotor hub, ${n} specs` }
      : { modelName: `${n} wing assembly`, partNo: `${n} wing/airfoil assembly`, technicalName: `${n} wing (airfoil, flaps/ailerons, wing structure)`, spec: `Real wing assembly of ${n} by ${model.manufacturer}; generates lift and houses control surfaces.`, keywords: `${n} wing, ${n} airfoil, ${n} specifications, ${model.manufacturer} ${n} wing` },
    fuselage: { modelName: `${n} fuselage`, partNo: `${n} airframe structure`, technicalName: `${n} fuselage/airframe structure`, spec: `Real primary fuselage structure of ${n} by ${model.manufacturer}; carries payload, systems, and structural loads.`, keywords: `${n} fuselage, ${n} airframe, ${model.manufacturer} ${n} structure, ${n} specs` },
    cockpit: { modelName: `${n} cockpit / flight deck`, partNo: `${n} cockpit section`, technicalName: `${n} cockpit flight deck / nose section`, spec: `Real cockpit/flight-deck section of ${n}; controls, avionics, and crew station.`, keywords: `${n} cockpit, ${n} flight deck, ${n} avionics, ${model.manufacturer} ${n} cockpit` },
    tail: isHeli
      ? { modelName: `${n} tail rotor & tail boom`, partNo: `${n} tail assembly`, technicalName: `${n} tail boom and anti-torque tail rotor`, spec: `Real tail boom/tail-rotor assembly of ${n}; provides anti-torque and yaw control.`, keywords: `${n} tail rotor, ${n} tail boom, helicopter anti-torque rotor, ${n}` }
      : { modelName: `${n} empennage`, partNo: `${n} tail assembly`, technicalName: `${n} empennage (horizontal stabilizer, vertical stabilizer, elevator/rudder)`, spec: `Real tail/empennage of ${n}; provides pitch and yaw stability/control.`, keywords: `${n} empennage, ${n} tail, ${n} horizontal stabilizer, ${n} vertical stabilizer` },
  }
  return map[partId]
}

const PARTS: Part[] = [
  {
    id: 'fan',
    label: 'Fan / Inlet',
    short: 'Draws in air and splits it into bypass and core flow.',
    color: '#4fd1ff',
    working: [
      'Large fan blades rotate and pull ambient air into the engine inlet.',
      'The airflow splits: most bypasses the core (high-bypass thrust + efficiency), while the rest enters the core.',
      'Inlet geometry smooths and slows flow slightly to prepare it for compression.'
    ],
    details: 'The fan produces a big share of thrust in modern turbofans by accelerating a large mass of air at moderate speed. Bypass air also reduces noise and improves fuel efficiency.',
    metricLabel: 'Inlet mass flow',
    metric: (s) => `${(rho(s.altitude) * s.speed * s.area).toFixed(1)} kg/s`,
    modelName: 'Fan / Inlet Assembly',
    partNo: 'AL-FAN-01',
    spec: 'High-bypass fan stage; inlet lip + fan rotor + bypass splitter',
    videoUrl: 'https://www.youtube.com/watch?v=kz5kv0RfeUc'
  },
  {
    id: 'compressor',
    label: 'Compressor',
    short: 'Squeezes air to raise pressure and temperature.',
    color: '#7cc7ff',
    working: [
      'Rotating blades (rotors) add energy to the air, increasing velocity.',
      'Stationary blades (stators) slow the air and convert velocity into pressure.',
      'Multiple stages progressively compress the air for efficient combustion.'
    ],
    details: 'Compression raises pressure so fuel can burn efficiently. Higher pressure ratio generally means better thermal efficiency, but requires strong materials and precise aerodynamics.',
    metricLabel: 'Pressure rise (ideal)',
    metric: (s) => `${(1 + 0.000012 * s.speed * s.speed * 8).toFixed(2)}x (illustrative)`,
    modelName: 'Axial Compressor Module',
    partNo: 'AL-CMP-02',
    spec: 'Multi-stage axial compressor; rotor-stator pressure rise stages',
    videoUrl: 'https://www.youtube.com/watch?v=p1TqwAKwMuM'
  },
  {
    id: 'combustor',
    label: 'Combustor',
    short: 'Mixes fuel with compressed air and burns it.',
    color: '#ffb86b',
    working: [
      'Compressed air enters the combustion chamber and mixes with fuel.',
      'Ignition creates high-temperature, high-energy gas.',
      'The chamber is designed to keep stable flame while protecting walls with cooling airflow.'
    ],
    details: 'Combustion adds energy at nearly constant pressure (Brayton cycle). The hot expanding gases carry the energy that will drive the turbine and produce jet thrust.',
    metricLabel: 'Energy added (proxy)',
    metric: (s) => `${(s.massFlow * 1.005 * 700 / 1000).toFixed(1)} kW (scaled)`,
    modelName: 'Annular Combustor',
    partNo: 'AL-CMB-03',
    spec: 'Fuel-air mixing chamber; continuous combustion, near-constant pressure',
    videoUrl: 'https://www.youtube.com/watch?v=7Gln64I0eW8'
  },
  {
    id: 'turbine',
    label: 'Turbine',
    short: 'Extracts energy from hot gas to spin the compressor/fan.',
    color: '#ff8f7a',
    working: [
      'High-energy gas expands through turbine blade stages.',
      'The gas pushes blades, converting thermal/pressure energy into shaft rotation.',
      'The shaft drives the compressor and the front fan.'
    ],
    details: 'The turbine powers the engine itself. Only the remaining energy after the turbine leaves as exhaust to create thrust. Blade cooling is critical due to extreme temperatures.',
    metricLabel: 'Shaft power (proxy)',
    metric: (s) => `${(s.massFlow * (s.ve - s.speed) * s.speed / 1000).toFixed(1)} kW`,
    modelName: 'Turbine Stage Module',
    partNo: 'AL-TRB-04',
    spec: 'High-pressure turbine stages; shaft power extraction',
    videoUrl: 'https://www.youtube.com/watch?v=QtxVdC7pBQM'
  },
  {
    id: 'nozzle',
    label: 'Nozzle / Exhaust',
    short: 'Accelerates exhaust to produce thrust.',
    color: '#7cf7c5',
    working: [
      'Hot gases exit the turbine and pass through the nozzle.',
      'The nozzle shapes and accelerates the flow rearward.',
      'By Newton’s 3rd law, accelerating mass backward creates forward thrust.'
    ],
    details: 'Thrust depends on mass flow and the velocity difference between exhaust and incoming air. A converging nozzle increases subsonic flow speed; supersonic designs use converging-diverging nozzles.',
    metricLabel: 'Net thrust',
    metric: (s) => `${(s.massFlow * (s.ve - s.speed) / 1000).toFixed(2)} kN`,
    modelName: 'Exhaust Nozzle Assembly',
    partNo: 'AL-NOZ-05',
    spec: 'Convergent nozzle; jet acceleration and thrust output',
    videoUrl: 'https://www.youtube.com/watch?v=3gfGdKs9xGM'
  },
  {
    id: 'wing',
    label: 'Wing / Airflow',
    short: 'Airflow over the wing creates lift and drag.',
    color: '#a6e3ff',
    working: [
      'Air splits at the leading edge and flows over and under the wing.',
      'Curvature and angle of attack create pressure differences (lower above, higher below).',
      'The pressure difference produces lift; air resistance and induced vortices produce drag.'
    ],
    details: 'Lift is influenced by air density, speed, wing area, and lift coefficient (which changes with angle of attack). Smooth streamlined flow gives efficient lift; stall occurs when AoA is too high.',
    metricLabel: 'Lift (estimate)',
    metric: (s) => `${(0.5 * rho(s.altitude) * s.speed * s.speed * s.area * cl(s.aoa) / 1000).toFixed(2)} kN`,
    modelName: 'Wing / Airfoil Assembly',
    partNo: 'AL-WNG-06',
    spec: 'Main lifting surface; airfoil profile and control surfaces',
    videoUrl: 'https://www.youtube.com/watch?v=UqBmdZ-BNig'
  },
  {
    id: 'fuselage',
    label: 'Fuselage / Body',
    short: 'Main body that carries payload and shapes airflow.',
    color: '#c8dceb',
    working: [
      'The fuselage carries crew, passengers/cargo, fuel, and systems.',
      'Its streamlined shape guides airflow smoothly toward wings and tail.',
      'Skin friction and pressure distribution around the body create parasitic drag.'
    ],
    details: 'A clean fuselage reduces drag and improves stability. Airflow around the nose and body also affects wing and tail performance.',
    metricLabel: 'Body drag (trend)',
    metric: (s) => `${(0.5 * rho(s.altitude) * s.speed * s.speed * 0.02 * (s.area * 0.18) / 1000).toFixed(2)} kN`,
    modelName: 'Fuselage Structure',
    partNo: 'AL-FUS-07',
    spec: 'Main body structure; payload/cabin and load path',
    videoUrl: 'https://www.youtube.com/watch?v=p4VHMsIuPmk'
  },
  {
    id: 'cockpit',
    label: 'Cockpit / Canopy',
    short: 'Control station and nose aerodynamics.',
    color: '#9fdfff',
    working: [
      'Cockpit gives pilots visibility and control over flight systems.',
      'The nose/canopy shape manages airflow compression and pressure at the front.',
      'Smooth canopy contours reduce drag and noise.'
    ],
    details: 'At higher speeds, nose shape and canopy design become important for drag, visibility, and pressure management.',
    metricLabel: 'Nose dynamic pressure',
    metric: (s) => `${(0.5 * rho(s.altitude) * s.speed * s.speed / 1000).toFixed(2)} kPa`,
    modelName: 'Cockpit / Canopy Module',
    partNo: 'AL-CKP-08',
    spec: 'Flight deck/canopy; avionics and pilot controls',
    videoUrl: 'https://www.youtube.com/watch?v=aFO4PBolwFg'
  },
  {
    id: 'tail',
    label: 'Tail / Stabilizers',
    short: 'Stabilizes and controls pitch and yaw.',
    color: '#b8d8ef',
    working: [
      'Horizontal stabilizer controls pitch and longitudinal stability.',
      'Vertical stabilizer controls yaw and directional stability.',
      'Control surfaces (elevator/rudder) deflect airflow to maneuver the aircraft.'
    ],
    details: 'Tail surfaces create restoring forces that keep the aircraft stable. Their size and position are balanced with wing lift and center of gravity.',
    metricLabel: 'Stability margin (trend)',
    metric: (s) => `${Math.max(5, 25 - s.aoa * 0.8).toFixed(0)}%`,
    modelName: 'Tail Stabilizer Assembly',
    partNo: 'AL-TAL-09',
    spec: 'Horizontal + vertical stabilizers; pitch/yaw stability',
    videoUrl: 'https://www.youtube.com/watch?v=ez9JV-pJb5U'
  },
]

const FALLBACK_FORMULAS = ['lift', 'drag', 'thrust', 'bernoulli', 'mach']

function youtubeEmbed(url: string) {
  const m = String(url || '').match(/(?:v=|embed\/|shorts\/|youtu\.be\/)([\w-]{6,})/)
  return m ? `https://www.youtube.com/embed/${m[1]}` : url
}

function rho(alt: number) {
  // simple troposphere approximation
  return 1.225 * Math.pow(Math.max(0.1, 1 - 0.0000226 * alt), 4.256)
}
function cl(aoa: number) {
  // linear-ish with soft stall
  const a = Math.max(-5, Math.min(18, aoa))
  const base = 0.25 + 0.11 * a
  const stall = a > 14 ? Math.max(0.2, 1 - (a - 14) * 0.12) : 1
  return Math.max(0, base * stall)
}
function cd(aoa: number) {
  return 0.028 + 0.0009 * aoa * aoa
}

export default function ExperiencePage() {
  const [params] = useSearchParams()
  const modelId = params.get('model')
  const [aircraft, setAircraft] = useState<any[]>(fallbackAircraft as any[])
  const model = aircraft.find(a => a.id === modelId) || aircraft[0] || (fallbackAircraft[0] as any)
  const engineType = model?.engineType || 'high-bypass-turbofan'

  const [selected, setSelected] = useState<PartId>('fan')
  const [addedParts, setAddedParts] = useState<PartId[]>(['fan'])
  const [compareMode, setCompareMode] = useState(false)
  const [playing, setPlaying] = useState(true)
  const [speedMul, setSpeedMul] = useState(1)
  const [showVectors, setShowVectors] = useState(true)
  const [showPressure, setShowPressure] = useState(true)
  const [viewMode, setViewMode] = useState<'real' | '3d' | '2d'>('real')
  const [showParticles, setShowParticles] = useState(true)
  const [showStream, setShowStream] = useState(true)
  const [imgRot, setImgRot] = useState({ x: 0, y: 0 })
  const [imgDragging, setImgDragging] = useState(false)
  const imgDrag = useRef<{ dragging: boolean; x: number; y: number; rx: number; ry: number }>({ dragging: false, x: 0, y: 0, rx: 0, ry: 0 })
  const [sideTab, setSideTab] = useState<'mechanics' | 'calculations' | 'testing'>('calculations')
  const [profile, setProfile] = useState<any>(null)
  const [formulas, setFormulas] = useState<any[]>([])
  const [formulaKey, setFormulaKey] = useState('lift')
  const [calculation, setCalculation] = useState<any>(null)
  const [calcLoading, setCalcLoading] = useState(false)
  const [sim, setSim] = useState<Sim>({ speed: 180, altitude: 2000, aoa: 5, area: 28, massFlow: 120, ve: 420 })
  const canvasRef = useRef<HTMLCanvasElement | null>(null)
  const frameRef = useRef<number>(0)
  const tRef = useRef(0)
  const lastRef = useRef(0)

  const part = PARTS.find(p => p.id === selected)!
  const compareValues = addedParts.map(id => {
    const p = PARTS.find(x => x.id === id)!
    return { part: p, value: Number.parseFloat(p.metric(sim)) || 0 }
  })
  const maxCompare = Math.max(...compareValues.map(v => Math.abs(v.value)), 1)

  useEffect(() => {
    let alive = true
    ;(async () => {
      try {
        const r = await api.aircraft()
        if (alive && r?.results?.length) setAircraft(r.results)
      } catch { /* fallback */ }
      try {
        const p = await api.animationProfile(modelId ? { aircraftId: modelId } : { engineType })
        if (alive && p?.profile) setProfile(p.profile)
      } catch { /* fallback */ }
      try {
        const f = await api.formulas()
        if (alive && f?.formulas?.length) setFormulas(f.formulas)
      } catch { /* fallback */ }
    })()
    return () => { alive = false }
  }, [modelId]) // eslint-disable-line

  const runCalculation = async () => {
    setCalcLoading(true)
    try {
      const r = await api.calculate({ formulaKey, inputs: sim })
      setCalculation(r)
    } catch {
      // fallback local message
      setCalculation({
        key: formulaKey,
        name: formulaKey.charAt(0).toUpperCase() + formulaKey.slice(1),
        formula: 'See formula list',
        derivation: ['Backend calculation unavailable. Start the AeroLab API to get formula details.'],
        video: { title: 'Open YouTube', url: 'https://www.youtube.com/results?search_query=aerodynamics+derivation' },
        resultDisplay: formulaKey === 'lift' ? `${(lift / 1000).toFixed(2)} kN` : formulaKey === 'drag' ? `${(drag / 1000).toFixed(2)} kN` : `${(thrust / 1000).toFixed(2)} kN`,
        howItWorks: 'Calculated locally as a fallback.',
        source: 'local-fallback',
      })
    } finally { setCalcLoading(false) }
  }

  useEffect(() => { if (sideTab === 'calculations') runCalculation() }, [formulaKey, sideTab]) // eslint-disable-line

  const selectPart = (id: PartId) => {
    setSelected(id)
    setAddedParts(prev => prev.includes(id) ? prev : [...prev, id])
  }

  // derived values
  const density = rho(sim.altitude)
  const q = 0.5 * density * sim.speed * sim.speed
  const lift = q * sim.area * cl(sim.aoa)
  const drag = q * sim.area * cd(sim.aoa)
  const thrust = sim.massFlow * (sim.ve - sim.speed)
  const mach = sim.speed / 340.3
  const liftToDrag = drag > 0 ? lift / drag : 0
  const weightN = 65000 * 9.81 // illustrative aircraft mass 65t
  const netVertical = lift - weightN * Math.cos((sim.aoa * Math.PI) / 180)
  const netHorizontal = thrust - drag - weightN * Math.sin((sim.aoa * Math.PI) / 180)

  const set = (k: keyof Sim, v: number) => setSim(s => ({ ...s, [k]: v }))

  // particle animation
  useEffect(() => {
    const canvas = canvasRef.current
    if (!canvas) return
    const ctx = canvas.getContext('2d')
    if (!ctx) return

    const resize = () => {
      const r = canvas.getBoundingClientRect()
      const dpr = Math.min(window.devicePixelRatio || 1, 2)
      canvas.width = Math.floor(r.width * dpr)
      canvas.height = Math.floor(r.height * dpr)
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0)
    }
    resize()
    const ro = new ResizeObserver(resize)
    ro.observe(canvas)

    type P = { x: number; y: number; vx: number; vy: number; life: number; max: number; kind: 'wing' | 'core' | 'bypass' | 'exhaust' }
    const particles: P[] = []
    const rand = (a: number, b: number) => a + Math.random() * (b - a)
    const pc = profile?.particleColors || {
      bypass: 'rgba(124,247,197,', core: 'rgba(255,170,120,', exhaust: 'rgba(255,184,107,', wing: 'rgba(140,210,255,'
    }
    const fanBoost = profile?.fanSpeed || 1
    const coreBoost = profile?.coreSpeed || 1

    const spawn = (w: number, h: number) => {
      // wing flow
      for (let i = 0; i < 2; i++) {
        const y0 = h * 0.62 + rand(-30, 30)
        particles.push({ x: rand(-20, 0), y: y0, vx: rand(1.6, 2.6), vy: rand(-0.15, 0.15), life: 0, max: rand(220, 320), kind: 'wing' })
      }
      // engine intake/core/bypass
      const cy = h * 0.44
      particles.push({ x: w * 0.18 + rand(-10, 10), y: cy + rand(-22, 22), vx: rand(1.8, 2.8) * coreBoost, vy: rand(-0.2, 0.2), life: 0, max: rand(140, 200), kind: 'core' })
      particles.push({ x: w * 0.18 + rand(-10, 10), y: cy + rand(-40, -24), vx: rand(2.2, 3.2) * fanBoost, vy: rand(-0.6, -0.2), life: 0, max: rand(120, 170), kind: 'bypass' })
      particles.push({ x: w * 0.18 + rand(-10, 10), y: cy + rand(24, 40), vx: rand(2.2, 3.2) * fanBoost, vy: rand(0.2, 0.6), life: 0, max: rand(120, 170), kind: 'bypass' })
      // exhaust
      particles.push({ x: w * 0.55 + rand(0, 20), y: cy + rand(-10, 10), vx: rand(3.2, 4.6) * coreBoost, vy: rand(-0.15, 0.15), life: 0, max: rand(90, 140), kind: 'exhaust' })
    }

    const draw = (ts: number) => {
      frameRef.current = requestAnimationFrame(draw)
      const r = canvas.getBoundingClientRect()
      const w = r.width, h = r.height
      const dt = Math.min(40, ts - (lastRef.current || ts))
      lastRef.current = ts
      if (playing) tRef.current += dt * 0.001 * speedMul
      ctx.clearRect(0, 0, w, h)

      // soft background glow
      const g = ctx.createRadialGradient(w*0.55, h*0.45, 20, w*0.55, h*0.45, w*0.4)
      g.addColorStop(0, 'rgba(79,209,255,0.08)')
      g.addColorStop(1, 'rgba(79,209,255,0)')
      ctx.fillStyle = g
      ctx.fillRect(0,0,w,h)

      if (playing && particles.length < 260) spawn(w, h)

      // wing pressure hint
      if (showPressure) {
        ctx.fillStyle = 'rgba(79,209,255,0.06)'
        ctx.beginPath(); ctx.ellipse(w*0.52, h*0.58, w*0.18, h*0.06, -0.08, 0, Math.PI*2); ctx.fill()
        ctx.fillStyle = 'rgba(255,184,107,0.05)'
        ctx.beginPath(); ctx.ellipse(w*0.52, h*0.69, w*0.16, h*0.05, -0.08, 0, Math.PI*2); ctx.fill()
      }

      // draw particles
      for (let i = particles.length - 1; i >= 0; i--) {
        const p = particles[i]
        if (playing) {
          p.life += dt * 0.06 * speedMul
          // flow fields
          if (p.kind === 'wing') {
            const dx = p.x - w * 0.48
            const dy = p.y - h * 0.63
            const influence = Math.exp(-(dx*dx)/(2*220*220) - (dy*dy)/(2*90*90))
            p.vy += (-dy) * 0.00008 * influence - 0.002 * influence
            p.vx += 0.002
            p.x += p.vx * speedMul
            p.y += p.vy * speedMul
          } else if (p.kind === 'core') {
            // move into engine then through core
            if (p.x < w*0.34) { p.x += p.vx * speedMul; p.y += (h*0.44 - p.y) * 0.01; }
            else if (p.x < w*0.58) { p.x += (p.vx * 0.85) * speedMul; p.y += (h*0.44 - p.y) * 0.02; }
            else { p.kind = 'exhaust'; }
          } else if (p.kind === 'bypass') {
            p.x += p.vx * speedMul
            p.y += p.vy * speedMul * 0.3
            if (p.x > w*0.56) { p.vy *= 0.96; }
          } else {
            p.x += p.vx * speedMul
            p.y += p.vy * speedMul
            p.vy *= 0.99
          }
        }

        const alpha = Math.max(0, 1 - p.life / p.max)
        let color = pc.wing
        if (p.kind === 'bypass') color = pc.bypass
        if (p.kind === 'exhaust') color = pc.exhaust
        if (p.kind === 'core') color = pc.core
        if (selected === 'wing' && p.kind === 'wing') color = 'rgba(120,225,255,'
        if (selected === 'fan' && (p.kind === 'core' || p.kind === 'bypass') && p.x < w*0.34) color = 'rgba(120,225,255,'
        if (selected === 'compressor' && p.kind === 'core' && p.x >= w*0.34 && p.x < w*0.42) color = 'rgba(140,220,255,'
        if (selected === 'combustor' && p.kind === 'core' && p.x >= w*0.42 && p.x < w*0.50) color = 'rgba(255,190,120,'
        if (selected === 'turbine' && p.kind === 'core' && p.x >= w*0.50 && p.x < w*0.58) color = 'rgba(255,150,130,'
        if (selected === 'nozzle' && p.kind === 'exhaust') color = 'rgba(140,255,210,'

        ctx.fillStyle = color + (alpha * 0.85) + ')'
        ctx.beginPath()
        ctx.arc(p.x, p.y, p.kind === 'exhaust' ? 2.2 : 1.8, 0, Math.PI * 2)
        ctx.fill()

        // small streak
        ctx.strokeStyle = color + (alpha * 0.25) + ')'
        ctx.lineWidth = 1
        ctx.beginPath()
        ctx.moveTo(p.x, p.y)
        ctx.lineTo(p.x - p.vx * 2, p.y - p.vy * 2)
        ctx.stroke()

        if (p.life > p.max || p.x > w + 40 || p.y < -40 || p.y > h + 40) particles.splice(i, 1)
      }

      // vectors overlay
      if (showVectors) {
        ctx.strokeStyle = 'rgba(79,209,255,0.8)'
        ctx.lineWidth = 2
        // lift arrow
        arrow(ctx, w*0.52, h*0.58, w*0.52, h*0.43, 'rgba(79,209,255,0.9)')
        label(ctx, 'LIFT', w*0.52 + 8, h*0.42, 'rgba(79,209,255,0.95)')
        // drag
        arrow(ctx, w*0.56, h*0.63, w*0.46, h*0.63, 'rgba(255,138,154,0.9)')
        label(ctx, 'DRAG', w*0.40, h*0.625, 'rgba(255,138,154,0.95)')
        // thrust
        arrow(ctx, w*0.60, h*0.47, w*0.70, h*0.47, 'rgba(124,247,197,0.9)')
        label(ctx, 'THRUST', w*0.705, h*0.465, 'rgba(124,247,197,0.95)')
      }
    }

    frameRef.current = requestAnimationFrame(draw)
    return () => { cancelAnimationFrame(frameRef.current); ro.disconnect() }
  }, [playing, speedMul, selected, showVectors, showPressure, profile])

  return (
    <div className="xp page-pad-top">
      <section className="xp-hero">
        <div className="xp-hero-bg" aria-hidden="true">
          <img src="https://images.unsplash.com/photo-1469474968028-56623f02e42e?auto=format&fit=crop&w=1800&q=80" alt="" />
          <div className="xp-hero-overlay" />
        </div>
        <div className="container xp-hero-inner">
          <div>
            <p className="eyebrow">Interactive experience lab</p>
            <h1 className="display xp-title">Watch air become <span className="text-accent">power.</span></h1>
            <p className="xp-lead">Click an engine or airframe part to see how it works. Watch airflow move through the turbofan and over the wing, then use the mechanics sidebar to calculate real aerospace values.</p>
          </div>
          <div className="xp-model-badge glass" style={{display:'flex', gap:14, alignItems:'center'}}>
            <img src={model.image} alt={model.name} onError={onImageError} style={{width:120, height:78, objectFit:'cover', borderRadius:10, border:'1px solid rgba(140,190,230,0.2)'}} />
            <div>
              <span className="xp-model-label">Selected model (exact aircraft)</span>
              <strong className="display">{model.name}</strong>
              <span className="xp-model-sub">{model.engine}</span>
            </div>
          </div>
        </div>
      </section>

      <section className="xp-workspace">
        <div className="xp-stage">
          <div className="xp-stage-top">
            <div className="xp-stage-top-left">
              <span className="tag accent"><Wind size={12} /> Live airflow visualization</span>
              <span className="xp-stage-note">Click a highlighted part to test its simulation. Rotate the 3D model to explore.</span>
              <span className="tag" style={{marginLeft:6}}><Box size={12} /> {profile?.label || engineType.replace(/-/g, ' ')}</span>
            </div>
            <div className="xp-controls">
              <button className={`xp-ctrl ${viewMode==='real' ? 'active' : ''}`} onClick={() => setViewMode('real')}><Sparkles size={16} /> Real Aircraft</button>
              <button className={`xp-ctrl ${viewMode==='3d' ? 'active' : ''}`} onClick={() => setViewMode('3d')}><Box size={16} /> 3D Model</button>
              <button className={`xp-ctrl ${viewMode==='2d' ? 'active' : ''}`} onClick={() => setViewMode('2d')}><Layers size={16} /> 2D Flow</button>
              <button className={`xp-ctrl ${playing ? 'active' : ''}`} onClick={() => setPlaying(p => !p)} aria-label={playing ? 'Pause' : 'Play'}>{playing ? <Pause size={16} /> : <Play size={16} />} {playing ? 'Pause' : 'Play'}</button>
              <button className={`xp-ctrl ${showVectors ? 'active' : ''}`} onClick={() => setShowVectors(v => !v)}><Activity size={16} /> Vectors</button>
              <button className={`xp-ctrl ${showPressure ? 'active' : ''}`} onClick={() => setShowPressure(v => !v)}><Gauge size={16} /> Pressure</button>
              <button className={`xp-ctrl ${showParticles ? 'active' : ''}`} onClick={() => setShowParticles(v => !v)}><Wind size={16} /> Particles</button>
              <button className={`xp-ctrl ${showStream ? 'active' : ''}`} onClick={() => setShowStream(v => !v)}><Activity size={16} /> Streamline</button>
              <label className="xp-speed"><span>Speed</span><input type="range" min="0.3" max="2" step="0.1" value={speedMul} onChange={e => setSpeedMul(Number(e.target.value))} /></label>
              <button className="xp-ctrl" onClick={() => { setSim({ speed: 180, altitude: 2000, aoa: 5, area: 28, massFlow: 120, ve: 420 }); setSelected('fan'); }}><RotateCcw size={16} /> Reset</button>
            </div>
          </div>

          <div className="glass" style={{margin:'12px 16px 0', padding:'12px', display:'grid', gridTemplateColumns:'minmax(240px, 380px) 1fr', gap:14, alignItems:'stretch'}}>
            <div style={{position:'relative', borderRadius:12, overflow:'hidden', minHeight:220, background:'#081a2b'}}>
              <img src={model.image} alt={model.name} onError={onImageError} style={{width:'100%', height:'100%', objectFit:'cover', display:'block', filter:'saturate(0.85) contrast(1.05)'}} />
              <div style={{position:'absolute', inset:0, background:'linear-gradient(180deg,rgba(3,10,18,0.05),rgba(3,10,18,0.45))'}} />
              {[
                {id:'cockpit', left:'72%', top:'38%', label:'Cockpit'},
                {id:'fan', left:'58%', top:'62%', label:'Engine'},
                {id:'wing', left:'50%', top:'72%', label:'Wing'},
                {id:'fuselage', left:'50%', top:'48%', label:'Fuselage'},
                {id:'tail', left:'22%', top:'38%', label:'Tail'},
                {id:'nozzle', left:'42%', top:'62%', label:'Nozzle'},
              ].map(m => {
                const p = PARTS.find(x=>x.id===m.id)
                const rp = p ? realPartInfo(p.id, model) : null
                return (
                <button key={m.id} onClick={() => selectPart(m.id as any)}
                  style={{position:'absolute', left:m.left, top:m.top, transform:'translate(-50%,-50%)', background: selected===m.id ? 'rgba(79,209,255,0.9)' : 'rgba(7,25,43,0.78)', color:selected===m.id?'#042033':'#eaf7ff', border:`1px solid ${selected===m.id?'#bff0ff':'rgba(140,210,255,0.55)'}`, borderRadius:999, padding:'4px 8px', fontSize:10, cursor:'pointer', whiteSpace:'nowrap', boxShadow:selected===m.id?'0 0 12px rgba(79,209,255,0.7)':'none'}}>
                  {m.label} <span style={{opacity:0.8, fontSize:9}}>{rp?.modelName}</span>
                </button>
              )})}
              <div style={{position:'absolute', left:10, bottom:10, right:10, color:'#eef7ff'}}>
                <div style={{fontSize:11, letterSpacing:'.08em', textTransform:'uppercase', color:'#9fd8ff'}}>Real aircraft (click parts)</div>
                <div style={{fontWeight:700, fontSize:18}}>{model.name}</div>
                <div style={{fontSize:12, color:'#c8dced'}}>{model.manufacturer} · {model.category}</div>
              </div>
            </div>
            <div style={{padding:'4px 2px'}}>
              <p className="eyebrow" style={{marginBottom:8}}>Aircraft parts (click to focus & animate)</p>
              <div style={{display:'flex', flexWrap:'wrap', gap:8}}>
                {PARTS.map(p => (
                  <button key={p.id} className={`xp-part-btn ${selected===p.id ? 'active' : ''}`} onClick={() => selectPart(p.id)} style={{borderColor: selected===p.id ? p.color : undefined}}>
                    <span className="xp-part-dot" style={{background:p.color}} />{p.label}
                  </button>
                ))}
              </div>
              <p style={{marginTop:10, fontSize:12, color:'var(--muted)', lineHeight:1.6}}>Showing the real {model.name}. Select a part to focus the 3D camera, highlight the component, and animate airflow/propulsion for that system.</p>
            </div>
          </div>

          <div className="xp-canvas-wrap">
            <div className="xp-nature" aria-hidden="true">
              <div className="xp-sky" />
              <div className="xp-sun" />
              <div className="xp-cloud xp-cloud-a" />
              <div className="xp-cloud xp-cloud-b" />
              <div className="xp-mountains" />
              <div className="xp-ground" />
            </div>

            {viewMode === 'real' && (
              <div style={{position:'absolute', inset:0, zIndex:2, background:'linear-gradient(180deg,#163a5a 0%, #7aa9c7 100%)', overflow:'hidden', display:'flex', alignItems:'center', justifyContent:'center', padding:20}}>
                <div style={{position:'absolute', left:12, top:12, zIndex:3, background:'rgba(7,25,43,0.72)', color:'#dff4ff', padding:'8px 10px', borderRadius:10, fontSize:12, border:'1px solid rgba(140,210,255,0.25)'}}>
                  <strong>{model.name}</strong> — drag aircraft to rotate. Click part marker to see mechanics.
                </div>
                <div style={{width:'min(92%, 980px)', aspectRatio:'16 / 9', perspective:1200}}>
                  <div
                    style={{position:'relative', width:'100%', height:'100%', transform:`rotateX(${imgRot.x}deg) rotateY(${imgRot.y}deg)`, transformStyle:'preserve-3d', transition: imgDragging ? 'none' : 'transform 120ms linear', cursor:'grab', borderRadius:16, overflow:'hidden', boxShadow:'0 30px 80px rgba(0,0,0,0.45)', background:'#081a2b'}}
                    onPointerDown={(e) => { if ((e.target as HTMLElement).closest('[data-part-marker]')) return; imgDrag.current = { dragging: true, x: e.clientX, y: e.clientY, rx: imgRot.x, ry: imgRot.y }; setImgDragging(true); (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId); }}
                    onPointerMove={(e) => { if (!imgDrag.current.dragging) return; const dx = e.clientX - imgDrag.current.x; const dy = e.clientY - imgDrag.current.y; setImgRot({ x: Math.max(-25, Math.min(25, imgDrag.current.rx - dy * 0.25)), y: Math.max(-35, Math.min(35, imgDrag.current.ry + dx * 0.25)) }); }}
                    onPointerUp={(e) => { imgDrag.current.dragging = false; setImgDragging(false); try { (e.currentTarget as HTMLElement).releasePointerCapture(e.pointerId) } catch {} }}
                    onPointerLeave={() => { imgDrag.current.dragging = false; setImgDragging(false); }}>
                    <img src={model.image} alt={model.name} onError={onImageError} style={{width:'100%', height:'100%', objectFit:'contain', display:'block', filter:'saturate(0.95) contrast(1.05) brightness(0.9)', background:'#0a2238'}} draggable={false} />
                    <svg viewBox="0 0 1200 520" preserveAspectRatio="xMidYMid meet" style={{position:'absolute', inset:0, width:'100%', height:'100%', pointerEvents:'none'}}>
                      {(showStream) && [150,200,250,300,350,400].map((y,i)=> (
                        <path key={y} d={`M 20 ${y} C 220 ${y-20-i*2}, 420 ${y+10}, 620 ${y-10} S 980 ${y+15}, 1180 ${y-5}`} fill="none" stroke={i%2===0 ? 'rgba(125,211,255,0.55)' : 'rgba(184,233,255,0.42)'} strokeWidth="2" strokeDasharray="14 12">
                          {playing && <animate attributeName="stroke-dashoffset" from="0" to="-120" dur={`${2.8 - i*0.12 / (speedMul||1)}s`} repeatCount="indefinite" />}
                        </path>
                      ))}
                      {(showParticles) && Array.from({length:24}).map((_,i)=>{
                        const y = 120 + (i%9)*35; const c = i%3===0 ? '#ffb86b' : i%3===1 ? '#7cf7c5' : '#7dd3ff';
                        return <circle key={i} cx={(i*47)%1200} cy={y} r={i%4===0?3:2} fill={c} opacity="0.85">
                          {playing && <animate attributeName="cx" values="-40;1240" dur={`${4.5 - (i%5)*0.35 / (speedMul||1)}s`} begin={`${(i%10)*0.2}s`} repeatCount="indefinite" />}
                        </circle>
                      })}
                    </svg>
                    {[
                      {id:'cockpit', left:'72%', top:'38%', label:'Cockpit / Canopy'},
                      {id:'fan', left:'58%', top:'62%', label:'Engine / Inlet'},
                      {id:'compressor', left:'62%', top:'66%', label:'Compressor'},
                      {id:'combustor', left:'68%', top:'66%', label:'Combustor'},
                      {id:'turbine', left:'73%', top:'66%', label:'Turbine'},
                      {id:'nozzle', left:'78%', top:'64%', label:'Nozzle / Exhaust'},
                      {id:'wing', left:'52%', top:'74%', label:'Wing / Airfoil'},
                      {id:'fuselage', left:'50%', top:'48%', label:'Fuselage / Body'},
                      {id:'tail', left:'24%', top:'38%', label:'Tail / Stabilizers'},
                    ].map(m => {
                      const active = selected === m.id
                      const p = PARTS.find(x => x.id === m.id)
                      const rp = p ? realPartInfo(p.id, model) : null
                      return (
                        <button key={m.id+m.label} data-part-marker="1" onClick={(e) => { e.stopPropagation(); selectPart(m.id as any) }}
                          style={{position:'absolute', left:m.left, top:m.top, transform:'translate(-50%,-50%)', background: active ? 'rgba(79,209,255,0.95)' : 'rgba(7,25,43,0.78)', color: active ? '#042033' : '#eaf7ff', border:`1px solid ${active?'#dff6ff':'rgba(140,210,255,0.55)'}`, borderRadius:10, padding:'5px 10px', fontSize:10, cursor:'pointer', whiteSpace:'nowrap', boxShadow: active ? '0 0 14px rgba(79,209,255,0.8)' : '0 4px 12px rgba(0,0,0,0.25)', pointerEvents:'auto', textAlign:'left'}}>
                          <div style={{fontWeight:700}}>{active ? '● ' : ''}{m.label}</div>
                          <div style={{fontSize:9, opacity:0.9}}>{rp?.modelName}</div>
                        </button>
                      )
                    })}
                  </div>
                </div>
              </div>
            )}

            {viewMode === '3d' && (
              <div style={{position:'absolute', inset:0, zIndex:2}}>
                <Aircraft3D selected={selected} onSelect={selectPart} engineType={engineType} playing={playing} speedMul={speedMul} profile={profile} category={model?.category || 'Commercial'} engineCount={model?.engineCount || 2} name={model?.name || 'Aircraft'} flowMode={(showParticles && showStream) ? 'both' : showStream ? 'stream' : 'particles'} image={model.image} modelUrl={model?.id === 'a320neo' ? '/models/a320neo.obj' : undefined} modelMtl={model?.id === 'a320neo' ? '/models/a320neo.mtl' : undefined} />
              </div>
            )}

            {viewMode === '2d' && (
            <>
            <svg className="xp-diagram" viewBox="0 0 1200 520" preserveAspectRatio="xMidYMid meet" role="img" aria-label="Interactive turbofan engine and wing airflow diagram. Click parts to learn more.">
              <defs>
                <linearGradient id="metal" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="#7fa3bf" />
                  <stop offset="50%" stopColor="#d8e8f5" />
                  <stop offset="100%" stopColor="#6f93ae" />
                </linearGradient>
                <linearGradient id="metal2" x1="0" x2="0" y1="0" y2="1">
                  <stop offset="0%" stopColor="#54738f" />
                  <stop offset="50%" stopColor="#a9c2d8" />
                  <stop offset="100%" stopColor="#4f6d88" />
                </linearGradient>
                <linearGradient id="flameGrad" x1="0" x2="1" y1="0" y2="0">
                  <stop offset="0%" stopColor="#ffb86b" />
                  <stop offset="100%" stopColor="#ff6b5a" />
                </linearGradient>
                <filter id="softGlow"><feGaussianBlur stdDeviation="4" result="blur" /><feMerge><feMergeNode in="blur"/><feMergeNode in="SourceGraphic"/></feMerge></filter>
              </defs>

              {/* AIRFRAME / WING SECTION */}
              <g className={`part-group ${selected === 'wing' ? 'active' : ''}`} onClick={() => selectPart('wing')} style={{cursor:'pointer'}}>
                <path d="M120 360 C 260 350, 420 330, 620 332 C 820 334, 980 350, 1080 365 L 1080 392 C 960 410, 760 430, 560 432 C 360 434, 220 420, 120 400 Z" fill="#8ea7be" stroke="#d7e8f6" strokeWidth="2" opacity="0.95" />
                <path d="M120 380 C 300 372, 500 362, 700 364 C 860 366, 980 378, 1080 390" fill="none" stroke="#eaf4ff" strokeWidth="2" opacity="0.7" />
                <path d="M520 332 L 500 290 L 610 290 L 640 332" fill="#7d97ae" stroke="#d7e8f6" strokeWidth="2" />
                <text x="600" y="455" fill="#d7ecfb" fontSize="14" fontFamily="Space Grotesk, sans-serif" fontWeight="600">WING / AIRFOIL (click)</text>
                {selected === 'wing' && <path d="M120 360 C 260 350, 420 330, 620 332 C 820 334, 980 350, 1080 365 L 1080 392 C 960 410, 760 430, 560 432 C 360 434, 220 420, 120 400 Z" fill="none" stroke="#4fd1ff" strokeWidth="3" filter="url(#softGlow)" />}
              </g>

              {/* ENGINE NACELLE */}
              <g>
                <path d="M250 150 C 270 120, 760 120, 820 150 L 820 290 C 760 320, 270 320, 250 290 Z" fill="url(#metal2)" stroke="#d9eaf8" strokeWidth="2" opacity="0.55" />
                <path d="M250 170 C 280 145, 740 145, 800 170 L 800 270 C 740 295, 280 295, 250 270 Z" fill="#0e2438" stroke="#9ec3df" strokeWidth="1.5" opacity="0.9" />

                {/* FAN */}
                <g className={`part-group ${selected === 'fan' ? 'active' : ''}`} onClick={() => selectPart('fan')} style={{cursor:'pointer'}}>
                  <ellipse cx="320" cy="220" rx="26" ry="86" fill="#16344d" stroke="#b8d8ee" strokeWidth="2" />
                  <ellipse cx="320" cy="220" rx="12" ry="40" fill="#2b5676" stroke="#cfe7f8" />
                  {[ -60,-30,0,30,60].map((a,i)=>(
                    <g key={i} transform={`translate(320 220) rotate(${a})`}>
                      <path d="M-2 -70 C 14 -40, 14 40, -2 70 C -14 40, -14 -40, -2 -70 Z" fill="url(#metal)" stroke="#e8f4ff" strokeWidth="0.8" opacity="0.95">
                        {playing && <animateTransform attributeName="transform" type="scale" values="1 1;1 0.25;1 1" dur={`${0.35/Math.max(0.3,speedMul)}s`} repeatCount="indefinite" />}
                      </path>
                    </g>
                  ))}
                  <circle cx="320" cy="220" r="10" fill="#d9edf9" stroke="#7da8c8" />
                  {selected === 'fan' && <ellipse cx="320" cy="220" rx="34" ry="96" fill="none" stroke="#4fd1ff" strokeWidth="3" filter="url(#softGlow)" />}
                  <text x="290" y="330" fill="#bfe9ff" fontSize="13" fontFamily="Space Grotesk, sans-serif" fontWeight="700">FAN</text>
                </g>

                {/* COMPRESSOR */}
                <g className={`part-group ${selected === 'compressor' ? 'active' : ''}`} onClick={() => selectPart('compressor')} style={{cursor:'pointer'}}>
                  <path d="M360 170 L 470 185 L 470 255 L 360 270 Z" fill="#1a3f5d" stroke="#9dc6e3" strokeWidth="1.5" />
                  {[0,1,2,3,4,5].map(i => (
                    <line key={i} x1={378+i*16} y1={182+i*2} x2={378+i*16} y2={258-i*2} stroke={i%2? '#9fd3f2':'#d8edf9'} strokeWidth="3" />
                  ))}
                  <path d="M385 210 L 455 210" stroke="#7fc8f0" strokeWidth="1" strokeDasharray="4 4">
                    {playing && <animate attributeName="stroke-dashoffset" from="20" to="0" dur={`${0.8/speedMul}s`} repeatCount="indefinite" />}
                  </path>
                  {selected === 'compressor' && <path d="M356 166 L 474 182 L 474 258 L 356 274 Z" fill="none" stroke="#7cc7ff" strokeWidth="3" filter="url(#softGlow)" />}
                  <text x="372" y="330" fill="#bfe0f8" fontSize="13" fontFamily="Space Grotesk, sans-serif" fontWeight="700">COMPRESSOR</text>
                </g>

                {/* COMBUSTOR */}
                <g className={`part-group ${selected === 'combustor' ? 'active' : ''}`} onClick={() => selectPart('combustor')} style={{cursor:'pointer'}}>
                  <path d="M480 182 L 590 182 L 600 220 L 590 258 L 480 258 Z" fill="#2a2a38" stroke="#d0a07a" strokeWidth="1.5" />
                  <ellipse cx="535" cy="220" rx="42" ry="24" fill="#3a1f1a" />
                  <ellipse cx="535" cy="220" rx="30" ry="14" fill="url(#flameGrad)" opacity={playing ? 0.95 : 0.35}>
                    {playing && <animate attributeName="rx" values="26;34;28;32;26" dur={`${0.6/speedMul}s`} repeatCount="indefinite" />}
                    {playing && <animate attributeName="opacity" values="0.75;1;0.8;1;0.75" dur={`${0.5/speedMul}s`} repeatCount="indefinite" />}
                  </ellipse>
                  <circle cx="505" cy="220" r="3" fill="#ffd08a"><animate attributeName="opacity" values="1;0.2;1" dur="1s" repeatCount="indefinite"/></circle>
                  {selected === 'combustor' && <path d="M476 178 L 594 178 L 606 220 L 594 262 L 476 262 Z" fill="none" stroke="#ffb86b" strokeWidth="3" filter="url(#softGlow)" />}
                  <text x="492" y="330" fill="#ffd2a3" fontSize="13" fontFamily="Space Grotesk, sans-serif" fontWeight="700">COMBUSTOR</text>
                </g>

                {/* TURBINE */}
                <g className={`part-group ${selected === 'turbine' ? 'active' : ''}`} onClick={() => selectPart('turbine')} style={{cursor:'pointer'}}>
                  <path d="M610 185 L 700 175 L 700 265 L 610 255 Z" fill="#1a3f5d" stroke="#e0a39a" strokeWidth="1.5" />
                  {[0,1,2,3,4].map(i => (
                    <line key={i} x1={625+i*16} y1={190-i*1} x2={625+i*16} y2={250+i*1} stroke={i%2? '#ffb3a8':'#f4d7d2'} strokeWidth="3" />
                  ))}
                  <path d="M625 220 L 690 220" stroke="#ffb199" strokeWidth="1" strokeDasharray="4 4">
                    {playing && <animate attributeName="stroke-dashoffset" from="0" to="-20" dur={`${0.6/speedMul}s`} repeatCount="indefinite" />}
                  </path>
                  {selected === 'turbine' && <path d="M606 182 L 704 172 L 704 268 L 606 258 Z" fill="none" stroke="#ff8f7a" strokeWidth="3" filter="url(#softGlow)" />}
                  <text x="626" y="330" fill="#ffc0b4" fontSize="13" fontFamily="Space Grotesk, sans-serif" fontWeight="700">TURBINE</text>
                </g>

                {/* NOZZLE */}
                <g className={`part-group ${selected === 'nozzle' ? 'active' : ''}`} onClick={() => selectPart('nozzle')} style={{cursor:'pointer'}}>
                  <path d="M710 180 L 820 195 L 860 220 L 820 245 L 710 260 Z" fill="#27445f" stroke="#a8efd8" strokeWidth="1.5" />
                  <path d="M740 200 L 800 210 L 825 220 L 800 230 L 740 240 Z" fill="#10283d" />
                  {playing && [0,1,2].map(i => (
                    <path key={i} d={`M${830+i*26} ${210+i*5} L ${865+i*26} ${220} L ${830+i*26} ${230-i*5}`} fill="none" stroke="rgba(124,247,197,0.55)" strokeWidth="2">
                      <animate attributeName="opacity" values="0.2;0.8;0.2" dur={`${0.7/speedMul}s`} begin={`${i*0.15}s`} repeatCount="indefinite" />
                      <animateTransform attributeName="transform" type="translate" values="0 0;18 0;0 0" dur={`${0.7/speedMul}s`} begin={`${i*0.15}s`} repeatCount="indefinite" />
                    </path>
                  ))}
                  {selected === 'nozzle' && <path d="M706 176 L 824 192 L 866 220 L 824 248 L 706 264 Z" fill="none" stroke="#7cf7c5" strokeWidth="3" filter="url(#softGlow)" />}
                  <text x="748" y="330" fill="#bff7e4" fontSize="13" fontFamily="Space Grotesk, sans-serif" fontWeight="700">NOZZLE</text>
                </g>

                {/* shaft */}
                <line x1="330" y1="220" x2="700" y2="220" stroke="#d7e9f7" strokeWidth="4" strokeLinecap="round" opacity="0.7" />
              </g>

              {/* labels / arrows */}
              <g fill="none" stroke="#8fd0f5" strokeWidth="1.5" opacity="0.8">
                <path d="M120 220 L 240 220" markerEnd="url(#arr)" />
              </g>
              <text x="90" y="205" fill="#bfe8ff" fontSize="13" fontFamily="DM Sans, sans-serif">Incoming air</text>
              <text x="885" y="210" fill="#bff7e4" fontSize="13" fontFamily="DM Sans, sans-serif">Exhaust / thrust</text>
              <text x="470" y="118" fill="#a9e6c9" fontSize="12" fontFamily="DM Sans, sans-serif">Bypass airflow</text>
              <path d="M470 128 C 500 135, 620 135, 760 150" fill="none" stroke="rgba(124,247,197,0.4)" strokeWidth="1" />
              <path d="M470 312 C 500 305, 620 305, 760 290" fill="none" stroke="rgba(124,247,197,0.4)" strokeWidth="1" />
            </svg>

            {/* particle canvas overlay */}
            <canvas ref={canvasRef} className="xp-particles" aria-hidden="true" />
            </>
            )}
            {viewMode !== '2d' && profile?.note && (
              <div className="glass" style={{position:'absolute', right:20, bottom:20, zIndex:4, maxWidth:300, padding:'10px 14px', fontSize:12, lineHeight:1.6, color:'#c6e4f7'}}>
                <Sparkles size={14} style={{verticalAlign:'middle', color:'var(--accent)', marginRight:6}} />
                {profile.note}
              </div>
            )}

          </div>

          {/* How it works (settled) */}
          <AnimatePresence mode="wait">
            <motion.div key={part.id} className="glass" initial={{opacity:0, y:10}} animate={{opacity:1, y:0}} exit={{opacity:0, y:-10}} transition={{duration:0.25}}
              style={{margin:'14px 16px 16px', padding:'14px 16px', borderRadius:14}}>
              <div className="xp-callout-head" style={{marginBottom:8}}>
                <span className="xp-callout-dot" style={{background: part.color, boxShadow:`0 0 18px ${part.color}`}} />
                <div>
                  <p className="xp-callout-label" style={{fontSize:10}}>How it works</p>
                  <h3 className="display xp-callout-title" style={{fontSize:20}}>{part.label}</h3>
                </div>
                <span className="xp-callout-metric" style={{fontSize:11}}><span>{part.metricLabel}</span><strong>{part.metric(sim)}</strong></span>
              </div>
              <p className="xp-callout-short" style={{fontSize:12, margin:'6px 0'}}>{part.short}</p>
              <ol className="xp-callout-steps" style={{fontSize:12, gap:6}}>
                {part.working.map((w, i) => <li key={i}><span className="step-n">{i+1}</span><span>{w}</span></li>)}
              </ol>
            </motion.div>
          </AnimatePresence>

          {/* Part model + YouTube */}
          <div className="glass" style={{margin:'0 16px 16px', padding:'14px 16px', borderRadius:14}}>
            <div style={{display:'flex', justifyContent:'space-between', gap:12, alignItems:'flex-start', flexWrap:'wrap'}}>
              <div style={{minWidth:260, flex:1}}>
                <p className="eyebrow" style={{marginBottom:6}}>Selected part model</p>
                <h3 className="display" style={{fontSize:22, margin:0}}>{part.modelName}</h3>
                <p style={{margin:'6px 0 0', color:'var(--muted)', fontSize:13}}><strong style={{color:'var(--ink)'}}>Technical name (real):</strong> {part.technicalName}</p>
                <p style={{margin:'4px 0 0', color:'var(--muted)', fontSize:13}}><strong style={{color:'var(--ink)'}}>Part/assembly:</strong> {part.partNo} &nbsp; <strong style={{color:'var(--ink)'}}>Spec:</strong> {part.spec}</p>
                <p style={{margin:'4px 0 0', color:'var(--muted)', fontSize:12}}><strong style={{color:'var(--ink)'}}>Aircraft:</strong> {model.name} &nbsp; <strong style={{color:'var(--ink)'}}>Real engine/system:</strong> {model.engine}</p>
                <p style={{margin:'6px 0 0', color:'var(--muted)', fontSize:12}}><strong style={{color:'var(--ink)'}}>Search keywords:</strong> {part.keywords}</p>
              </div>
              <div style={{display:'flex', gap:8, flexWrap:'wrap'}}>
                <a className="xp-ctrl" href={part.videoUrl} target="_blank" rel="noreferrer" style={{textDecoration:'none'}}>
                  <Play size={14} /> Open YouTube
                </a>
                <a className="xp-ctrl" href={`https://www.google.com/search?q=${encodeURIComponent(part.keywords || (part.technicalName + ' ' + model.name))}`} target="_blank" rel="noreferrer" style={{textDecoration:'none'}}>
                  <Sparkles size={14} /> Search real model
                </a>
              </div>
            </div>
            <div style={{marginTop:12, borderRadius:12, overflow:'hidden', aspectRatio:'16/9', background:'#000'}}>
              <iframe
                title={`${part.label} video`}
                src={youtubeEmbed(part.videoUrl)}
                style={{width:'100%', height:'100%', border:0}}
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          </div>
        </div>

        {/* SIDEBAR */}
        <aside className="xp-sidebar">
          <div className="xp-sidebar-head">
            <p className="eyebrow">Mechanics & calculations</p>
            <h2 className="display xp-sidebar-title">The numbers behind the flow.</h2>
            <p className="xp-sidebar-sub">Three menus: adjust mechanics, study formulas in Calculations, and test clicked components.</p>
          </div>

          <div className="xp-side-tabs" role="tablist" aria-label="Experience sidebar menus">
            <button className={sideTab === 'mechanics' ? 'active' : ''} onClick={() => setSideTab('mechanics')}><Gauge size={15} /> Mechanics</button>
            <button className={sideTab === 'calculations' ? 'active' : ''} onClick={() => setSideTab('calculations')}><Calculator size={15} /> Calculations</button>
            <button className={sideTab === 'testing' ? 'active' : ''} onClick={() => setSideTab('testing')}><Fan size={15} /> Part Testing</button>
          </div>

          <div className="xp-side-section" style={{marginTop:12}}>
            <h3 className="xp-side-h"><Sparkles size={16} /> Selected part model</h3>
            <div className="xp-metrics" style={{marginBottom:10}}>
              <Metric label="Part" value={part.label} />
              <Metric label="Real model name" value={part.modelName} />
              <Metric label="Part / assembly" value={part.partNo} accent />
            </div>
            <p className="xp-side-p" style={{marginBottom:6}}><strong>Technical name (real):</strong> {part.technicalName}</p>
            <p className="xp-side-p" style={{marginBottom:6}}><strong>Specification:</strong> {part.spec}</p>
            <p className="xp-side-p" style={{marginBottom:10}}><strong>Search keywords:</strong> {part.keywords}</p>
            <div style={{display:'flex', gap:8, flexWrap:'wrap'}}>
              <a className="xp-ctrl" href={part.videoUrl} target="_blank" rel="noreferrer" style={{display:'inline-flex', textDecoration:'none'}}>
                <Play size={14} /> Watch on YouTube
              </a>
              <a className="xp-ctrl" href={`https://www.google.com/search?q=${encodeURIComponent(part.keywords || (part.technicalName + ' ' + model.name))}`} target="_blank" rel="noreferrer" style={{display:'inline-flex', textDecoration:'none'}}>
                <Sparkles size={14} /> Search real model
              </a>
            </div>
          </div>

          {sideTab === 'mechanics' && (
            <>
              <div className="xp-side-section">
                <h3 className="xp-side-h"><Wind size={16} /> Airflow mechanics</h3>
                <Slider label="Airspeed (V)" value={sim.speed} min={40} max={320} step={5} unit="m/s" onChange={v=>set('speed',v)} />
                <Slider label="Altitude" value={sim.altitude} min={0} max={12000} step={100} unit="m" onChange={v=>set('altitude',v)} />
                <Slider label="Wing / ref area (S)" value={sim.area} min={10} max={120} step={1} unit="m2" onChange={v=>set('area',v)} />
                <Slider label="Angle of attack (alpha)" value={sim.aoa} min={-2} max={18} step={0.5} unit="deg" onChange={v=>set('aoa',v)} />
                <div className="xp-metrics">
                  <Metric label="Air density rho" value={`${density.toFixed(3)} kg/m3`} />
                  <Metric label="Dynamic pressure q" value={`${(q/1000).toFixed(2)} kPa`} />
                  <Metric label="Mach number" value={mach.toFixed(3)} />
                  <Metric label="Lift (L = 1/2 rho V^2 S Cl)" value={`${(lift/1000).toFixed(2)} kN`} accent />
                  <Metric label="Drag (D = 1/2 rho V^2 S Cd)" value={`${(drag/1000).toFixed(2)} kN`} />
                  <Metric label="L/D ratio" value={liftToDrag.toFixed(2)} accent />
                </div>
                <p className="xp-formula-note">Cl ~ {cl(sim.aoa).toFixed(3)} ; Cd ~ {cd(sim.aoa).toFixed(4)} (simplified model)</p>
              </div>

              <div className="xp-side-section">
                <h3 className="xp-side-h"><Activity size={16} /> Projection mechanics</h3>
                <p className="xp-side-p">Forces resolved relative to the flight path / body axes.</p>
                <div className="xp-metrics">
                  <Metric label="Lift vertical component" value={`${(lift * Math.cos(sim.aoa*Math.PI/180)/1000).toFixed(2)} kN`} />
                  <Metric label="Lift horizontal component" value={`${(lift * Math.sin(sim.aoa*Math.PI/180)/1000).toFixed(2)} kN`} />
                  <Metric label="Weight (W = mg)" value={`${(weightN/1000).toFixed(2)} kN`} />
                  <Metric label="Net vertical" value={`${(netVertical/1000).toFixed(2)} kN`} accent={netVertical >= 0} warn={netVertical < 0} />
                  <Metric label="Net horizontal" value={`${(netHorizontal/1000).toFixed(2)} kN`} accent={netHorizontal >= 0} warn={netHorizontal < 0} />
                </div>
                <div className="xp-projection-bar">
                  <div className="xp-proj-row"><span>Lift</span><div className="xp-bar"><div className="xp-bar-fill" style={{width:`${Math.min(100, (lift/(weightN*1.6))*100)}%`, background:'var(--accent)'}} /></div></div>
                  <div className="xp-proj-row"><span>Weight</span><div className="xp-bar"><div className="xp-bar-fill" style={{width:`${Math.min(100, (weightN/(weightN*1.6))*100)}%`, background:'var(--warm)'}} /></div></div>
                  <div className="xp-proj-row"><span>Thrust</span><div className="xp-bar"><div className="xp-bar-fill" style={{width:`${Math.min(100, (Math.max(0,thrust)/(weightN*0.8))*100)}%`, background:'var(--accent-2)'}} /></div></div>
                  <div className="xp-proj-row"><span>Drag</span><div className="xp-bar"><div className="xp-bar-fill" style={{width:`${Math.min(100, (drag/(weightN*0.8))*100)}%`, background:'#ff8a9a'}} /></div></div>
                </div>
              </div>

              <div className="xp-side-section">
                <h3 className="xp-side-h"><Fan size={16} /> Subordinating mechanics</h3>
                <Slider label="Mass flow (m-dot)" value={sim.massFlow} min={20} max={300} step={5} unit="kg/s" onChange={v=>set('massFlow',v)} />
                <Slider label="Exhaust velocity (Ve)" value={sim.ve} min={150} max={700} step={10} unit="m/s" onChange={v=>set('ve',v)} />
                <div className="xp-metrics">
                  <Metric label="Thrust (T = m-dot (Ve - V0))" value={`${(thrust/1000).toFixed(2)} kN`} accent />
                  <Metric label="Thrust-to-weight" value={(thrust/weightN).toFixed(3)} />
                  <Metric label="Power available (T x V)" value={`${(thrust*sim.speed/1000000).toFixed(2)} MW`} />
                  <Metric label="Specific impulse (proxy)" value={`${(thrust/(sim.massFlow*9.81)).toFixed(1)} s`} />
                </div>
              </div>
            </>
          )}

          {sideTab === 'calculations' && (
            <div className="xp-side-section">
              <h3 className="xp-side-h"><Calculator size={16} /> Calculations</h3>
              <p className="xp-side-p">Choose a formula. Each result includes the formula, derivation, a YouTube derivation video, the final answer, and how it works.</p>
              <label className="xp-calc-field">
                <span>Formula</span>
                <select value={formulaKey} onChange={e => setFormulaKey(e.target.value)}>
                  {(formulas.length ? formulas : FALLBACK_FORMULAS.map(k => ({ key: k, name: k.charAt(0).toUpperCase() + k.slice(1) }))).map((f:any) => (
                    <option key={f.key} value={f.key}>{f.name}</option>
                  ))}
                </select>
              </label>
              <button className="xp-ctrl" style={{marginBottom:14}} onClick={runCalculation} disabled={calcLoading}>
                <Sparkles size={15} /> {calcLoading ? 'Calculating...' : 'Run calculation'}
              </button>

              {calculation && (
                <motion.div className="xp-calc-card" initial={{opacity:0, y:8}} animate={{opacity:1, y:0}}>
                  <h4 className="display xp-calc-title">{calculation.name}</h4>
                  <div className="xp-calc-formula">{calculation.formula}</div>
                  {calculation.variables?.length > 0 && (
                    <ul className="xp-calc-vars">{calculation.variables.map((v:string, i:number) => <li key={i}>{v}</li>)}</ul>
                  )}
                  <p className="xp-calc-sub">Derivation</p>
                  <ol className="xp-calc-derivation">
                    {(calculation.derivation || []).map((d:string, i:number) => <li key={i}>{d}</li>)}
                  </ol>
                  {calculation.video?.url && (
                    <div className="xp-calc-video">
                      <p className="xp-calc-sub"><Youtube size={14} /> Derivation video</p>
                      <iframe
                        src={youtubeEmbed(calculation.video.url)}
                        title={calculation.video.title || 'Derivation video'}
                        allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                        allowFullScreen
                      />
                      <a href={calculation.video.url} target="_blank" rel="noreferrer">
                        {calculation.video.title || 'Watch derivation'} <ExternalLink size={13} />
                      </a>
                    </div>
                  )}
                  <div className="xp-calc-answer">
                    <span>Final answer</span>
                    <strong>{calculation.resultDisplay || `${calculation.result} ${calculation.unit || ''}`}</strong>
                  </div>
                  <p className="xp-calc-sub">How it works</p>
                  <p className="xp-calc-how">{calculation.aiExplanation || calculation.howItWorks}</p>
                  {calculation.source && <p className="xp-formula-note">Engine: {calculation.source}</p>}
                </motion.div>
              )}
            </div>
          )}

          {sideTab === 'testing' && (
            <div className="xp-side-section">
              <h3 className="xp-side-h"><Fan size={16} /> Part Testing</h3>
              <p className="xp-side-p">Click a part on the 3D aircraft, the 2D diagram, or the part strip. It is added to your active component test list below.</p>
              <button className={`xp-ctrl ${compareMode ? 'active' : ''}`} onClick={() => setCompareMode(v => !v)} style={{marginBottom:12}}>
                <Layers size={15} /> {compareMode ? 'Exit comparison' : 'Compare mode'}
              </button>
              <div className="xp-test-list">
                {addedParts.map(id => {
                  const p = PARTS.find(x => x.id === id)!
                  return (
                    <button key={id} className={`xp-test-item ${selected === id ? 'active' : ''}`} onClick={() => setSelected(id)}>
                      <span className="xp-part-dot" style={{background:p.color}} />
                      <span>
                        <strong>{p.label}</strong>
                        <small>{p.short}</small>
                      </span>
                      {selected === id && <CheckCircle2 size={15} />}
                    </button>
                  )
                })}
              </div>
              <div className="xp-metrics" style={{marginTop:16}}>
                <Metric label="Active simulation" value={part.label} accent />
                <Metric label="Engine profile" value={profile?.label || engineType.replace(/-/g,' ')} />
                <Metric label={part.metricLabel} value={part.metric(sim)} accent />
              </div>
              {compareMode && (
                <div className="xp-compare" style={{marginTop:16}}>
                  <h3 className="xp-side-h"><Layers size={15} /> Side-by-side comparison</h3>
                  <p className="xp-side-p">Every selected part is evaluated with the same simulation inputs. Pick a card to make it the active simulation.</p>
                  {compareValues.length < 2 ? (
                    <p className="xp-side-p" style={{color:'#ffcf9a'}}>Add at least one more part from the model or part strip to compare.</p>
                  ) : (
                    <div className="xp-compare-grid">
                      {compareValues.map(({ part: p, value }) => (
                        <button key={p.id} className={`xp-compare-card ${selected === p.id ? 'active' : ''}`} onClick={() => setSelected(p.id)}>
                          <span className="xp-compare-head">
                            <span className="xp-part-dot" style={{background:p.color}} />
                            <strong>{p.label}</strong>
                          </span>
                          <small>{p.short}</small>
                          <span className="xp-compare-value">{p.metric(sim)}</span>
                          <span className="xp-compare-bar"><span style={{width:`${Math.min(100, Math.max(6, Math.abs(value) / maxCompare * 100))}%`, background:p.color}} /></span>
                          <span className="xp-compare-foot">relative {p.metricLabel.toLowerCase()}</span>
                        </button>
                      ))}
                    </div>
                  )}
                </div>
              )}
              <button className="xp-ctrl" style={{marginTop:14}} onClick={() => { setAddedParts([selected]); setSelected('fan') }}>
                <RotateCcw size={15} /> Reset test list
              </button>
              {profile?.note && <p className="xp-side-p" style={{marginTop:14}}><Sparkles size={13} style={{verticalAlign:'middle'}} /> {profile.note}</p>}
            </div>
          )}
        </aside>
      </section>
    </div>
  )
}

function Slider({ label, value, min, max, step, unit, onChange }: { label: string; value: number; min: number; max: number; step: number; unit: string; onChange: (v:number)=>void }) {
  return (
    <label className="xp-slider">
      <div className="xp-slider-top"><span>{label}</span><strong>{value} <small>{unit}</small></strong></div>
      <input type="range" min={min} max={max} step={step} value={value} onChange={e=>onChange(Number(e.target.value))} />
    </label>
  )
}

function Metric({ label, value, accent, warn }: { label: string; value: string; accent?: boolean; warn?: boolean }) {
  return (
    <div className={`xp-metric ${accent ? 'accent' : ''} ${warn ? 'warn' : ''}`}>
      <span className="xp-metric-label">{label}</span>
      <span className="xp-metric-val">{value}</span>
    </div>
  )
}

function arrow(ctx: CanvasRenderingContext2D, x1:number,y1:number,x2:number,y2:number,color:string){
  const head=8; const angle=Math.atan2(y2-y1,x2-x1)
  ctx.strokeStyle=color; ctx.fillStyle=color; ctx.lineWidth=2.5
  ctx.beginPath(); ctx.moveTo(x1,y1); ctx.lineTo(x2,y2); ctx.stroke()
  ctx.beginPath(); ctx.moveTo(x2,y2)
  ctx.lineTo(x2-head*Math.cos(angle-Math.PI/6), y2-head*Math.sin(angle-Math.PI/6))
  ctx.lineTo(x2-head*Math.cos(angle+Math.PI/6), y2-head*Math.sin(angle+Math.PI/6))
  ctx.closePath(); ctx.fill()
}
function label(ctx: CanvasRenderingContext2D, text:string, x:number,y:number,color:string){
  ctx.fillStyle=color; ctx.font='700 12px "Space Grotesk", sans-serif'; ctx.fillText(text,x,y)
}
