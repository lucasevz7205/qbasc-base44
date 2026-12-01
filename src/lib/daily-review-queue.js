import { scheduledReviewQueues } from './spaced-review.js';
import { reviewFocusSubjects } from './spaced-review-insights.js';

// The automatic queue uses the active bank and today's study records,
// regardless of which subject or historical period the page is displaying.
export function buildDailyReviewQueue(data, records, today) {
  const questions = data.questionBank;
  return scheduledReviewQueues({
    questions,
    flashcards: data.flashcards,
    reviews: data.reviews,
    rounds: records?.rodadas,
    today,
    focusSubjectIds: reviewFocusSubjects(records, questions, today),
  });
}
