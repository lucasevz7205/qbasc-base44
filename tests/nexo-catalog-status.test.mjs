import assert from 'node:assert/strict';
import test from 'node:test';
import { annotateNexoCatalog, nexoAgenda, nexoTaskStatus, transferItems } from '../src/lib/nexo/catalog-status.js';

const activity = { modelId: 'm', topicId: 'rf-1', items: [{ id: 'a', gabarito: 'E' }, { id: 'b', gabarito: 'C' }] };
const at = '2026-11-28T15:00:00.000Z';

test('estados D0/D+7: não iniciada, aguarda, pronto hoje e concluída', () => {
  assert.equal(nexoTaskStatus(activity, {}, '2026-12-06').code, 'novo');
  const waiting = nexoTaskStatus(activity, { a: { marked: 'E', at } }, '2026-12-01');
  assert.equal(waiting.code, 'aguarda');
  assert.match(waiting.label, /D\+7 em 05\/12/);
  assert.equal(nexoTaskStatus(activity, { a: { marked: 'E', at } }, '2026-12-06').code, 'pronto');
  const done = nexoTaskStatus(activity, { a: { marked: 'E', at }, b: { marked: 'C', at } }, '2026-12-06');
  assert.deepEqual([done.code, done.label], ['feito', 'D0 e D+7 corretos']);
  assert.equal(nexoTaskStatus(activity, null, '2026-12-06'), null);
});

test('revisão rotativa e atividade sem par de itens não ganham estado', () => {
  const rotating = { ...activity, revision: { rotateScenarios: true, lesson: { boards: [{}] } } };
  assert.equal(transferItems(rotating), null);
  assert.equal(nexoTaskStatus({ items: [] }, {}, '2026-12-06'), null);
});

test('catálogo anotado e atalhos priorizam D+7 vencidos e o foco de Pareto', () => {
  const topic = { id: 'rf-1', num: '1', title: 'Sinais', searchTerms: 'x', options: [{ value: 't1', label: 'Amostragem' }, { value: 't2', label: 'Filtro' }] };
  const catalog = { subjects: [{ id: 'rf', topics: [topic] }], topicById: new Map([['rf-1', topic]]), topicByTask: new Map() };
  const status = new Map([['t1', { code: 'feito', label: 'D0 e D+7 julgados' }], ['t2', { code: 'pronto', label: 'D+7 disponível hoje', due: '2026-12-05' }]]);
  const annotated = annotateNexoCatalog(catalog, status, ['rf-1']);
  const picked = annotated.topicById.get('rf-1');
  assert.equal(picked.title, 'Sinais · Foco 80%');
  assert.equal(picked.options[1].label, 'Filtro · D+7 disponível hoje');
  const agenda = nexoAgenda(annotated, status, ['rf-1', 'ausente']);
  assert.deepEqual(agenda.ready.map(r => [r.taskId, r.label]), [['t2', 'Filtro']]);
  assert.deepEqual(agenda.focus, [{ taskId: 't2', topic: '1', label: 'Sinais' }]);
});