import fs from 'fs';

const path = 'src/pages/HomePage.tsx';
const lines = fs.readFileSync(path, 'utf8').split(/\r?\n/);
const start = lines.findIndex(l => l.includes('<form className="help-form glass"'));
if (start < 0) throw new Error('form start not found');
let end = start;
while (end < lines.length && !lines[end].trim().startsWith('</form>')) end++;
if (end >= lines.length) throw new Error('form end not found');
const replacement = fs.readFileSync('scripts/home-help-form.txt', 'utf8').replace(/\r?\n$/, '');
lines.splice(start, end - start + 1, ...replacement.split(/\r?\n/));
fs.writeFileSync(path, lines.join('\n'));
console.log('home help patched');
