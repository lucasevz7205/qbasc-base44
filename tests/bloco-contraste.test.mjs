import assert from 'node:assert/strict';
import test from 'node:test';
import { buildBlockOpening } from '../src/lib/block-opening.js';
import { buildContrastRound, contrastConfusions } from '../src/lib/contrast-round.js';

const today = '2026-12-14';
const due = { tentativas: 1, proxRevisao: '2026-12-13', noCaderno: true, atualizadoEm: '2026-12-12T12:00:00Z' };

test('abertura do bloco: até 3 revisões vencidas da matéria e 2 inéditas do assunto', () => {
  const q = (id, topicId, extra = {}) => ({ id, subjectId: 'dc', topicId, key: 'C', ...extra });
  const questions = [
    q('r1', 'dc-1', { response: due }), q('r2', 'dc-2a', { response: due }), q('r3', 'dc-1', { response: due }), q('r4', 'dc-1', { response: due }),
    q('outra-materia', 'lg-1', { subjectId: 'lg', response: due }),
    q('novo1', 'dc-2b', { raw: { ordem: 1 } }), q('novo2', 'dc-2b', { raw: { ordem: 2 } }), q('novo3', 'dc-2b', { raw: { ordem: 3 } }),
    q('feito', 'dc-2b', { response: { tentativas: 1, hist: [{ ok: true }] } }),
    q('fora', 'dc-2b', { raw: { foraNivel: true, ordem: 0 } }),
  ];
  const opening = buildBlockOpening({ questions, today, subjectId: 'dc', topicId: 'dc-2b' });
  assert.equal(opening.reviewIds.length, 3);
  assert.ok(opening.reviewIds.every(id => id.startsWith('r')));
  assert.deepEqual(opening.pretestIds, ['novo1', 'novo2']);
  assert.deepEqual(opening.ids, [...opening.reviewIds, 'novo1', 'novo2']);
  assert.deepEqual(buildBlockOpening({ questions, today }).ids, []);
});

test('rodada de contraste: exige 2 erros com a mesma pegadinha e mistura Certo e Errado', () => {
  const wrong = { tentativas: 1, hist: [{ m: 'E', ok: false }] };
  const q = (id, topicId, key, code, response) => ({ id, subjectId: 'dc', topicId, key, statement: id, trap: { code }, ...(response ? { response } : {}) });
  const bank = [
    q('hd1', 'hd', 'C', 'V1', wrong), q('mi1', 'mi', 'C', 'V1', wrong),
    q('hd2', 'hd', 'C', 'V1'), q('hd3', 'hd', 'E', 'F3'), q('hd4', 'hd', 'E', 'F1'),
    q('mi2', 'mi', 'C', 'V1'), q('mi3', 'mi', 'E', 'F3'), q('mi4', 'mi', 'E', 'F5'),
    q('lg1', 'lg-x', 'E', 'F3', wrong),
  ];
  bank.at(-1).subjectId = 'lg';
  const round = buildContrastRound(bank, { subjectId: 'dc' });
  assert.equal(round.code, 'V1');
  assert.deepEqual([...round.topicIds].sort(), ['hd', 'mi']);
  assert.equal(round.ids.length, 8);
  assert.ok(!round.ids.includes('lg1'));
  const keys = round.ids.map(id => bank.find(item => item.id === id).key);
  assert.equal(keys.filter(k => k === 'C').length, 4);
  // Um só erro com aquela pegadinha não abre rodada.
  assert.deepEqual(buildContrastRound(bank.filter(item => item.id !== 'mi1'), { subjectId: 'dc' }).ids, []);
});

test('resumo da rodada mostra os assuntos com mais erros', () => {
  const qs = [{ id: 'a', key: 'C', chapter: 'Habeas data' }, { id: 'b', key: 'E', chapter: 'Mandado de injunção' }, { id: 'c', key: 'C', chapter: 'Habeas data' }];
  const answers = { a: { revealed: true, answer: 'E' }, b: { revealed: true, answer: 'E' }, c: { revealed: true, answer: 'E' } };
  assert.deepEqual(contrastConfusions(qs, answers)[0], { label: 'Habeas data', wrong: 2, total: 2 });
});
