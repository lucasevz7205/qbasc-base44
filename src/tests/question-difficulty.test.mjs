import assert from 'node:assert/strict';
import test from 'node:test';
import { difficultyDetail, normalizeDifficultyLevel } from '../lib/question-difficulty.js';
import { normalizeGanConfrontation } from '../lib/mindmap-gan.js';
import { buildGanQuestionRecord } from '../lib/gan-queue.js';
import { approveGanReview, ganReviewDraft } from '../lib/gan-review.js';

test('normaliza níveis de dificuldade numéricos e textuais para os selos do DS', () => {
  assert.equal(normalizeDifficultyLevel(1), 1);
  assert.equal(normalizeDifficultyLevel('2'), 2);
  assert.equal(normalizeDifficultyLevel('Difícil'), 3);
  assert.equal(normalizeDifficultyLevel('facil'), 1);
  assert.equal(normalizeDifficultyLevel('média'), 2);
  assert.equal(normalizeDifficultyLevel(null), null);
  assert.equal(normalizeDifficultyLevel('invalido'), null);

  assert.deepEqual(difficultyDetail(1), { level: 1, label: 'Fácil', tone: 'correct' });
  assert.deepEqual(difficultyDetail(2), { level: 2, label: 'Médio', tone: 'attention' });
  assert.deepEqual(difficultyDetail(3), { level: 3, label: 'Difícil', tone: 'incorrect' });
  assert.equal(difficultyDetail(undefined), null);
});

test('confronto GAN preserva dificuldade (priorizando auditoria cega) e grava no registro', () => {
  const map = { nodes: [{ id: 'n1', label: 'Regra de competência' }] };
  const gen = [{
    mapaNoId: 'n1',
    tema: 'Competência',
    enunciado: 'A competência privativa da Câmara dos Deputados dispensa sanção presidencial.',
    gabarito: 'C',
    dificuldade: 1,
    mecanismo: 'V1',
    trechoDecisivo: 'Competência privativa dispensa sanção.',
    comentario: 'Regra constitucional direta.',
    correcaoMinima: '',
    teseGerador: 'Dispensa de sanção.',
  }];
  const disc = [{
    index: 0,
    gabaritoDiscriminador: 'C',
    veredicto: 'APROVADA',
    dificuldade: 2,
    scoreRealismo: 92,
    falhasDetectadas: [],
    criticaAdversaria: 'Item unívoco.',
  }];
  const { questoes } = normalizeGanConfrontation(gen, disc, map, { targetNodeId: 'n1' });
  assert.equal(questoes[0].dificuldade, 2);

  const record = buildGanQuestionRecord(questoes[0], {
    chosen: { topicId: 'pl-1', title: 'Processo Legislativo' },
    node: { id: 'n1', label: 'Regra de competência' },
  });
  assert.equal(record.dificuldade, 2);

  const draft = ganReviewDraft(questoes[0]);
  assert.equal(draft.dificuldade, '2');
  const approved = approveGanReview(questoes[0], { ...draft, dificuldade: '3' });
  assert.equal(approved.dificuldade, 3);
});
test('regra 3-2-1: metas, sequência intercalada e divisão em lotes de até 4', async () => {
  const { difficultyTargets, difficultySequence, splitDifficultyMix, resolveDifficultyMix, remainingDifficultyMix } = await import('../lib/question-difficulty.js');
  assert.deepEqual(difficultyTargets(20), { 1: 10, 2: 7, 3: 3 });
  assert.deepEqual(difficultyTargets(24), { 1: 12, 2: 8, 3: 4 });
  assert.deepEqual(difficultyTargets(6), { 1: 3, 2: 2, 3: 1 });
  assert.deepEqual(difficultyTargets(4), { 1: 2, 2: 1, 3: 1 });
  const seq = difficultySequence(20);
  assert.equal(seq.filter(level => level === 1).length, 10);
  assert.equal(seq.filter(level => level === 3).length, 3);
  assert.deepEqual(difficultySequence(3, '3'), [3, 3, 3]);
  const mixes = splitDifficultyMix('321', [4, 4, 4, 4, 4]);
  assert.equal(mixes.reduce((sum, mix) => sum + mix.facil, 0), 10);
  assert.equal(mixes.reduce((sum, mix) => sum + mix.medio, 0), 7);
  assert.equal(mixes.reduce((sum, mix) => sum + mix.dificil, 0), 3);
  assert.ok(mixes.every(mix => mix.facil + mix.medio + mix.dificil === 4));
  assert.deepEqual(splitDifficultyMix('2', [2, 1]), [{ facil: 0, medio: 2, dificil: 0 }, { facil: 0, medio: 1, dificil: 0 }]);
  assert.deepEqual(resolveDifficultyMix(undefined, 4), { facil: 2, medio: 1, dificil: 1 });
  assert.deepEqual(resolveDifficultyMix({ facil: 0, medio: 0, dificil: 4 }, 4), { facil: 0, medio: 0, dificil: 4 });
  assert.deepEqual(resolveDifficultyMix({ facil: 1, medio: 0, dificil: 0 }, 4), { facil: 2, medio: 1, dificil: 1 });
  assert.deepEqual(remainingDifficultyMix({ facil: 2, medio: 1, dificil: 1 }, [1, 3], 2), { facil: 1, medio: 1, dificil: 0 });
});

test('rodada GAN repassa a mistura de dificuldade e repõe só os níveis que faltaram', async () => {
  const { runGanRound } = await import('../lib/gan-review.js');
  const calls = [];
  await runGanRound([{ target: { id: 'n1' }, count: 4, mix: { facil: 2, medio: 1, dificil: 1 } }], async (target, count, mix) => {
    calls.push({ count, mix });
    return calls.length === 1
      ? { questoes: [{ id: 'a', enunciado: 'A', dificuldade: 1 }, { id: 'b', enunciado: 'B', dificuldade: 3 }] }
      : { questoes: [] };
  }, () => false);
  assert.deepEqual(calls[0], { count: 4, mix: { facil: 2, medio: 1, dificil: 1 } });
  assert.deepEqual(calls[1], { count: 2, mix: { facil: 1, medio: 1, dificil: 0 } });
});
