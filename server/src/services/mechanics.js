export function computeAirflow({ speed = 180, altitude = 2000, aoa = 5, area = 28, massFlow = 120, ve = 420, weightKg = 65000 }) {
  const rho = 1.225 * Math.pow(Math.max(0.1, 1 - 0.0000226 * altitude), 4.256);
  const a = Math.max(-5, Math.min(18, aoa));
  const clBase = 0.25 + 0.11 * a;
  const stall = a > 14 ? Math.max(0.2, 1 - (a - 14) * 0.12) : 1;
  const cl = Math.max(0, clBase * stall);
  const cd = 0.028 + 0.0009 * a * a;
  const q = 0.5 * rho * speed * speed;
  const lift = q * area * cl;
  const drag = q * area * cd;
  const thrust = massFlow * (ve - speed);
  const mach = speed / 340.3;
  const liftToDrag = drag > 0 ? lift / drag : 0;
  const weightN = weightKg * 9.81;
  const aoaRad = (aoa * Math.PI) / 180;
  const netVertical = lift - weightN * Math.cos(aoaRad);
  const netHorizontal = thrust - drag - weightN * Math.sin(aoaRad);
  const reynolds = (rho * speed * 2) / 0.0000181; // rough, chord ~2m
  return {
    inputs: { speed, altitude, aoa, area, massFlow, ve, weightKg },
    rho, q, cl, cd, lift, drag, thrust, mach, liftToDrag, weightN, netVertical, netHorizontal, reynolds,
  };
}

const FORMULAS = {
  lift: {
    key: 'lift',
    name: 'Lift Equation',
    formula: 'L = 1/2 * rho * V^2 * S * Cl',
    variables: ['L = lift (N)', 'rho = air density (kg/m^3)', 'V = airspeed (m/s)', 'S = wing/reference area (m^2)', 'Cl = lift coefficient'],
    derivation: [
      'Dynamic pressure comes from Bernoulli: q = 1/2 * rho * V^2.',
      'Aerodynamic force scales with dynamic pressure and area: F ~ q * S.',
      'Lift coefficient Cl captures shape, camber, and angle-of-attack effects (from experiments/airfoil data).',
      'Combining gives L = q * S * Cl = 1/2 * rho * V^2 * S * Cl.'
    ],
    video: { title: 'Lift Equation Explained (aerodynamics basics)', url: 'https://www.youtube.com/watch?v=E3i_XHlVCeU' },
    compute: (i) => { const r = computeAirflow(i); return { result: r.lift, unit: 'N', resultDisplay: `${(r.lift/1000).toFixed(2)} kN`, howItWorks: `At V=${i.speed} m/s, rho=${r.rho.toFixed(3)} kg/m^3, S=${i.area} m^2, Cl=${r.cl.toFixed(3)}, the wing produces ${(r.lift/1000).toFixed(2)} kN of lift.` , context: r }; }
  },
  drag: {
    key: 'drag',
    name: 'Drag Equation',
    formula: 'D = 1/2 * rho * V^2 * S * Cd',
    variables: ['D = drag (N)', 'rho = air density', 'V = airspeed', 'S = reference area', 'Cd = drag coefficient'],
    derivation: [
      'Start from dynamic pressure q = 1/2 * rho * V^2.',
      'Drag is the aerodynamic force opposing motion: D ~ q * S.',
      'Cd models parasitic + induced drag characteristics for the configuration.',
      'Therefore D = 1/2 * rho * V^2 * S * Cd.'
    ],
    video: { title: 'The Drag Equation (NASA)', url: 'https://www.youtube.com/watch?v=GMmNKUlXXDs' },
    compute: (i) => { const r = computeAirflow(i); return { result: r.drag, unit: 'N', resultDisplay: `${(r.drag/1000).toFixed(2)} kN`, howItWorks: `With Cd=${r.cd.toFixed(4)} at AoA=${i.aoa} deg, the aircraft experiences ${(r.drag/1000).toFixed(2)} kN of drag.`, context: r }; }
  },
  thrust: {
    key: 'thrust',
    name: 'Jet Thrust (Momentum) Equation',
    formula: 'T = m_dot * (Ve - V0)',
    variables: ['T = net thrust (N)', 'm_dot = mass flow rate (kg/s)', 'Ve = exhaust velocity (m/s)', 'V0 = freestream/inlet velocity (m/s)'],
    derivation: [
      "From Newton's 2nd law in momentum form: F = d(mv)/dt.",
      'For steady flow, force equals mass flow times velocity change.',
      'Air enters at V0 and leaves at Ve, so momentum change rate is m_dot*(Ve - V0).',
      'Thus net thrust T = m_dot * (Ve - V0) (simplified, pressure terms neglected).'
    ],
    video: { title: 'Jet Engine Thrust - Momentum Theory', url: 'https://www.youtube.com/watch?v=0lW6Pq8eV7E' },
    compute: (i) => { const r = computeAirflow(i); return { result: r.thrust, unit: 'N', resultDisplay: `${(r.thrust/1000).toFixed(2)} kN`, howItWorks: `Mass flow ${i.massFlow} kg/s accelerated from ${i.speed} to ${i.ve} m/s gives ${(r.thrust/1000).toFixed(2)} kN thrust.`, context: r }; }
  },
  bernoulli: {
    key: 'bernoulli',
    name: "Bernoulli's Principle (Dynamic Pressure)",
    formula: 'P + 1/2 * rho * V^2 + rho*g*h = constant;  q = 1/2 * rho * V^2',
    variables: ['P = static pressure', 'rho = density', 'V = velocity', 'q = dynamic pressure', 'h = height'],
    derivation: [
      'Apply conservation of energy along a streamline for incompressible, inviscid flow.',
      'Pressure energy + kinetic energy + potential energy per volume remains constant.',
      'This yields P + 1/2*rho*V^2 + rho*g*h = constant.',
      'The term q = 1/2*rho*V^2 is dynamic pressure, central to lift/drag calculations.'
    ],
    video: { title: "Bernoulli's Principle", url: 'https://www.youtube.com/watch?v=DW4rItB20h4' },
    compute: (i) => { const r = computeAirflow(i); return { result: r.q, unit: 'Pa', resultDisplay: `${(r.q/1000).toFixed(2)} kPa`, howItWorks: `At ${i.speed} m/s and rho ${r.rho.toFixed(3)} kg/m^3, dynamic pressure is ${(r.q/1000).toFixed(2)} kPa.`, context: r }; }
  },
  mach: {
    key: 'mach',
    name: 'Mach Number',
    formula: 'M = V / a',
    variables: ['M = Mach number', 'V = true airspeed (m/s)', 'a = speed of sound (m/s)'],
    derivation: [
      'Speed of sound is the rate pressure disturbances travel in a medium.',
      'Compressibility effects scale with how close V is to a.',
      'Define Mach number as the ratio M = V/a.',
      'M < 1 subsonic, M ~ 1 transonic, M > 1 supersonic.'
    ],
    video: { title: 'What is Mach Number?', url: 'https://www.youtube.com/watch?v=q-e42a1lUj8' },
    compute: (i) => { const r = computeAirflow(i); return { result: r.mach, unit: '', resultDisplay: `Mach ${r.mach.toFixed(3)}`, howItWorks: `At ${i.speed} m/s (a~340.3 m/s near sea level), Mach = ${r.mach.toFixed(3)}.`, context: r }; }
  }
};

export function listFormulas() {
  return Object.values(FORMULAS).map(({ key, name, formula, variables, derivation, video }) => ({ key, name, formula, variables, derivation, video }));
}

export function calculateByFormula(key, inputs) {
  const f = FORMULAS[key];
  if (!f) return null;
  const out = f.compute(inputs || {});
  return { key: f.key, name: f.name, formula: f.formula, variables: f.variables, derivation: f.derivation, video: f.video, ...out };
}
