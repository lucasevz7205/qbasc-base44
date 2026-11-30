import assert from 'node:assert/strict';
import test from 'node:test';
import { findPlannedTopic, plannedTaskLaunch } from '../src/lib/planned-task-launch.js';
import { taskRecord } from '../src/lib/plan-settings.js';
import { pickQuestionRound } from '../src/lib/study-session-rules.js';

const subject = { id: 'pl', name: 'Processo Legislativo', short: 'PL', topics: [
  { id: 'pl-3-1', num: '3.1', title: 'Sessões conjuntas', resources: { revision: ['Fonte de treino'] } },
  { id: 'pl-3-2', num: '3.2', title: 'Ordem dos trabalhos' },
] };
const subjects = [subject, { id: 'da', name: 'Direito Administrativo', short: 'DA', topics: [{ id: 'da-10-1', num: '10.1', title: 'Licitações' }] }];
const question = (id, topicId, statement = id) => ({ id, topicId, subjectId: topicId.split('-')[0], statement, key: 'C' });
const questions = [
  question('a', 'pl-3-1'), question('a2', 'pl-3-1'), question('b', 'pl-3-2'), question('c', 'da-10-1'),
];
const flashcards = [{ id: 'fc-a', topicId: 'pl-3-1' }, { id: 'fc-b', topicId: 'pl-3-2' }];
const task = { type: 'revisao', title: 'Revisão programada', subjectId: 'pl', raw: { topicId: 'pl-3-1', topico: 'pl-3-1' } };
const input = { subjects, questions, flashcards, today: '2026-11-28' };

test('revisão planejada nunca abre questões, materiais ou cartões de outro assunto', () => {
  const result = plannedTaskLaunch(task, input);
  assert.deepEqual(result.actions.map(action => [action.view, action.args.topicId, action.args.questionIds ?? action.args.cardIds]), [
    ['questions', 'pl-3-1', ['a','a2']],
    ['flashcards', 'pl-3-1', ['fc-a']],
    ['study', 'pl-3-1', undefined],
  ]);
  assert.equal(result.actions[1].args.lockScope, true);
  assert.equal(result.actions[0].args.scheduledReview, undefined);
  assert.deepEqual(pickQuestionRound(questions, result.actions[0].args).map(q => q.id), ['a','a2']);
});

test('IDs explícitos não expandem a rodada e têm precedência antes da deduplicação', () => {
  const duplicateQuestions = [question('same-else', 'pl-3-1', 'Mesmo enunciado'), question('selected', 'pl-3-1', 'Mesmo enunciado'), ...questions];
  const selected = { ...task, raw: { ...task.raw, questionIds: ['selected','b'] } };
  assert.deepEqual(plannedTaskLaunch(selected, { ...input, questions: duplicateQuestions }).actions
    .map(action => [action.view, action.args.questionIds]), [['questions', ['selected']]]);
  const unavailable = { ...task, raw: { ...task.raw, questionIds: ['b'], cardIds: ['fc-b'] } };
  assert.deepEqual(plannedTaskLaunch(unavailable, input).actions, []);
});

test('tarefa sem vínculo seguro não abre destino geral; legado só entra por correspondência exata e única', () => {
  assert.equal(plannedTaskLaunch({ ...task, raw: {} }, input).actions.length, 0);
  assert.equal(findPlannedTopic({ ...task, raw: {}, title: 'Revisão: PL 3.1 · Sessões conjuntas' }, subjects)?.topic.id, 'pl-3-1');
  assert.equal(findPlannedTopic({ ...task, raw: { topico: 'pl-3-1', topicId: 'pl-3-2' } }, subjects), null);
  assert.equal(findPlannedTopic({ ...task, raw: { topicId: 'da-10-1' } }, subjects), null);
  const ambiguous = [{ ...subject, topics: [...subject.topics, { ...subject.topics[0], id: 'pl-outro' }] } ];
  assert.equal(findPlannedTopic({ ...task, raw: {}, title: 'Sessões conjuntas' }, ambiguous), null);
});

test('revisão automática só oferece itens devidos do assunto e não cai no banco geral quando vazia', () => {
  const due = { ultimaMarcada: 'E', proxRevisao: '2026-11-27' };
  const todayQuestions = questions.map(q => q.id === 'a' || q.id === 'b' ? { ...q, response: due } : q);
  const result = plannedTaskLaunch({ ...task, auto: true }, {
    ...input, questions: todayQuestions, reviews: { 'fc-a': { ult: 'bom', prox: '2026-11-27' }, 'fc-b': { ult: 'bom', prox: '2026-11-27' } },
  });
  assert.deepEqual(result.actions.map(action => [action.view, action.args.questionIds ?? action.args.cardIds, action.args.scheduledReview]), [
    ['questions', ['a'], true], ['flashcards', ['fc-a'], true],
  ]);
  assert.deepEqual(plannedTaskLaunch({ ...task, auto: true }, input).actions, []);
});

test('salvar vínculo escolhido no editor mantém ambos os IDs e troca de matéria sem vínculo limpa valores antigos', () => {
  const old = { raw: { materia: subject.name, topico: 'pl-3-1', topicId: 'pl-3-1' } };
  const field = { materia: 'Direito Administrativo', topico: 'da-10-1', topicId: 'da-10-1' };
  assert.deepEqual(taskRecord(old, field, '2026-11-28'), { ...field, atualizadoEm: '2026-11-28' });
  assert.equal(taskRecord(old, { materia: 'Direito Administrativo' }, '2026-11-28').topico, undefined);
});
