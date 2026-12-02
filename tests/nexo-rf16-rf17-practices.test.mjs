import { test } from 'node:test';
import assert from 'node:assert/strict';
import { RF16_PRACTICES, RF16_TOPIC_ID, recommendRf16Practice } from '../src/lib/nexo/rf16-practices.js';
import { RF17_PRACTICES, RF17_TOPIC_ID, recommendRf17Practice } from '../src/lib/nexo/rf17-practices.js';
import { gradeDecisions, gradeOrder } from '../src/lib/nexo/rf-practices-core.js';

const SETS = [
  { name: 'RF 1.6', practices: RF16_PRACTICES, topicId: RF16_TOPIC_ID, recommend: recommendRf16Practice },
  { name: 'RF 1.7', practices: RF17_PRACTICES, topicId: RF17_TOPIC_ID, recommend: recommendRf17Practice },
];

const activityFor = (topicId, practice) => ({
  subjectId: 'rf',
  topicId,
  nodeId: practice.nodeId,
  revision: { anatomyPractice: practice },
});

for (const set of SETS) {
  test(`${set.name} tem uma prática por Tópico direto (r1 a r6)`, () => {
    assert.equal(set.practices.length, 6);
    assert.equal(new Set(set.practices.map(p => p.nodeId)).size, 6);
  });

  test(`${set.name}: cada prática é recomendada quando as citações pertencem ao Tópico`, () => {
    for (const practice of set.practices) {
      const decision = set.recommend(activityFor(set.topicId, practice));
      assert.equal(decision.status, 'recommended', practice.title + ': ' + decision.reason);
    }
  });

  test(`${set.name}: citação inexistente ou de outro Tópico é recusada`, () => {
    const practice = JSON.parse(JSON.stringify(set.practices[0]));
    practice.cartoes = [...practice.cartoes, 'rf-9-99'];
    assert.equal(set.recommend(activityFor(set.topicId, practice)).status, 'review');
    const outro = JSON.parse(JSON.stringify(set.practices[0]));
    outro.cartoes = [...outro.cartoes, set.name === 'RF 1.6' ? 'rf-1-7-c01' : 'rf-1-6-c01'];
    assert.equal(set.recommend(activityFor(set.topicId, outro)).status, 'review');
  });

  test(`${set.name}: prática ligada a outro Tópico ou sem vínculo é recusada`, () => {
    const practice = set.practices[1];
    assert.equal(set.recommend({ ...activityFor(set.topicId, practice), topicId: 'rf-1-5' }).status, 'review');
    assert.equal(set.recommend({ subjectId: 'rf', topicId: set.topicId }).status, 'review');
  });

  test(`${set.name}: cada decisão tem gabarito e um motivo por opção`, () => {
    for (const practice of set.practices) {
      for (const decision of practice.treino.decisoes ?? []) {
        assert.ok(decision.options.some(o => o.value === decision.expected), practice.nodeId + ' ' + decision.id);
        for (const option of decision.options) assert.ok(option.label && option.why, practice.nodeId + ' ' + option.value);
      }
    }
  });

  test(`${set.name}: acerto e erro são corrigidos por decisão`, () => {
    const r1 = set.practices[0];
    const certo = Object.fromEntries(r1.treino.decisoes.map(d => [d.id, d.expected]));
    assert.equal(gradeDecisions(r1.treino.decisoes, certo).allCorrect, true);
    const errado = Object.fromEntries(r1.treino.decisoes.map(d => [d.id, d.options.find(o => o.value !== d.expected).value]));
    const erro = gradeDecisions(r1.treino.decisoes, errado);
    assert.equal(erro.correct, 0);
    assert.ok(erro.items.every(item => item.expectedWhy && item.chosenWhy));
    assert.equal(gradeDecisions(r1.treino.decisoes, {}).complete, false);
  });

  test(`${set.name}: cada exemplo tem ação, efeito e motivo em cada passo`, () => {
    for (const practice of set.practices) {
      assert.ok(practice.exemplo.passos.length >= 2, practice.title);
      for (const step of practice.exemplo.passos) assert.ok(step.acao && step.efeito && step.porque, practice.title);
      assert.ok(practice.exemplo.resumo, practice.title);
    }
  });

  test(`${set.name}: exemplo e treino são situações diferentes`, () => {
    for (const practice of set.practices) {
      for (const decision of practice.treino.decisoes ?? []) {
        assert.notEqual(decision.situacao, practice.exemplo.situacao, practice.title + ' ' + decision.id);
      }
    }
  });

  test(`${set.name}: ordenação corrige posição por posição e indica a etapa esperada`, () => {
    const ordenar = set.practices.find(p => p.mecanica === 'ordenar');
    assert.ok(ordenar, 'há uma prática de ordenação');
    const { etapas, ordemCorreta, ordemInicial } = ordenar.treino;
    assert.equal(gradeOrder(etapas, ordemCorreta, ordemCorreta).allCorrect, true);
    const inicial = gradeOrder(etapas, ordemCorreta, ordemInicial);
    assert.equal(inicial.allCorrect, false);
    const errada = inicial.items.find(item => !item.ok);
    assert.ok(errada.expectedLabel && errada.expectedWhy);
  });

  test(`${set.name}: mecânicas permitidas`, () => {
    const allowed = new Set(['classificar', 'ordenar', 'comparar', 'associar', 'simular']);
    for (const practice of set.practices) assert.ok(allowed.has(practice.mecanica), practice.title);
  });
}
