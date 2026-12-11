import { questionErrorCount } from './error-notebook.js';
import { distinctRoundQuestions } from './study-session-rules.js';

export const CONTRAST_ROUND_LIMIT = 15;
export const CONTRAST_MIN_ERRORS = 2;
const MAX_TOPICS = 3;

const usable = (question, excludedIds) => question?.id && !question.raw?.foraNivel &&
  question.statusConfronto !== 'divergencia_bloqueada' && !excludedIds.has(question.id) &&
  (question.key === 'C' || question.key === 'E');

/**
 * Rodada de contraste de uma matéria: parte do tipo de pegadinha em que o aluno
 * mais erra, junta os assuntos parecidos onde esses erros aconteceram (até 3) e
 * mistura itens Certo e Errado desses assuntos, intercalando os assuntos.
 * Só existe quando há pelo menos 2 erros com o mesmo tipo de pegadinha.
 */
export function buildContrastRound(bank = [], { subjectId, limit = CONTRAST_ROUND_LIMIT, excludedIds = new Set() } = {}) {
  const empty = { code: null, topicIds: [], ids: [], errors: 0 };
  if (!subjectId) return empty;
  const inSubject = (Array.isArray(bank) ? bank : []).filter(q => q.subjectId === subjectId && usable(q, excludedIds));
  const byCode = new Map();
  for (const question of inSubject) {
    const errors = questionErrorCount(question);
    const code = question.trap?.code;
    if (!errors || !code || !question.topicId) continue;
    const entry = byCode.get(code) || { code, errors: 0, topics: new Map() };
    entry.errors += errors;
    entry.topics.set(question.topicId, (entry.topics.get(question.topicId) || 0) + errors);
    byCode.set(code, entry);
  }
  const top = [...byCode.values()].sort((a, b) => b.errors - a.errors || a.code.localeCompare(b.code))[0];
  if (!top || top.errors < CONTRAST_MIN_ERRORS) return empty;
  const topicIds = [...top.topics].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).slice(0, MAX_TOPICS).map(([id]) => id);

  // Mais de um assunto quando houver: completa com os assuntos da matéria em que mais erra.
  if (topicIds.length < 2) {
    const others = new Map();
    for (const question of inSubject) {
      const errors = questionErrorCount(question);
      if (!errors || topicIds.includes(question.topicId)) continue;
      others.set(question.topicId, (others.get(question.topicId) || 0) + errors);
    }
    topicIds.push(...[...others].sort((a, b) => b[1] - a[1]).slice(0, MAX_TOPICS - topicIds.length).map(([id]) => id));
  }

  const rank = question => [
    question.trap?.code === top.code ? 0 : 1,
    questionErrorCount(question) > 0 ? 0 : 1,
  ];
  const ordered = list => list.sort((a, b) => {
    const [a1, a2] = rank(a);
    const [b1, b2] = rank(b);
    return a1 - b1 || a2 - b2 || String(a.id).localeCompare(String(b.id));
  });
  const pool = distinctRoundQuestions(inSubject.filter(q => topicIds.includes(q.topicId)), { omitConflicts: true });
  // Metade Certo, metade Errado (o que faltar de um lado completa com o outro).
  const certos = ordered(pool.filter(q => q.key === 'C'));
  const errados = ordered(pool.filter(q => q.key === 'E'));
  const half = Math.ceil(limit / 2);
  const picked = [...certos.slice(0, half), ...errados.slice(0, limit - Math.min(half, certos.length))];
  if (picked.length < limit) picked.push(...certos.slice(half, half + limit - picked.length));

  // Intercala assuntos e gabaritos para que nenhum bloco do mesmo tipo fique junto.
  const groups = topicIds.map(topicId => ({
    C: picked.filter(q => q.topicId === topicId && q.key === 'C'),
    E: picked.filter(q => q.topicId === topicId && q.key === 'E'),
  }));
  const ids = [];
  for (let round = 0; ids.length < picked.length && round < picked.length; round++) {
    for (const group of groups) {
      const key = (round + ids.length) % 2 ? 'E' : 'C';
      const next = group[key].shift() || group[key === 'C' ? 'E' : 'C'].shift();
      if (next) ids.push(next.id);
    }
  }
  if (ids.length < 4) return empty;
  return { code: top.code, topicIds, ids, errors: top.errors };
}

/** Assuntos da rodada com mais erros, para o resumo ao fim da rodada. */
export function contrastConfusions(questions = [], answers = {}) {
  const byTopic = new Map();
  for (const question of questions) {
    const answer = answers[question.id];
    if (!answer?.revealed) continue;
    const label = question.chapter || question.topicId || '';
    const row = byTopic.get(label) || { label, wrong: 0, total: 0 };
    row.total++;
    if (answer.answer !== (answer.keyAtAnswer || question.key)) row.wrong++;
    byTopic.set(label, row);
  }
  return [...byTopic.values()].sort((a, b) => b.wrong - a.wrong || a.label.localeCompare(b.label));
}
