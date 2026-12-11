export const REVIEW_INTERVALS = [1, 3, 7, 15, 30];
export const DAILY_REVIEW_LIMIT = 100;
export const DAILY_SUBJECT_REVIEW_LIMIT = 10;
export const LEGACY_EXAM_DATE = '2027-01-17';

const dateFormatter = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Sao_Paulo' });
const dateKey = value => typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value);
const history = response => Array.isArray(response?.hist) ? response.hist : [];

export function reviewDay(value) {
  if (dateKey(value)) return value;
  if (!value) return null;
  const date = new Date(value);
  return Number.isFinite(date.getTime()) ? dateFormatter.format(date) : null;
}

export function moveReviewDay(day, days) {
  const date = new Date(day + 'T12:00:00Z');
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString().slice(0, 10);
}

export function scheduleReview(day, interval, examDate = LEGACY_EXAM_DATE) {
  if (!dateKey(examDate)) return { days: interval, date: moveReviewDay(day, interval) };
  const lastWeek = moveReviewDay(examDate, -7);
  const daysTo = date => Math.round((Date.parse(date + 'T12:00:00Z') - Date.parse(day + 'T12:00:00Z')) / 86400000);
  const days = day >= lastWeek ? 1 : Math.min(interval, Math.max(1, Math.floor(daysTo(examDate) * 0.2)), daysTo(lastWeek));
  return { days, date: moveReviewDay(day, days) };
}

export function questionReviewDate(response, examDate = LEGACY_EXAM_DATE) {
  if (!response || !(Number(response.tentativas) > 0 || history(response).length || response.ultimaMarcada)) return null;
  const base = reviewDay(response.atualizadoEm) || reviewDay(history(response).at(-1)?.em);
  const saved = reviewDay(response.proxRevisao);
  if (!base) return saved;
  if (response.noCaderno) return saved || scheduleReview(base, response.motivo === 'chute' ? 2 : 1, examDate).date;
  // Legacy records outside the error notebook use at least one 3/7-day step.
  const floor = scheduleReview(base, Number(response.conf) === 3 ? 7 : 3, examDate).date;
  return saved && saved > floor ? saved : floor;
}

export function flashcardLevel(review) {
  if (review?.nivel != null && Number.isFinite(Number(review.nivel))) {
    return Math.max(0, Math.min(REVIEW_INTERVALS.length - 1, Math.trunc(Number(review.nivel))));
  }
  return Math.max(0, REVIEW_INTERVALS.findLastIndex(days => days <= Number(review?.intervalo)));
}

export function flashcardWasRated(review) {
  return Boolean(review?.ult || reviewDay(review?.prox) || history(review).length);
}

const MISSED_CARD = new Set(['errei', 'n', 'novamente']);

// Repescagem do dia: cartões cuja última avaliação, feita hoje na Revisão Espaçada, foi Errei.
// Deriva do histórico salvo em cartoes_aval, então sobrevive a sair da sessão ou recarregar a página.
// Sai da lista quando o cartão recebe outra nota hoje (Difícil, Bom ou Fácil) ou quando o dia vira.
export function pendingFlashcardRepescagem(flashcards, reviews, today) {
  const rows = [];
  for (const card of flashcards || []) {
    const last = history(reviews?.[card.id]).at(-1);
    if (!last?.revisaoEspacada || reviewDay(last.em) !== today) continue;
    if (!MISSED_CARD.has(String(last.v || '').toLowerCase())) continue;
    rows.push({ id: card.id, em: String(last.em || '') });
  }
  return [...new Set(rows.sort((a, b) => a.em.localeCompare(b.em)).map(row => row.id))];
}

export function flashcardIsDue(review, today) {
  if (!flashcardWasRated(review)) return false;
  const next = reviewDay(review.prox);
  return !next || next <= today;
}

function interleaveTopics(rows) {
  const groups = new Map();
  for (const row of rows) {
    const group = groups.get(row.group) || [];
    group.push(row.id);
    groups.set(row.group, group);
  }
  const order = [];
  for (let index = 0; order.length < rows.length; index++) {
    for (const group of groups.values()) if (index < group.length) order.push(group[index]);
  }
  return order;
}

function selectReviewItems(rows, reviewed, items, focusSubjectIds) {
  const reviewedBySubject = new Map();
  const counted = new Set();
  for (const item of items) {
    if (!reviewed.has(item.id) || counted.has(item.id)) continue;
    counted.add(item.id);
    const subject = item.subjectId || '';
    reviewedBySubject.set(subject, (reviewedBySubject.get(subject) || 0) + 1);
  }
  const subjects = new Map();
  rows.sort((a, b) => a.priority - b.priority || a.date.localeCompare(b.date));
  for (const row of rows) {
    if (!subjects.has(row.subject)) subjects.set(row.subject, []);
    subjects.get(row.subject).push(row);
  }
  const groups = [...subjects].map(([subject, bucket]) => ({
    // Erros com certeza (prioridade negativa) entram antes do restante da matéria.
    ids: [...interleaveTopics(bucket.filter(row => row.priority < 0)), ...interleaveTopics(bucket.filter(row => !(row.priority < 0)))].slice(0, Math.max(0, DAILY_SUBJECT_REVIEW_LIMIT - (reviewedBySubject.get(subject) || 0))),
    weight: focusSubjectIds.has(subject) ? 2 : 1,
    alreadySeen: (reviewedBySubject.get(subject) || 0) > 0,
    picked: 0,
    emitted: 0,
  })).filter(group => group.ids.length).sort((a, b) => Number(a.alreadySeen) - Number(b.alreadySeen) || b.weight - a.weight);
  const limit = Math.max(0, DAILY_REVIEW_LIMIT - reviewed.size);
  // Start the queue with one item from each eligible subject before any repeats.
  const firstPass = groups.slice(0, limit);
  const ids = firstPass.map(group => {
    group.picked = group.emitted = 1;
    return group.ids[0];
  });
  let size = ids.length;
  // Allocate the remaining slots by weight, keeping the per-subject cap.
  while (size < limit) {
    const next = groups.reduce((best, group) => (
      group.picked < group.ids.length && (!best || group.picked * best.weight < best.picked * group.weight)
        ? group : best
    ), null);
    if (!next) break;
    next.picked++;
    size++;
  }
  let previous = firstPass.at(-1);
  while (ids.length < size) {
    const remaining = groups.filter(g => g.emitted < g.picked);
    const alternatives = remaining.filter(g => g !== previous);
    const debt = group => group.picked * (ids.length + 1) - group.emitted * size;
    const next = (alternatives.length ? alternatives : remaining).reduce((best, group) => (
      !best || debt(group) > debt(best) ? group : best
    ), null);
    ids.push(next.ids[next.emitted++]);
    previous = next;
  }
  return { ids, due: rows.length, postponed: rows.length - ids.length };
}

export function scheduledReviewQueues({ questions, flashcards, reviews, rounds = [], today, subjectId, topicId, cardTopicIds, examDate, focusSubjectIds = new Set() }) {
  const reviewedQuestions = new Set();
  for (const round of rounds) {
    if (!/^revisao(?:-|$)/i.test(round.modo || '')) continue;
    for (const item of Array.isArray(round.itens) ? round.itens : []) if (item?.qid && reviewDay(item.em ?? round.fim ?? round.inicio) === today) reviewedQuestions.add(item.qid);
  }

  const questionRows = [];
  const listed = new Set();
  for (const question of questions) {
    const response = question.response;
    if (history(response).some(item => item.rev && reviewDay(item.em) === today)) reviewedQuestions.add(question.id);
    if (question.raw?.foraNivel || (topicId && question.topicId !== topicId) || (subjectId && question.subjectId !== subjectId)) continue;
    const date = questionReviewDate(response, examDate);
    if (date && date <= today && !listed.has(question.id)) {
      questionRows.push({ id: question.id, date, group: question.topicId || question.raw?.cap, subject: question.subjectId || '', priority: response.erroCerteza ? -1 : response.noCaderno ? 0 : 1 });
      listed.add(question.id);
    }
  }

  // Hipercorreção: cada erro com certeza que volta à revisão traz um item irmão
  // inédito do mesmo tópico e com o mesmo mecanismo de pegadinha, quando houver.
  const byId = new Map(questions.map(question => [question.id, question]));
  for (const row of questionRows.slice()) {
    if (row.priority >= 0 || reviewedQuestions.has(row.id)) continue;
    const source = byId.get(row.id);
    const code = source?.trap?.code;
    if (!code || !source.topicId) continue;
    const sibling = questions.find(question => question.id !== source.id && !listed.has(question.id) &&
      question.topicId === source.topicId && question.trap?.code === code && !question.raw?.foraNivel &&
      !(question.response?.tentativas > 0) && !reviewedQuestions.has(question.id));
    if (!sibling) continue;
    questionRows.push({ id: sibling.id, date: row.date, group: row.group, subject: row.subject, priority: -1, irmaoDe: source.id });
    listed.add(sibling.id);
  }

  const reviewedCards = new Set(Object.entries(reviews)
    .filter(([, review]) => history(review).some(item => item.rev && reviewDay(item.em) === today))
    .map(([id]) => id));
  const cardRows = [];
  const listedCards = new Set();
  for (const card of flashcards) {
    if (reviewedCards.has(card.id) || listedCards.has(card.id) || (subjectId && card.subjectId !== subjectId) ||
      (topicId && card.topicId !== topicId) || (cardTopicIds && !cardTopicIds.has(card.topicId))) continue;
    const review = reviews[card.id];
    if (flashcardIsDue(review, today)) {
      cardRows.push({ id: card.id, date: reviewDay(review.prox) || '', group: card.topicId, subject: card.subjectId || '', priority: flashcardLevel(review) });
      listedCards.add(card.id);
    }
  }

  return {
    questions: selectReviewItems(questionRows.filter(row => !reviewedQuestions.has(row.id)), reviewedQuestions, questions, focusSubjectIds),
    flashcards: {
      ...selectReviewItems(cardRows, reviewedCards, flashcards, focusSubjectIds),
      repescagem: pendingFlashcardRepescagem(flashcards.filter(card => !(subjectId && card.subjectId !== subjectId) &&
        !(topicId && card.topicId !== topicId) && !(cardTopicIds && !cardTopicIds.has(card.topicId))), reviews, today),
    },
  };
}