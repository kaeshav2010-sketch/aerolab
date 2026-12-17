import fs from 'fs';

const path = 'src/data/content.ts';
let s = fs.readFileSync(path, 'utf8');
const map = {
  a320: 'high-bypass-turbofan',
  b787: 'high-bypass-turbofan',
  f16: 'afterburning-turbofan',
  tejas: 'afterburning-turbofan',
  c17: 'high-bypass-turbofan',
  cessna172: 'piston-prop',
  bell206: 'turboshaft',
  mq9: 'turboprop',
};

const lines = s.split(/\r?\n/);
let currentId = '';
const out = [];
for (const line of lines) {
  const idMatch = line.match(/^\s*id: '([^']+)'/);
  if (idMatch) currentId = idMatch[1];
  out.push(line);
  if (/^\s*engine: /.test(line) && map[currentId]) {
    const indent = line.match(/^\s*/)[0];
    out.push(`${indent}engineType: '${map[currentId]}',`);
  }
}
fs.writeFileSync(path, out.join('\n'));
console.log('engineType added');
