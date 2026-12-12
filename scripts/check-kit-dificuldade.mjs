#!/usr/bin/env node
// Confere a regra 3-2-1 de dificuldade (Lucas, 08/12/2026) nos kits de estudo.
// Uso: node scripts/check-kit-dificuldade.mjs            -> relatório de todos os kits (não falha)
//      node scripts/check-kit-dificuldade.mjs lg-5-3 ...  -> confere só esses kits e falha se algum sair da regra
import fs from 'node:fs';
import console from 'node:console';
import process from 'node:process';
import { URL, fileURLToPath } from 'node:url';
import path from 'node:path';
import { difficultyTargets, normalizeDifficultyLevel } from '../src/lib/question-difficulty.js';

const ROOT = fileURLToPath(new URL('../src/data/kits', import.meta.url));
const TOLERANCE = 1;

function findKits(dir, out = []) {
  for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) findKits(full, out);
    else if (entry.name === 'itens.json') out.push(full);
  }
  return out;
}

export function checkKit(items) {
  const counts = { 1: 0, 2: 0, 3: 0, sem: 0 };
  for (const item of items) {
    const level = normalizeDifficultyLevel(item?.dificuldade);
    counts[level || 'sem']++;
  }
  const targets = difficultyTargets(items.length);
  const problems = [];
  if (counts.sem) problems.push(`${counts.sem} sem nível`);
  for (const [level, name] of [[1, 'fáceis'], [2, 'médios'], [3, 'difíceis']]) {
    if (Math.abs(counts[level] - targets[level]) > TOLERANCE) problems.push(`${name} ${counts[level]} (meta ${targets[level]})`);
  }
  return { total: items.length, counts, targets, ok: problems.length === 0, problems };
}

const wanted = process.argv.slice(2);
if (process.argv[1] && import.meta.url.endsWith(path.basename(process.argv[1]))) {
  const files = findKits(ROOT).filter(file => !wanted.length || wanted.includes(path.basename(path.dirname(file))));
  if (wanted.length && files.length !== wanted.length) {
    const found = new Set(files.map(file => path.basename(path.dirname(file))));
    console.error('Kit não encontrado: ' + wanted.filter(id => !found.has(id)).join(', '));
    process.exit(2);
  }
  let failed = 0;
  for (const file of files.sort()) {
    const kit = path.basename(path.dirname(file));
    const result = checkKit(JSON.parse(fs.readFileSync(file, 'utf8')).filter(item => !item?.arquivadoPorAuditoria)); // itens arquivados na auditoria de 09/12 não contam
    const { counts, targets } = result;
    if (!result.ok) failed++;
    console.log(`${result.ok ? 'OK  ' : 'FORA'} ${kit.padEnd(10)} ${String(result.total).padStart(3)} itens · ${counts[1]}/${counts[2]}/${counts[3]} (meta ${targets[1]}/${targets[2]}/${targets[3]})${result.problems.length ? ' · ' + result.problems.join('; ') : ''}`);
  }
  console.log(`\n${files.length - failed} de ${files.length} kits dentro da regra 3-2-1 (tolerância de ${TOLERANCE} item por nível).`);
  if (wanted.length && failed) process.exit(1);
}
