import test from 'node:test';
import assert from 'node:assert/strict';
import { RF15_PRACTICES } from '../src/lib/nexo/rf15-practices.js';
import { legendaRf15 } from '../src/lib/nexo/anatomy/rf15-legenda.mjs';
import { rf15Bench } from '../src/lib/nexo/anatomy/rf15-bench.mjs';

const texto = legenda => legenda.map(l => l.texto).join('|');
const ramo = id => RF15_PRACTICES.find(p => p.ramoId === id);

test('toda prática do RF 1.5 tem legenda com texto do próprio assunto, no exemplo e no treino', () => {
  for (const pratica of RF15_PRACTICES) {
    for (const modo of ['exemplo', 'treino']) {
      const legenda = legendaRf15(pratica, { modo });
      assert.ok(legenda.length >= 1 && legenda.length <= 6, pratica.title + ' ' + modo);
      assert.ok(legenda.every(l => typeof l.texto === 'string' && l.texto.length > 0), pratica.title);
    }
  }
});

test('a legenda muda quando o aluno muda a decisão', () => {
  const r1 = ramo('r1');
  assert.notEqual(
    texto(legendaRf15(r1, { modo: 'exemplo', ajustes: {} })),
    texto(legendaRf15(r1, { modo: 'exemplo', ajustes: { modo: 'sinais', origem: 'restauracao' } })),
  );
  const r3 = ramo('r3');
  assert.notEqual(
    texto(legendaRf15(r3, { modo: 'treino', ajustes: {} })),
    texto(legendaRf15(r3, { modo: 'treino', ajustes: { T1: 'itn' } })),
  );
  const r4 = ramo('r4');
  assert.notEqual(
    texto(legendaRf15(r4, { modo: 'treino', ajustes: { primeira: 'virgula' } })),
    texto(legendaRf15(r4, { modo: 'treino', ajustes: { primeira: 'sem' } })),
  );
});

test('sem decisão a legenda não entrega a resposta e o SVG é determinístico', () => {
  const r3 = ramo('r3');
  assert.ok(!texto(legendaRf15(r3, { modo: 'treino' })).includes('12%'));
  assert.equal(rf15Bench(r3, { modo: 'treino' }), rf15Bench(r3, { modo: 'treino' }));
});

test('a legenda aparece no SVG da bancada', () => {
  const r4 = ramo('r4');
  const svg = rf15Bench(r4, { modo: 'treino', ajustes: { primeira: 'virgula' } });
  assert.ok(svg.includes('Não, pode sair.'));
});
