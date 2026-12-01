import { test } from 'node:test';
import assert from 'node:assert/strict';
import { movablePlanTask, planTaskTarget } from '../src/lib/plan-task-target.js';
import { taskRecord } from '../src/lib/plan-settings.js';

const subjects = [
  { id: 'cp', name: 'Ciência Política', topics: [
    { id: 'cp-1', num: '1', title: 'Regimes políticos' },
    { id: 'cp-1-2', num: '1.2', title: 'Sistemas eleitorais' },
    { id: 'cp-3', num: '3', title: 'Representação política' },
  ] },
  { id: 'da', name: 'Direito Administrativo', topics: [
    { id: 'da-1', num: '1', title: 'Regimes políticos' },
    { id: 'da-10-1', num: '10.1', title: 'Licitação pública' },
  ] },
];

test('Iniciar usa tópico persistido e não o primeiro da matéria', () => {
  assert.equal(planTaskTarget({ subjectId: 'cp', title: 'Outra descrição', raw: { topicId: 'cp-3' } }, subjects), 'cp-3');
  assert.equal(planTaskTarget({ raw: { topico: 'da-10-1' } }, subjects), 'da-10-1');
  assert.equal(planTaskTarget({ subjectId: 'cp', raw: { topico: 'da-10-1' }, title: 'Sem correspondência' }, subjects), null);
});

test('metas antigas correspondem por título ou numeração dentro da matéria', () => {
  assert.equal(planTaskTarget({ subject: 'Ciencia Politica', title: 'Revisão: Regimes políticos' }, subjects), 'cp-1');
  assert.equal(planTaskTarget({ subjectId: 'cp', title: 'Revisão: 1.2 · Sistemas eleitorais' }, subjects), 'cp-1-2');
  assert.equal(planTaskTarget({ subjectId: 'da', title: '10.1: Revisar a teoria' }, subjects), 'da-10-1');
  assert.equal(planTaskTarget({ title: 'Regimes políticos' }, subjects), null);
});

test('metas concluídas, arquivadas e revisões automáticas ficam travadas', () => {
  assert.equal(movablePlanTask({ status: 'late', auto: false, raw: {} }), true);
  assert.equal(movablePlanTask({ status: 'done', raw: {} }), false);
  assert.equal(movablePlanTask({ status: 'pending', auto: true }), false);
  assert.equal(movablePlanTask({ status: 'pending', raw: { arquivadaEm: '2026-11-30' } }), false);
});

test('salvar só a nova data conserva identidade, horário e tópico após recarregar o registro', () => {
  const original = { id: 'meta-17', data: '2026-11-30', horario: '19:00', titulo: 'Revisão: Sistemas eleitorais', materia: 'Ciência Política', status: 'planejada', topicId: 'cp-1-2', minutos: 25, origem: 'navegador' };
  const task = { id: original.id, subjectId: 'cp', raw: original };
  const record = JSON.parse(JSON.stringify(taskRecord(task, { data: '2026-12-03' }, '2026-12-01T18:30:00Z')));
  assert.deepEqual(record, { ...original, data: '2026-12-03', atualizadoEm: '2026-12-01T18:30:00Z' });
  assert.equal(planTaskTarget({ ...task, raw: record }, subjects), 'cp-1-2');
});
