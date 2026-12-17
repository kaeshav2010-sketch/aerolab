import fs from 'fs';

const path = 'src/pages/ExperiencePage.tsx';
const s = fs.readFileSync(path, 'utf8');
const lines = s.split(/\r?\n/);
const start = lines.findIndex(l => l.includes('{/* SIDEBAR */}'));
const end = lines.findIndex((l, i) => i > start && l.trim() === '</aside>');
if (start < 0 || end < 0) throw new Error('sidebar markers not found');

const sidebar = fs.readFileSync('scripts/experience-sidebar.txt', 'utf8').replace(/\r?\n$/, '');
lines.splice(start, end - start + 1, ...sidebar.split(/\r?\n/));
fs.writeFileSync(path, lines.join('\n'));
console.log('sidebar patched');
