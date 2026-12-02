import { test } from 'node:test';
import assert from 'node:assert/strict';
import { RF15_PRACTICES, RF15_TOPIC_ID, gradeDecisions, gradeOrder, recommendRf15Practice } from '../src/lib/nexo/rf15-practices.js';

const activityFor = practice => ({
  subjectId: 'rf',
  topicId: RF15_TOPIC_ID,
  nodeId: practice.nodeId,
  revision: { anatomyPractice: practice },
});

test('RF 1.5 has one practice per direct Tópico (r1 a r6)', () => {
  assert.equal(RF15_PRACTICES.length, 6);
  assert.deepEqual(RF15_PRACTICES.map(p => p.nodeId), ['rf-1-5-r1', 'rf-1-5-r2', 'rf-1-5-r3', 'rf-1-5-r4', 'rf-1-5-r5', 'rf-1-5-r6']);
});

test('each practice is recommended only when its citations belong to the Tópico', () => {
  for (const practice of RF15_PRACTICES) {
    const decision = recommendRf15Practice(activityFor(practice));
    assert.equal(decision.status, 'recommended', practice.title + ': ' + decision.reason);
  }
});

test('a citation from another Tópico is refused', () => {
  const practice = JSON.parse(JSON.stringify(RF15_PRACTICES[0]));
  practice.cartoes = [...practice.cartoes, 'rf-1-5-c25']; // c25 é do r5
  const decision = recommendRf15Practice(activityFor(practice));
  assert.equal(decision.status, 'review');
  assert.match(decision.reason, /rf-1-5-c25/);
});

test('a missing card or a practice bound to another node is refused', () => {
  const practice = JSON.parse(JSON.stringify(RF15_PRACTICES[1]));
  practice.cartoes.push('rf-1-5-c99');
  assert.equal(recommendRf15Practice(activityFor(practice)).status, 'review');
  const other = { ...activityFor(RF15_PRACTICES[1]), topicId: 'ti-1-4' };
  assert.equal(recommendRf15Practice(other).status, 'review');
});

test('every decision has an expected option and a reason for every option', () => {
  for (const practice of RF15_PRACTICES) {
    for (const decision of practice.treino.decisoes ?? []) {
      assert.ok(decision.options.some(o => o.value === decision.expected), practice.nodeId + ' ' + decision.id);
      for (const option of decision.options) assert.ok(option.label && option.why, practice.nodeId + ' ' + option.value);
    }
  }
});

test('correct and wrong answers are graded per decision', () => {
  const r1 = RF15_PRACTICES[0];
  const certo = Object.fromEntries(r1.treino.decisoes.map(d => [d.id, d.expected]));
  const acerto = gradeDecisions(r1.treino.decisoes, certo);
  assert.equal(acerto.allCorrect, true);
  const errado = Object.fromEntries(r1.treino.decisoes.map(d => [d.id, d.options.find(o => o.value !== d.expected).value]));
  const erro = gradeDecisions(r1.treino.decisoes, errado);
  assert.equal(erro.correct, 0);
  assert.ok(erro.items.every(item => item.expectedWhy && item.chosenWhy));
  assert.equal(gradeDecisions(r1.treino.decisoes, {}).complete, false);
});

test('every practice has a worked example with action, visible effect and reason at each step', () => {
  for (const practice of RF15_PRACTICES) {
    assert.ok(practice.exemplo.passos.length >= 2, practice.title);
    for (const step of practice.exemplo.passos) assert.ok(step.acao && step.efeito && step.porque, practice.title);
    assert.ok(practice.exemplo.resumo, practice.title);
  }
});

test('the example and the training case are different situations', () => {
  for (const practice of RF15_PRACTICES) {
    for (const decision of practice.treino.decisoes ?? []) {
      assert.notEqual(decision.situacao, practice.exemplo.situacao, practice.title + ' ' + decision.id);
    }
  }
});

test('ordering grades position by position and names the expected step', () => {
  const r6 = RF15_PRACTICES[5];
  const { etapas, ordemCorreta, ordemInicial } = r6.treino;
  assert.equal(gradeOrder(etapas, ordemCorreta, ordemCorreta).allCorrect, true);
  const inicial = gradeOrder(etapas, ordemCorreta, ordemInicial);
  assert.equal(inicial.allCorrect, false);
  const errada = inicial.items.find(item => !item.ok);
  assert.ok(errada.expectedLabel && errada.expectedWhy);
});

test('mechanics are only the allowed ones', () => {
  const allowed = new Set(['classificar', 'ordenar', 'comparar', 'associar', 'simular']);
  for (const practice of RF15_PRACTICES) assert.ok(allowed.has(practice.mecanica), practice.title);
});
