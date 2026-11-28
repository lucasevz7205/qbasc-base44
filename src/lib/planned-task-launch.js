import { pickQuestionRound } from './study-session-rules.js';
import { scheduledReviewQueues } from './spaced-review.js';

const comparable = text => String(text ?? '').normalize('NFD').replace(/\p{Diacritic}/gu, '')
  .toLowerCase().trim().replace(/\s+/g, ' ');

const bySubject = (subjects, value) => {
  const key = comparable(value);
  if (!key) return undefined;
  const matches = subjects.filter(s => [s.id, s.name, s.short].some(x => comparable(x) === key));
  return matches.length === 1 ? matches[0] : undefined;
};

export function findPlannedTopic(task, subjects = []) {
  if (!task) return null;
  const raw = task.raw ?? {};
  const selectedSubject = bySubject(subjects, task.subjectId || raw.subjectId || task.subject || raw.materia);
  const ids = new Set([task.topicId, raw.topicId, raw.topico].filter(value => typeof value === 'string' && value.trim()).map(value => value.trim()));
  if (ids.size) {
    if (ids.size !== 1) return null;
    const id = [...ids][0];
    const owner = subjects.find(s => s.topics.some(topic => topic.id === id));
    if (!owner || (selectedSubject && selectedSubject.id !== owner.id)) return null;
    return { subject: owner, topic: owner.topics.find(topic => topic.id === id) };
  }
  if (!selectedSubject) return null;
  // Legacy records have a human title, not always an edital ID. Do not fuzzy-match or choose between duplicates.
  const title = comparable(task.title || raw.titulo).replace(/^revisao *: */, '');
  const code = comparable(task.topicNum || raw.topicNum);
  const matches = selectedSubject.topics.filter(topic => {
    const number = comparable(topic.num);
    const name = comparable(topic.title);
    return (code && code === number && (!title || title === name || title === code)) ||
      (title && (title === name || [number, selectedSubject.short + ' ' + number]
        .some(prefix => comparable(prefix) && [' · ', ' - ', ' – ', ' — ', ' ']
          .some(separator => title === comparable(prefix + separator + name)))));
  });
  return matches.length === 1 ? { subject: selectedSubject, topic: matches[0] } : null;
}

export function plannedTaskLaunch(task, { subjects = [], questions = [], flashcards = [], reviews = {}, rounds = [], today } = {}) {
  if (!task) return { actions: [] };
  const type = comparable(task.type);
  if (['simulado', 'discursiva'].includes(type)) {
    return { actions: [{ view: 'simulado', label: 'Abrir Simulado', icon: 'graduation-cap' }] };
  }
  const match = findPlannedTopic(task, subjects);
  if (!match) return { actions: [], message: 'Vincule um assunto do edital em Editar cronograma para iniciar esta tarefa sem abrir uma fila geral.' };
  const { subject, topic } = match;
  const scope = { topicId: topic.id, subjectId: subject.id };
  const material = { view: 'study', label: 'Abrir materiais do assunto', icon: 'book-open', args: scope };
  if (type === 'estudo') return { match, actions: [material] };
  if (!['revisao', 'questoes', 'flashcards'].includes(type)) return { match, actions: [], message: 'Este tipo de atividade não tem um destino de estudo.' };

  const raw = task.raw ?? {};
  const questionList = raw.questionIds ?? raw.questaoIds;
  const cardList = raw.cardIds ?? raw.cartaoIds;
  const hasSelectedIds = questionList != null || cardList != null;
  const specified = (value) => Array.isArray(value) ? value : [];
  const scheduled = task.auto === true && type === 'revisao';
  const due = scheduled && today ? scheduledReviewQueues({ questions, flashcards, reviews, rounds, today, ...scope }) : null;
  const within = (list, requested, dueIds) => {
    const valid = new Set(list);
    const dueSet = dueIds ? new Set(dueIds) : null;
    return [...new Set(requested ?? list)].filter(id => valid.has(id) && (!dueSet || dueSet.has(id)));
  };
  const requestedQuestions = hasSelectedIds ? specified(questionList) : scheduled ? (due?.questions.ids ?? []) : undefined;
  const order = requestedQuestions ? new Map(requestedQuestions.map((id, index) => [id, index])) : null;
  const dueSet = scheduled ? new Set(due?.questions.ids ?? []) : null;
  const candidates = order
    ? questions.filter(q => order.has(q.id) && (!dueSet || dueSet.has(q.id))).sort((a, b) => order.get(a.id) - order.get(b.id))
    : questions;
  const questionIds = pickQuestionRound(candidates, { ...scope, filter: 'all' }, { unique: true }).map(q => q.id);
  const cardCandidates = flashcards.filter(card => card.topicId === topic.id).map(card => card.id);
  const cardIds = within(cardCandidates, hasSelectedIds ? specified(cardList) : due?.flashcards.ids, scheduled ? (due?.flashcards.ids ?? []) : null);
  const actions = [];
  if (type !== 'flashcards' && questionIds.length) actions.push({
    view: 'questions', icon: 'target',
    label: scheduled ? 'Revisar questões devidas' : 'Fazer questões do assunto',
    args: { ...scope, questionIds, filter: 'all', ...(scheduled ? { scheduledReview: true } : {}) },
  });
  if (type !== 'questoes' && cardIds.length) actions.push({
    view: 'flashcards', icon: 'layers',
    label: scheduled ? 'Revisar flashcards devidos' : 'Revisar flashcards do assunto',
    args: { ...scope, cardIds, lockScope: true, ...(scheduled ? { scheduledReview: true } : {}) },
  });
  if (type === 'revisao' && !scheduled && !hasSelectedIds &&
      (topic.resources?.revision?.length || topic.resources?.materials?.length || topic.resources?.maps?.length))
    actions.push(material);
  if (actions.length) return { match, actions };
  return { match, actions, message: scheduled
    ? 'Não há itens devidos disponíveis para este assunto na fila de hoje.'
    : hasSelectedIds
      ? 'Os itens vinculados a esta tarefa não estão disponíveis neste assunto.'
      : 'Não há material para este tipo de atividade no assunto vinculado.' };
}
