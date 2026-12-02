import { test } from 'node:test';
import assert from 'node:assert/strict';
import {
  TI14_PRACTICES, TI14_SOURCE_FILE, acessoDoLink, efeitoDaAcao, gradeDecisions, gradeOrder,
  recommendTi14Practice, ti14Activities,
} from '../src/lib/nexo/ti14-practices.js';
import { recommendCuratedRevision } from '../src/lib/nexo/revision-activities.js';
import { nexoShortcutFor } from '../src/lib/nexo/visual-revision-topics.js';

const pessoas = config => Object.fromEntries(acessoDoLink(config).map(p => [p.id, p]));

test('TI 1.4 has one practice per direct Tópico of the canonical map', () => {
  assert.equal(TI14_PRACTICES.length, 5);
  const activities = ti14Activities();
  assert.equal(new Set(activities.map(a => a.nodeId)).size, 5);
  for (const activity of activities) {
    assert.equal(activity.topicId, 'ti-1-4');
    assert.equal(activity.subjectId, 'ti');
    assert.ok(activity.revision.anatomyPractice);
  }
});

test('each practice is recommended only when the canonical kit supports it', () => {
  for (const activity of ti14Activities()) {
    const decision = recommendTi14Practice(activity);
    assert.equal(decision.status, 'recommended', activity.label + ': ' + decision.reason);
    assert.match(decision.reference, new RegExp(TI14_SOURCE_FILE.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')));
    assert.ok(decision.orientation.nucleus);
    assert.equal(decision.orientation.topic, activity.label);
  }
});

test('a tampered citation outside the Tópico is refused', () => {
  const [first] = ti14Activities();
  const tampered = JSON.parse(JSON.stringify(first));
  tampered.revision.anatomyPractice.cartoes = [...tampered.revision.anatomyPractice.cartoes, 'ti-1-4-c35'];
  const decision = recommendTi14Practice(tampered);
  assert.equal(decision.status, 'review');
  assert.match(decision.reason, /ti-1-4-c35/);
});

test('a practice bound to another node or missing card is refused', () => {
  const [first] = ti14Activities();
  const wrongNode = { ...first, nodeId: first.nodeId + '-inexistente' };
  assert.equal(recommendTi14Practice(wrongNode).status, 'review');
  const missingCard = JSON.parse(JSON.stringify(first));
  missingCard.revision.anatomyPractice.cartoes.push('ti-1-4-c99');
  assert.equal(recommendTi14Practice(missingCard).status, 'review');
});

test('the curated gate sends TI 1.4 practices to the canonical validator, not the effective map', () => {
  const [first] = ti14Activities();
  const decision = recommendCuratedRevision(first, [], first.revision.anatomyPractice);
  assert.equal(decision.status, 'recommended');
  assert.equal(decision.sourceOrigin, 'curated-kit');
});

test('TI 1.4 opens as an entry point of the NEXO shortcuts', () => {
  assert.ok(nexoShortcutFor('ti-1-4', false));
  assert.equal(nexoShortcutFor('ti-1-4', false).requiresMap, false);
});

test('the link model: specific people with edit permission (correct case)', () => {
  const r = pessoas({ escopo: 'especificas', permissao: 'editar' });
  assert.equal(r['consultora-1'].abre, true);
  assert.equal(r['consultor-2'].edita, true);
  assert.equal(r['consultor-3'].edita, true);
  assert.equal(r.colega.abre, false);
  assert.equal(r.terceiro.abre, false);
});

test('the link model: organization scope excludes external consultants', () => {
  const r = pessoas({ escopo: 'organizacao', permissao: 'editar' });
  assert.equal(r['consultora-1'].abre, false);
  assert.equal(r.colega.abre, true);
});

test('the link model: anyone-with-link scope opens to everyone, edit only with edit permission', () => {
  const r = pessoas({ escopo: 'qualquer', permissao: 'ver' });
  assert.equal(r.terceiro.abre, true);
  assert.equal(r.terceiro.edita, false);
});

test('the link model: view permission never grants editing', () => {
  for (const p of acessoDoLink({ escopo: 'especificas', permissao: 'ver' })) assert.equal(p.edita, false);
});

test('storage model: an always-on-device file is the only one that opens offline and uses space', () => {
  assert.equal(efeitoDaAcao('liberar').local, false);
  assert.equal(efeitoDaAcao('liberar').nuvem, true);
  assert.equal(efeitoDaAcao('excluir').nuvem, false);
  assert.equal(efeitoDaAcao('nada').local, true);
});

test('grading uses the decision, reports each item and requires every decision', () => {
  const [r1] = TI14_PRACTICES;
  const incompleto = gradeDecisions(r1.treino.decisoes, { escopo: 'especificas' });
  assert.equal(incompleto.complete, false);
  const certo = gradeDecisions(r1.treino.decisoes, { escopo: 'especificas', permissao: 'editar' });
  assert.equal(certo.allCorrect, true);
  assert.equal(certo.correct, 2);
  const errado = gradeDecisions(r1.treino.decisoes, { escopo: 'qualquer', permissao: 'ver' });
  assert.equal(errado.correct, 0);
  assert.equal(errado.items.every(item => item.expectedWhy && item.chosenWhy), true);
});

test('every training decision has an expected option and a reason for every option', () => {
  for (const practice of TI14_PRACTICES) {
    for (const decision of practice.treino.decisoes ?? []) {
      assert.ok(decision.options.some(o => o.value === decision.expected), practice.nodeId + ' ' + decision.id);
      for (const option of decision.options) {
        assert.ok(option.label && option.why, practice.nodeId + ' ' + option.value);
      }
    }
  }
});

test('every practice has a worked example with action, visible effect and reason at each step', () => {
  for (const practice of TI14_PRACTICES) {
    assert.ok(practice.exemplo.passos.length >= 2, practice.title);
    for (const step of practice.exemplo.passos) {
      assert.ok(step.acao && step.efeito && step.porque, practice.title + ' · ' + step.titulo);
    }
    assert.ok(practice.exemplo.resumo, practice.title);
  }
});

test('ordering grades position by position and names the expected step', () => {
  const r5 = TI14_PRACTICES.find(p => p.mecanica === 'ordem');
  const { etapas, ordemCorreta, ordemInicial } = r5.treino;
  const certo = gradeOrder(etapas, ordemCorreta, ordemCorreta);
  assert.equal(certo.allCorrect, true);
  const inicial = gradeOrder(etapas, ordemCorreta, ordemInicial);
  assert.equal(inicial.allCorrect, false);
  assert.ok(inicial.correct < inicial.total);
  const errada = inicial.items.find(item => !item.ok);
  assert.ok(errada.expectedLabel && errada.expectedWhy);
});

test('each practice uses an allowed mechanic and no practice is a bare choice', () => {
  const allowed = new Set(['acesso', 'arquivos', 'sincronizacao', 'associacao', 'ordem']);
  for (const practice of TI14_PRACTICES) {
    assert.ok(allowed.has(practice.mecanica), practice.title);
  }
});
