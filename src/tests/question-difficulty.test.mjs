import assert from 'node:assert/strict';
import test from 'node:test';
import { difficultyDetail, normalizeDifficultyLevel } from '../src/lib/question-difficulty.js';
import { normalizeGanConfrontation } from '../src/lib/mindmap-gan.js';
import { buildGanQuestionRecord } from '../src/lib/gan-queue.js';
import { approveGanReview, ganReviewDraft } from '../src/lib/gan-review.js';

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