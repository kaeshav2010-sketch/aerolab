import { writeFileSync } from 'node:fs';
import { aircraft, categories } from '../server/src/data/aircraft.js';

const categoryUnion = categories.map(c => `'${c}'`).join(' | ');
const categoryList = ['All', ...categories].map(c => `'${c}'`).join(', ');

const faqs = `export const faqs = [
  { q: 'How do I log in to AeroLab?', a: 'Use any email address and a password. New users can create an account from the login page; existing users can log in directly. The creator/owner account can also use creator sign-in to view private usage analytics.' },
  { q: 'What can I learn in the Experience screen?', a: 'The Experience screen visualizes airflow over an aircraft and inside its engine. Click any part (fan, compressor, combustor, turbine, nozzle, wing) to see how it works, then use the mechanics sidebar to calculate airflow, force projection, and supporting performance values.' },
  { q: 'How do I use the mechanics sidebar calculations?', a: 'Open the Experience page and use the sliders in the sidebar (velocity, density, area, angle, mass flow, etc.). Formulas update live so you can see how inputs affect lift, drag, thrust, Mach number, and force components.' },
  { q: 'Can I explore aircraft by category?', a: 'Yes. Open Discover from the 3-dash menu. Models are grouped by Commercial, Military, Cargo, General Aviation, Helicopter, UAV, Business, Trainer, Agricultural, and Research categories, with AI search, filters, and real aircraft photos.' },
  { q: 'Is the airflow simulation scientifically exact?', a: 'The visuals are educational illustrations designed to help students understand core mechanics and flow direction. The sidebar formulas use standard aerospace equations for learning and estimation.' },
  { q: 'Which browsers are supported?', a: 'AeroLab works best on modern Chromium, Edge, Firefox, and Safari browsers. For the smoothest animations, enable hardware acceleration.' },
]`;

const content = `export type Aircraft = {
  id: string
  name: string
  category: ${categoryUnion}
  manufacturer: string
  role: string
  engine: string
  engineType?: string
  engineCount?: number
  speed: string
  range: string
  image: string
  description: string
  highlights: string[]
  analysis: { title: string; text: string }[]
  features?: string[]
}

export const categories = [${categoryList}] as const

export const aircraft: Aircraft[] = ${JSON.stringify(aircraft, null, 2)}

${faqs}
`;

writeFileSync(new URL('../src/data/content.ts', import.meta.url), content, 'utf8');
console.log(`Synced ${aircraft.length} aircraft across ${categories.length} categories.`);
