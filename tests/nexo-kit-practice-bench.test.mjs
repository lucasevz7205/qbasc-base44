import { test } from 'node:test';
import assert from 'node:assert/strict';
import { CP9_PRACTICES } from '../src/lib/nexo/cp9-practices.js';
import { CP10_PRACTICES } from '../src/lib/nexo/cp10-practices.js';
import { TI11_PRACTICES } from '../src/lib/nexo/ti11-practices.js';
import { modeloDaBancada, respostaInicial } from '../src/lib/nexo/kit-practice-engine.js';
import { acesosEsperados, kitPracticeBench } from '../src/lib/nexo/anatomy/kit-practice-bench.mjs';
import { cp9Bench } from '../src/lib/nexo/anatomy/cp9-bench.mjs';
import { cp10Bench } from '../src/lib/nexo/anatomy/cp10-bench.mjs';
import { ti11Bench } from '../src/lib/nexo/anatomy/ti11-bench.mjs';

const litCount = svg => (svg.match(/data-lit=""/g) || []).length;
const conjuntos = [[CP9_PRACTICES, cp9Bench], [CP10_PRACTICES, cp10Bench], [TI11_PRACTICES, ti11Bench]];

test('every example step lights exactly what the grading model marks as right', () => {
  for (const [practices, bench] of conjuntos) {
    for (const p of practices) {
      for (const passo of p.exemplo.passos) {
        const svg = bench(p.exemplo.modelo, passo.resposta, { corrigido: true });
        const esperado = acesosEsperados(modeloDaBancada(p.exemplo.modelo, passo.resposta, { corrigido: true }));
        assert.equal(litCount(svg), esperado, p.title + ' · ' + passo.titulo);
      }
    }
  }
});

test('before checking, training benches light nothing except simulation lamps', () => {
  for (const [practices, bench] of conjuntos) {
    for (const p of practices) {
      const r = respostaInicial(p.treino);
      const svg = bench(p.treino, r);
      const esperado = p.treino.mecanica === 'simular' ? acesosEsperados(modeloDaBancada(p.treino, r)) : 0;
      assert.equal(litCount(svg), esperado, p.title);
      assert.doesNotMatch(svg, /kit-bench--ok|kit-bench--erro/, p.title + ': marks before checking');
    }
  }
});

test('after checking, wrong decisions are marked in crimson and right ones in green', () => {
  const p = CP10_PRACTICES.find(x => x.mecanica === 'ordenar');
  const svg = cp10Bench(p.treino, p.treino.ordemInicial, { corrigido: true });
  assert.match(svg, /kit-bench--erro/);
  const certo = cp10Bench(p.treino, p.treino.ordemCorreta, { corrigido: true });
  assert.doesNotMatch(certo, /kit-bench--erro/);
  assert.equal(litCount(certo), p.treino.etapas.length);
});

test('the bench is pure and accessible', () => {
  const p = CP9_PRACTICES[1];
  const r = p.exemplo.passos.at(-1).resposta;
  assert.equal(cp9Bench(p.exemplo.modelo, r), cp9Bench(p.exemplo.modelo, r));
  const svg = cp9Bench(p.exemplo.modelo, r);
  assert.match(svg, /role="img"/);
  assert.match(svg, /aria-label="Balança: Maquiavel \(2\), Bodin \(1\)"/);
  assert.match(cp9Bench(p.exemplo.modelo, r, { standalone: true }), /<style>/);
});

test('unknown bench type is rejected', () => {
  assert.throws(() => kitPracticeBench({ tipo: 'x' }));
});
