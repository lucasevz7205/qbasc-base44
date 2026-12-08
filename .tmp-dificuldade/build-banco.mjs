import fs from 'node:fs';
import path from 'node:path';
import crypto from 'node:crypto';

const dir = '.tmp-dificuldade';
const sha = (s) => crypto.createHash('sha256').update(s).digest('hex');

const dec = {};
let prev = '';
for (let i = 0; i < 8; i++) {
  for (const l of fs.readFileSync(path.join(dir, `db${i}.txt`), 'utf8').split('\n')) {
    if (!l) continue;
    const lv = Number(l[0]);
    const dot = l.indexOf('.');
    const id = prev.slice(0, Number(l.slice(1, dot))) + l.slice(dot + 1);
    dec[id] = lv;
    prev = id;
  }
}
const ids = Object.keys(dec);
console.log('chunk entries', ids.length);
console.log('chunk sha', sha(ids.sort().map((k) => `${k}:${dec[k]}`).join('\n')));

const overlap = [];
prev = '';
for (const l of fs.readFileSync(path.join(dir, 'overlap.txt'), 'utf8').split('\n')) {
  if (!l) continue;
  const dot = l.indexOf('.');
  const id = prev.slice(0, Number(l.slice(0, dot))) + l.slice(dot + 1);
  overlap.push(id);
  prev = id;
}
console.log('overlap', overlap.length, sha(overlap.join('\n')).slice(0, 16));

const kitLevels = {};
function walk(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p);
    else if (e.name === 'itens.json') {
      const arr = JSON.parse(fs.readFileSync(p, 'utf8'));
      for (const it of Array.isArray(arr) ? arr : arr.itens || []) {
        if (it && it.id != null && it.dificuldade != null) kitLevels[it.id] = Number(it.dificuldade);
      }
    }
  }
}
walk('src/data/kits');

const out = { ...dec };
const missing = [];
for (const id of overlap) {
  if (kitLevels[id] == null) missing.push(id);
  else out[id] = kitLevels[id];
}
console.log('overlap missing in kits', missing.length, missing.slice(0, 5));
const keys = Object.keys(out).sort();
console.log('total', keys.length);
console.log('full sha', sha(keys.map((k) => `${k}:${out[k]}`).join('\n')));
const sorted = Object.fromEntries(keys.map((k) => [k, out[k]]));
if (process.argv.includes('--write')) {
  fs.writeFileSync('src/data/dificuldade-banco.json', JSON.stringify(sorted) + '\n');
  console.log('written');
}
