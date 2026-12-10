import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFileSync } from 'node:fs';
import { desempenhoPorNivel, indiceErroPonderado, alertasPorNivel, estatisticaNivel, situacaoNivel, niveisPorNo, PESO_ERRO_NIVEL, META_ACERTO_NIVEL, MIN_AMOSTRA_NIVEL } from '../src/lib/difficulty-performance.js';
import { groupResponsesByTopic } from '../src/lib/daily-question-performance.js';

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

test('pesos, metas e amostra mínima não mudam com a apresentação', () => {
  assert.deepEqual({ ...PESO_ERRO_NIVEL }, { 1: 3, 2: 2, 3: 1 });
  assert.deepEqual({ ...META_ACERTO_NIVEL }, { 1: 0.9, 2: 0.75, 3: 0.6 });
  assert.equal(MIN_AMOSTRA_NIVEL, 10);
});

test('situação do nível: fácil abaixo da meta é revisão de base mesmo com amostra pequena', () => {
  const s = (l, c, w) => estatisticaNivel({ correct: c, wrong: w }, l);
  assert.equal(situacaoNivel(s(1, 0, 0)), 'vazio');
  assert.equal(situacaoNivel(undefined), 'vazio');
  assert.equal(situacaoNivel(s(1, 4, 1)), 'base');
  assert.equal(situacaoNivel(s(1, 10, 4)), 'base');
  assert.equal(situacaoNivel(s(1, 5, 0)), 'amostra');
  assert.equal(situacaoNivel(s(1, 19, 1)), 'meta');
  assert.equal(situacaoNivel(s(2, 3, 2)), 'amostra');
  assert.equal(situacaoNivel(s(2, 6, 5)), 'abaixo');
  assert.equal(situacaoNivel(s(2, 9, 3)), 'meta');
  assert.equal(situacaoNivel(s(3, 4, 6)), 'abaixo');
  assert.equal(situacaoNivel(s(3, 6, 4)), 'meta');
});

test('níveis por nó: matéria soma os assuntos do edital e, com os sem nível, fecha o total da linha', () => {
  const subjects = [{ id: 'lg', name: 'Linguística', topics: [{ id: 'lg-1' }] }, { id: 'dc', name: 'DC', topics: [{ id: 'dc-1' }, { id: 'dc-2' }] }];
  const questions = [...qs].map(([id, q]) => ({ id, ...q }));
  const responses = [
    { qid: 'f1', result: 'wrong' }, { qid: 'f2', result: 'correct' }, { qid: 'm1', result: 'correct' },
    { qid: 'd1', result: 'wrong' }, { qid: 'd2', result: 'blank' }, { qid: 'd3', result: 'correct' }, { qid: 'x', result: 'wrong' },
  ];
  const map = niveisPorNo(desempenhoPorNivel(responses, qs), subjects);
  const rows = groupResponsesByTopic(responses, questions, subjects);
  const soma = (lv, k) => [1, 2, 3].reduce((n, l) => n + lv.levels[l][k], 0);
  const dc = rows.find(r => r.id === 'dc');
  const dcLv = map.get('dc');
  assert.equal(soma(dcLv, 'correct') + soma(dcLv, 'wrong') + 1, dc.correct + dc.wrong, 'um erro em item sem nível (x)');
  assert.equal(soma(dcLv, 'blank'), dc.blank);
  assert.equal(map.get('dc-2').levels[3].valid, 2);
  assert.equal(map.get('lg').levels[1].wrong, 1);
  assert.equal(situacaoNivel(map.get('lg').levels[1]), 'base');
  assert.equal(map.has('dc-9'), false);
});

test('Desempenho tem um só bloco com níveis e sem cor solta nos componentes', () => {
  const screen = readFileSync('src/components/qb/screens/PerformanceScreen.jsx', 'utf8');
  assert.doesNotMatch(screen, /DifficultyPerformancePanel/);
  assert.match(screen, /summary=\{<DifficultySummary/);
  for (const f of ['src/components/qb/performance/SubjectPerformanceExplorer.jsx', 'src/components/qb/performance/DifficultyLevels.jsx']) {
    const src = readFileSync(f, 'utf8');
    assert.doesNotMatch(src, /#[0-9a-f]{3,8}\b|rgba?\(/i, f + ' sem cor solta');
    assert.doesNotMatch(src, /style=\{\{/, f + ' sem estilo inline');
  }
  const css = readFileSync('src/components/qb/performance/performance.css', 'utf8').split('.qb-performance-v4-hero')[0];
  assert.doesNotMatch(css, /#[0-9a-f]{3,8}\b|rgba?\(/i, 'CSS do bloco só com tokens');
});
