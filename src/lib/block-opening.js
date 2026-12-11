import { scheduledReviewQueues } from './spaced-review.js';

export const BLOCK_OPENING_REVIEWS = 3;
export const BLOCK_OPENING_PRETESTS = 2;

const attempted = question => Number(question?.response?.tentativas) > 0 ||
  (Array.isArray(question?.response?.hist) && question.response.hist.length > 0);

/**
 * Abertura do bloco: antes do material, as revisões vencidas da matéria do bloco
 * (as mesmas da fila espaçada, só que chamadas no início do bloco) e um pré-teste
 * com questões inéditas do assunto que vai ser estudado.
 */
export function buildBlockOpening({ questions = [], flashcards = [], reviews = {}, rounds = [], today, subjectId, topicId, examDate, excludedIds = new Set() } = {}) {
  if (!subjectId) return { reviewIds: [], pretestIds: [], ids: [] };
  const queue = scheduledReviewQueues({ questions, flashcards, reviews, rounds, today, subjectId, examDate });
  const reviewIds = queue.questions.ids.filter(id => !excludedIds.has(id)).slice(0, BLOCK_OPENING_REVIEWS);
  const taken = new Set(reviewIds);
  const pretestIds = topicId
    ? questions
      .filter(question => question.topicId === topicId && !taken.has(question.id) && !excludedIds.has(question.id) &&
        !question.raw?.foraNivel && question.statusConfronto !== 'divergencia_bloqueada' && !attempted(question))
      .sort((a, b) => (Number(a.raw?.ordem) || 9999) - (Number(b.raw?.ordem) || 9999) || String(a.id).localeCompare(String(b.id)))
      .slice(0, BLOCK_OPENING_PRETESTS)
      .map(question => question.id)
    : [];
  return { reviewIds, pretestIds, ids: [...reviewIds, ...pretestIds] };
}
