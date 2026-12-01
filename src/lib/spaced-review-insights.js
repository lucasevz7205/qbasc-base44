import { dailyQuestionPerformance } from './daily-question-performance.js';
import { analiseErros, navegadorExport } from './navegador.js';
import { moveReviewDay, reviewDay } from './spaced-review.js';

const list = value => Array.isArray(value) ? value : [];
const zero = () => ({ correct: 0, wrong: 0, blank: 0 });

export function reviewFocusSubjects(records, questions, today) {
  const { respostas } = navegadorExport(records, questions, today);
  const { foco } = analiseErros(respostas, today);
  const focusedTopics = new Set(foco);
  return new Set(questions.filter(q => q.subjectId && focusedTopics.has(q.topicId)).map(q => q.subjectId));
}

export function spacedReviewPerformance({ questions, rounds, today, days = 7 }) {
  const answers = Object.create(null);
  const keys = Object.create(null);
  const subjectById = new Map();
  for (const q of questions) {
    keys[q.id] = { gabarito: q.key ?? q.raw?.gabarito };
    subjectById.set(q.id, q.subjectId);
    // Explicitly flagged attempts include sessions that were never closed.
    answers[q.id] = { hist: list(q.response?.hist).filter(item => item?.rev === true) };
  }
  const reviewRounds = list(rounds).filter(round => /^revisao(?:-|$)/i.test(round?.modo || '') && list(round.itens).length)
    .map(round => {
      const counts = zero();
      for (const item of round.itens) {
        const key = item?.gabarito || keys[item?.qid]?.gabarito;
        const marked = item?.marcada;
        if (marked === 'B') counts.blank++;
        else if (['C', 'E'].includes(marked)) {
          if (item.ok === true || (item.ok !== false && key === marked)) counts.correct++;
          else if (item.ok === false || ['C', 'E'].includes(key)) counts.wrong++;
        }
      }
      return { ...round, itens: round.itens.filter(item => item?.qid), certos: counts.correct, errados: counts.wrong, brancos: counts.blank };
    });
  const { attemptTimeline } = dailyQuestionPerformance({ answers, questions: keys, rounds: reviewRounds, day: reviewDay, includeTimeline: true });
  const start = moveReviewDay(today, 1 - days);
  const total = zero();
  const distinct = new Set();
  const bySubject = new Map();
  for (const { qid, date, result } of attemptTimeline) {
    if (date < start || date > today) continue;
    total[result]++;
    distinct.add(qid);
    const id = subjectById.get(qid) || '';
    const stats = bySubject.get(id) || zero();
    stats[result]++;
    bySubject.set(id, stats);
  }
  return { ...total, attempts: total.correct + total.wrong + total.blank, distinct: distinct.size, bySubject };
}
