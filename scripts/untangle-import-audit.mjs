import console from 'node:console';
import process from 'node:process';
import { execFileSync } from 'node:child_process';
import { posix } from 'node:path';

const extensions = ['', '.js', '.jsx', '.ts', '.tsx', '/index.js', '/index.jsx', '/index.ts', '/index.tsx'];
const git = (args, options = {}) => execFileSync('git', args, { maxBuffer: 80 * 1024 * 1024, ...options });

// Snapshot only committed source; count unique importer/importee pairs.
// Covers literal imports (including dynamic) and re-exports, not runtime/glob edges.
function snapshot(ref) {
  const filenames = git(['ls-tree', '-r', '--name-only', ref, 'src'], { encoding: 'utf8' })
    .trim().split(/\r?\n/).filter(file => /\.[jt]sx?$/.test(file));
  const contents = git(['cat-file', '--batch'], { input: filenames.map(file => ref + ':' + file).join('\n') + '\n' });
  const names = new Set(filenames);
  const edges = new Map();
  let offset = 0;
  for (const file of filenames) {
    const newline = contents.indexOf(10, offset);
    const length = Number(contents.subarray(offset, newline).toString().split(' ').at(-1));
    if (!Number.isInteger(length)) throw new Error('Missing blob for ' + file);
    const code = contents.subarray(newline + 1, newline + 1 + length).toString('utf8');
    offset = newline + 2 + length;
    const imports = [...code.matchAll(/(?:\b(?:import|export)\s+(?:[^;'"()]*?\s+from\s+)?|\bimport\s*\(\s*)['"]([^'"\r\n]+)['"]/g)]
      .map(match => match[1]);
    const localImports = imports.map(name => name.startsWith('@/') ? 'src/' + name.slice(2)
      : name.startsWith('.') ? posix.normalize(posix.join(posix.dirname(file), name)) : null);
    const resolved = localImports.filter(Boolean)
      .map(name => extensions.map(ext => name + ext).find(candidate => names.has(candidate))).filter(Boolean);
    edges.set(file, [...new Set(resolved)]);
  }
  return edges;
}

function findCycles(edges) {
  let stamp = 0;
  const low = new Map();
  const index = new Map();
  const onStack = new Set();
  const stack = [];
  const cycles = [];
  const visit = file => {
    index.set(file, stamp);
    low.set(file, stamp++);
    stack.push(file);
    onStack.add(file);
    for (const dependency of edges.get(file)) {
      if (!index.has(dependency)) {
        visit(dependency);
        low.set(file, Math.min(low.get(file), low.get(dependency)));
      } else if (onStack.has(dependency)) {
        low.set(file, Math.min(low.get(file), index.get(dependency)));
      }
    }
    if (index.get(file) !== low.get(file)) return;
    let member;
    const component = [];
    do {
      member = stack.pop();
      onStack.delete(member);
      component.push(member);
    } while (member !== file);
    if (component.length > 1 || edges.get(file).includes(file)) cycles.push(component.sort());
  };
  for (const file of edges.keys()) if (!index.has(file)) visit(file);
  return cycles;
}

const refs = process.argv.slice(2);
for (const ref of refs.length ? refs : ['a1ff1b1', 'HEAD']) {
  const edges = snapshot(ref);
  const links = [...edges.values()].reduce((sum, imports) => sum + imports.length, 0);
  console.log(ref, edges.size, links, JSON.stringify(findCycles(edges)));
}
