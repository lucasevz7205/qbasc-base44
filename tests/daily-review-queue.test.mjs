import assert from 'node:assert/strict';
import test from 'node:test';
import { buildDailyReviewQueue } from '../src/lib/daily-review-queue.js';
import { reviewDay } from '../src/lib/spaced-review.js';

const due = (id, subjectId, topicId, extra = {}) => ({
  id, subjectId, topicId, key: 'C', response: { tentativas: 1, proxRevisao: '2026-11-15' }, ...extra,
});

test('fila automática lê só o acervo ativo e reserva vagas de Pareto para questões e cards', () => {
  const subjects = ['da', 'cp', 'ti'];
  const questionBank = subjects.flatMap(subjectId => Array.from({ length: 12 }, (_, i) =>
    due(subjectId + i, subjectId, subjectId + '-' + (i % 3)),
  ));
  const outside = due('not-in-bank', 'lg', 'lg-2');
  const outOfLevel = due('out-of-level', 'ti', 'ti-0', { raw: { foraNivel: true } });
  questionBank.push(outOfLevel);
  const flashcards = questionBank.filter(question => question !== outOfLevel).map(question => ({
    id: 'fc-' + question.id, subjectId: question.subjectId, topicId: question.topicId,
  }));
  const reviews = Object.fromEntries(flashcards.map(card => [card.id, { ult: 'bom', prox: '2026-11-15' }]));
  const records = {
    respostas: [
      { qid: 'ti0', hist: [{ m: 'E', em: '2026-11-14T19:30:00Z', ok: false }] },
      { qid: 'da0', hist: [{ m: 'E', em: '2026-11-15T19:30:00Z', ok: false }] },
    ],
    rodadas: [{
      modo: 'revisao-qbasc', fim: '2026-11-15',
      itens: Array.from({ length: 68 }, (_, i) => ({ qid: 'retired-' + i })),
    }],
  };
  for (let i = 0; i < 68; i++) reviews['fc-retired-' + i] = { hist: [{ rev: true, em: '2026-11-15' }] };
  const queue = buildDailyReviewQueue({ questionBank, questions: [...questionBank, outside], flashcards, reviews }, records, '2026-11-15');
  const counts = ids => Object.fromEntries(subjects.map(subject => [subject, ids.filter(id => id.startsWith(subject)).length]));
  for (const [collection, prefix] of [[queue.questions, ''], [queue.flashcards, 'fc-']]) {
    assert.equal(collection.due, 36);
    assert.equal(collection.postponed, 24);
    const ids = collection.ids.map(id => id.slice(prefix.length));
    assert.deepEqual(counts(ids), { da: 3, cp: 3, ti: 6 });
    assert.equal(ids[0], 'ti0');
    assert.equal(new Set(ids.slice(0, 3).map(id => id.slice(0, 2))).size, subjects.length);
    assert.ok(ids.every((id, i) => !i || id.slice(0, 2) !== ids[i - 1].slice(0, 2)));
    assert.deepEqual(ids.filter(id => id.startsWith('ti')).slice(0, 3), ['ti0', 'ti1', 'ti2']);
  }
});

test('dia de Brasília troca a cota, sem alterar as listas de uma sessão já aberta', () => {
  const question = due('q', 'da', 'da-1');
  const flashcard = { id: 'fc', subjectId: 'da', topicId: 'da-1' };
  const data = { questionBank: [question], flashcards: [flashcard], reviews: { fc: { ult: 'bom', prox: '2026-11-15' } } };
  const nowBefore = '2026-11-16T02:59:59Z';
  const nowAfter = '2026-11-16T03:00:00Z';
  assert.equal(reviewDay(nowBefore), '2026-11-15');
  assert.equal(reviewDay(nowAfter), '2026-11-16');
  const initialQueue = buildDailyReviewQueue(data, {}, reviewDay(nowBefore));
  const records = { rodadas: [{ modo: 'revisao-qbasc', fim: nowBefore, itens: [{ qid: 'q' }] }] };
  const updatedData = { ...data, reviews: { fc: { ...data.reviews.fc, hist: [{ rev: true, em: nowBefore }] } } };
  const inSameDay = buildDailyReviewQueue(updatedData, records, reviewDay(nowBefore));
  const nextDay = buildDailyReviewQueue(updatedData, records, reviewDay(nowAfter));
  assert.deepEqual(inSameDay.questions.ids, []);
  assert.deepEqual(inSameDay.flashcards.ids, []);
  assert.deepEqual(nextDay.questions.ids, ['q']);
  assert.deepEqual(nextDay.flashcards.ids, ['fc']);
  assert.deepEqual(initialQueue.questions.ids, ['q']);
  assert.deepEqual(initialQueue.flashcards.ids, ['fc']);
});
