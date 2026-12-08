import assert from 'node:assert/strict';
import { test } from 'node:test';
import { desempenhoPorNivel, indiceErroPonderado, alertasPorNivel, estatisticaNivel } from '../src/lib/difficulty-performance.js';

const qs = new Map([
  ['f1', { difficulty: 1, subjectId: 'lg', topicId: 'lg-1' }],
  ['f2', { difficulty: 1, subjectId: 'lg', topicId: 'lg-1' }],
  ['m1', { difficulty: '2', subjectId: 'dc', topicId: 'dc-1' }],
  ['d1', { difficulty: 3, subjectId: 'dc', topicId: 'dc-2' }],
  ['d2', { difficulty: 3, subjectId: 'dc', topicId: 'dc-2' }],
  ['d3', { difficulty: 3, subjectId: 'dc', topicId: 'dc-2' }],
  ['x', { subjectId: 'dc', topicId: 'dc-1' }],
]);

test('conta por nível, separa itens sem nível e aceita as duas formas de linha', () => {
  const r = desempenhoPorNivel([
    { qid: 'f1', result: 'wrong' }, { qid: 'f2', result: 'correct' },
    { itemId: 'm1', resultado: 'C' }, { itemId: 'd1', resultado: 'E' }, { itemId: 'd2', resultado: 'B' },
    { qid: 'x', result: 'wrong' }, { qid: 'nao-existe', result: 'correct' },
  ], qs);
  assert.deepEqual([r.levels[1].correct, r.levels[1].wrong], [1, 1]);
  assert.equal(r.levels[2].accuracy, 1);
  assert.equal(r.levels[3].blank, 1);
  assert.equal(r.levels[3].valid, 1);
  assert.equal(r.semNivel.n, 2);
  assert.equal(r.total, 5);
  assert.equal(r.porMateria.find(m => m.subjectId === 'lg').levels[1].wrong, 1);
});

test('índice pesa mais o erro na fácil do que na difícil', () => {
  const s = (l, c, w) => estatisticaNivel({ correct: c, wrong: w }, l);
  const erraFacil = indiceErroPonderado({ 1: s(1, 8, 2), 2: s(2, 10, 0), 3: s(3, 10, 0) });
  const erraDificil = indiceErroPonderado({ 1: s(1, 10, 0), 2: s(2, 10, 0), 3: s(3, 8, 2) });
  assert.ok(erraFacil > erraDificil);
  assert.equal(erraFacil, 6 / 60);
  assert.equal(erraDificil, 2 / 60);
  assert.equal(indiceErroPonderado({ 1: s(1, 0, 0), 2: s(2, 0, 0), 3: s(3, 0, 0) }), null);
});

test('fácil errada vira revisão de base; difícil abaixo da meta com amostra indica revisão aprofundada', () => {
  const r = desempenhoPorNivel([
    { qid: 'f1', result: 'wrong' },
    { qid: 'd1', result: 'wrong' }, { qid: 'd2', result: 'wrong' }, { qid: 'd3', result: 'correct' },
  ], qs);
  const { base, aprofundar } = alertasPorNivel(r);
  assert.deepEqual(base.map(b => b.topicId), ['lg-1']);
  assert.deepEqual(aprofundar.map(a => a.topicId), ['dc-2']);
  assert.equal(alertasPorNivel(r, { minDificeis: 4 }).aprofundar.length, 0);
});
