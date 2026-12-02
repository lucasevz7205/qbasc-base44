import test from 'node:test';
import assert from 'node:assert/strict';
import { REVISION_ACTIVITIES } from '../src/lib/nexo/revision-activities.js';
import {
  FIDELITY, VISUAL_FIDELITY, fidelityOf, kitProntoParaAluno, validateFidelity,
} from '../src/lib/nexo/visual-fidelity.js';

const PRATICAS = ['anatomyPractice', 'kitPractice'];

test('o registro de verossimilhança é bem formado', () => {
  assert.deepEqual(validateFidelity(), []);
});

test('todo Tópico com prática visual registrada declara se a figura é verossímil', () => {
  const topicos = new Set(REVISION_ACTIVITIES
    .filter(atividade => PRATICAS.some(chave => atividade.revision?.[chave]))
    .map(atividade => atividade.topicId));
  assert.ok(topicos.size >= 7, 'os sete Tópicos do Laboratório Visual estão registrados');
  for (const topicId of topicos) {
    assert.ok(fidelityOf(topicId), `${topicId} sem declaração de verossimilhança`);
  }
  for (const topicId of Object.keys(VISUAL_FIDELITY)) {
    assert.ok(topicos.has(topicId), `${topicId} declarado, mas sem prática registrada`);
  }
});

test('a regra recusa tema sem objetos reais e genérico sem pendência', () => {
  const ruim = { a: { status: FIDELITY.TEMATICA, objetosReais: ['um'] }, b: { status: FIDELITY.GENERICA }, c: { status: 'x' } };
  assert.equal(validateFidelity(ruim).length, 3);
});

test('só o TI 1.4 está pronto para o aluno, até as demais figuras serem refeitas', () => {
  assert.equal(kitProntoParaAluno('ti-1-4'), true);
  for (const topicId of ['rf-1-5', 'rf-1-6', 'rf-1-7', 'cp-9', 'cp-10', 'ti-1-1']) {
    assert.equal(kitProntoParaAluno(topicId), false, topicId);
  }
});
