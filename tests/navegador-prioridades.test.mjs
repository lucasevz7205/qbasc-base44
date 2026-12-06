import test from 'node:test';
import assert from 'node:assert/strict';
import {
  calcularPrioridadesNavegador, medirAposRevisaoNavegador, montarPlanoNavegador, registroMetaPrioridade,
} from '../src/lib/navegador-prioridades.js';

const today = '2026-12-01';
const rows = (topico, n, erros, certeza = 0, date = '2026-11-28', tag = '') =>
  Array.from({ length: n }, (_, i) => ({ itemId: topico + tag + i, topico, data: date + 'T12:00:00Z',
    resultado: i < erros ? 'E' : 'C', confianca: i < certeza ? 3 : 2 }));
const subjects = [{ id: 'rf', name: 'RF', topics: [{ id: 'alta', title: 'Alta' }, { id: 'volume', title: 'Volume' }] },
  { id: 'lg', name: 'LG', topics: [{ id: 'nova', title: 'Nova' }] }];
const qs = subjects.flatMap(s => s.topics.flatMap(t => Array.from({ length: 9 }, (_, i) => ({ id: t.id + '-q-' + i,
  subjectId: s.id, topicId: t.id, statement: t.title + ' exemplo ' + i, key: 'C' }))));
const baseRows = [...rows('volume', 200, 40), ...rows('alta', 14, 9, 7), ...rows('nova', 2, 2)];
const input = { today, subjects, questions: qs, mindMaps: [{ topicId: 'alta' }], respostas: baseRows };
const fullHours = [1, 1, 1, 1, 1, 1, 1];
const byTopic = plan => Map.groupBy(plan, p => p.topicId);

test('40/200 volume cannot outrank 9/14 with seven confident errors; 2/2 is diagnostic, not weakness', () => {
  const result = calcularPrioridadesNavegador(input);
  assert.deepEqual(result.map(p => p.topicId), ['alta', 'volume', 'nova']);
  assert.deepEqual(result.map(p => p.tipo), ['recuperacao', 'reforco', 'diagnostico']);
  assert.equal(result[0].acao.tipo, 'mapa');
  assert.equal(result[0].evidencias.certeza, 7);
  assert.equal(result[0].orientacao.prova.acao, 'branco');
  assert.ok(result[0].evidencias.intervaloAcerto.high < 0.7);
  assert.equal(result[1].evidencias.pareto.erros, 40);
  assert.equal(result[2].evidencias.suficiente, false);
  assert.equal(result[2].acao.questionIds.length, 8);
  assert.deepEqual(result[0].evidencias.janela, { de: '2026-11-17', ate: '2026-11-30' });
  assert.deepEqual([result[0].evidencias.pareto.de, result[0].evidencias.pareto.ate], ['2026-11-24', '2026-11-30']);
  const repeats = Array.from({ length: 70 }, () => ({ ...baseRows[0], data: '2026-11-29T12:00:00Z' }));
  const repeated = calcularPrioridadesNavegador({ ...input, respostas: [...baseRows, ...repeats] });
  assert.equal(repeated[0].topicId, 'alta');
  assert.equal(repeated[1].evidencias.n, 200);
  assert.equal(repeated[1].evidencias.erros, 40);
  assert.equal(repeated[1].evidencias.pareto.erros, 110);
});

test('diagnostic excludes seen, simulated, blocklisted and conflicting items; known incidence only if documented', () => {
  const [q0, q1, q2, q3] = qs.filter(q => q.topicId === 'nova');
  const questions = qs.map(q => q === q2 ? { ...q, statusConfronto: 'divergencia_bloqueada' } : q);
  questions.push({ ...q3, id: 'conflict', key: 'E' });
  const records = { respostas: [{ qid: q0.id, tentativas: 1 }], simulados: [{ itens: [{ qid: q1.id, marcada: 'C' }] }] };
  const [p] = calcularPrioridadesNavegador({ ...input, topicId: 'nova', questions, records, incidencias: { nova: { itens: 3, total: 20, fonte: 'https://www.cebraspe.org.br/fixture' } } });
  for (const id of [q0.id, q1.id, q2.id, q3.id, 'conflict']) assert.ok(!p.acao.questionIds.includes(id), id);
  assert.equal(p.evidencias.incidencia.total, 20);
  const [unknown] = calcularPrioridadesNavegador({ ...input, topicId: 'nova', incidencias: { nova: { itens: 3, total: 20 } } });
  assert.equal(unknown.evidencias.incidencia, null);
  assert.equal(calcularPrioridadesNavegador({ ...input, nexoTopics: ['alta'] })[0].acao.tipo, 'nexo');
});

test('plan fills free capacity, interleaves, respects exercise→revision→summary and produces no duplicate proposals on rerun', () => {
  const prioridades = calcularPrioridadesNavegador(input);
  const tasks = [{ id: 'fixed', date: today, minutes: 40, subjectId: 'rf', subject: 'RF', raw: { topicId: 'outra' }, type: 'questoes', status: 'pending' }];
  const { propostas, pendencias } = montarPlanoNavegador({ prioridades, tasks, hours: fullHours, today });
  assert.deepEqual(pendencias, []);
  const group = byTopic(propostas);
  for (const es of group.values()) {
    assert.equal(new Set(es.map(e => e.data)).size, es.length);
    assert.deepEqual(es.slice(0, 3).map(e => e.etapa), ['exercicio', 'revisao', 'resumo']);
  }
  assert.deepEqual(group.get('alta').map(e => e.etapa), ['exercicio', 'revisao', 'resumo', 'afericao']);
  assert.ok(group.get('nova')[0].data < group.get('volume')[0].data || group.get('nova')[0].data < group.get('alta')[0].data);
  for (const [date, es] of Map.groupBy(propostas, p => p.data)) assert.ok(es.reduce((n, p) => n + p.minutos, date === today ? 40 : 0) <= 60);
  assert.equal(tasks.length, 1);
  const saved = propostas.map(p => ({ id: p.id, date: p.data, minutes: p.minutos, type: p.tipo, raw: registroMetaPrioridade(p, today + 'T12:00:00Z') }));
  const rerun = montarPlanoNavegador({ prioridades, tasks: [...tasks, ...saved], hours: fullHours, today });
  assert.deepEqual(rerun.propostas, []);
  assert.equal(rerun.vinculadas.length, propostas.length);
});

test('no hours, no fresh questions, exam cutoff, and impossible fixed order do not silently create later stages', () => {
  const [p] = calcularPrioridadesNavegador(input);
  assert.deepEqual(montarPlanoNavegador({ prioridades: [p], today }).propostas, []);
  assert.equal(montarPlanoNavegador({ prioridades: [p], today, hours: fullHours, provaEm: today }).propostas.length, 0);
  const fixed = { id: 'keep', date: today, minutes: 10, type: 'revisao', raw: { topicId: p.topicId } };
  const clash = montarPlanoNavegador({ prioridades: [p], tasks: [fixed], today, hours: fullHours });
  assert.deepEqual(clash.propostas, []);
  assert.equal(clash.pendencias[0].etapa, 'exercicio');
  const [unavailable] = calcularPrioridadesNavegador({ ...input, questions: [], topicId: 'alta' });
  assert.equal(unavailable.acao.tipo, 'mapa');
  assert.equal(montarPlanoNavegador({ prioridades: [unavailable], today, hours: fullHours }).pendencias[0].motivo, 'Sem questões novas vinculadas.');
});

test('compares only first valid attempts after completed review and correct local dates', () => {
  const tasks = [{ date: '2026-11-26', type: 'revisao', status: 'done', raw: { topicId: 'alta', concluidaEm: '2026-11-27T02:00:00Z' } }];
  const before = rows('alta', 5, 3, 0, '2026-11-25', '-antes-');
  const after = rows('alta', 5, 1, 0, '2026-11-28', '-depois-');
  const gap = rows('alta', 8, 8, 0, '2026-11-27', '-intervalo-');
  const respostas = [...before, ...after, ...gap, ...before.map(r => ({ ...r, data: '2026-11-30T15:00:00Z', resultado: 'C' }))];
  const m = medirAposRevisaoNavegador({ topicId: 'alta', tasks, today, respostas });
  assert.equal(m.realizada, '2026-11-26');
  assert.deepEqual([m.aPartir, m.antes.n, m.depois.n, m.antes.acerto, m.depois.acerto], ['2026-11-28', 5, 5, .4, .8]);
  assert.equal(m.delta, .4);
  assert.equal(medirAposRevisaoNavegador({ topicId: 'alta', tasks, today, respostas: before }).delta, null);
});

test('a new proposal never reuses the id of an archived task', () => {
  const [p] = calcularPrioridadesNavegador(input);
  const initial = montarPlanoNavegador({ prioridades: [p], hours: fullHours, today });
  const old = initial.propostas[0];
  const archivedTasks = [{ id: old.id, date: old.data, type: old.tipo, raw: { topicId: old.topicId, arquivadaEm: today } }];
  const novo = montarPlanoNavegador({ prioridades: [p], archivedTasks, hours: fullHours, today });
  assert.equal(novo.propostas.length, initial.propostas.length);
  assert.notEqual(novo.propostas[0].id, old.id);
  assert.deepEqual([novo.propostas[0].data, novo.propostas[0].etapa], [old.data, old.etapa]);
});
test('reinforcement without untouched questions does not promise non-existent training', () => {
  const result = calcularPrioridadesNavegador({ ...input, questions: [], mindMaps: [{ topicId: 'volume' }], topicId: 'volume' });
  assert.deepEqual(result, []);
});