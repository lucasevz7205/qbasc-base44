import assert from 'node:assert/strict';
import test from 'node:test';
import { advanceFlashcardSession, enterRepescagem } from '../src/lib/flashcard-review.js';
import { pendingFlashcardRepescagem, scheduledReviewQueues } from '../src/lib/spaced-review.js';

const today = '2026-12-08';
const cards = ['a', 'b', 'c'].map(id => ({ id, topicId: 't1', subjectId: 's1' }));
const due = { ult: 'bom', nivel: 1, prox: today, hist: [{ em: '2026-12-05T12:00:00Z', v: 'bom' }] };

// Simula o salvamento de cartoes_aval feito em FlashcardSessionView.rate na revisão espaçada.
function rate(reviews, id, v, em) {
  const prev = reviews[id] || {};
  return { ...reviews, [id]: { ...prev, ult: v, prox: v === 'errei' ? '2026-12-09' : '2026-12-11', hist: [...(prev.hist || []), { em, v, rev: true, revisaoEspacada: true }] } };
}

// Mesma montagem de QBStudyContext ao abrir a revisão espaçada de flashcards.
function openScheduledSession(reviews) {
  const q = scheduledReviewQueues({ questions: [], flashcards: cards, reviews, today });
  const repescagem = pendingFlashcardRepescagem(cards, reviews, today);
  const main = q.flashcards.ids.filter(id => !repescagem.includes(id));
  const base = { idx: 0, flipped: false, ratings: [], scheduledReview: true, queue: q.flashcards.ids };
  if (!repescagem.length) return { session: base, q };
  return { session: main.length ? { ...base, queue: main, errados: repescagem } : { ...base, queue: repescagem, errados: [], repescagem: true }, q };
}

test('Errei na revisão espaçada volta na repescagem do mesmo dia depois de sair e voltar', () => {
  let reviews = { a: due, b: due, c: due };
  let { session } = openScheduledSession(reviews);
  assert.deepEqual(session.queue.sort(), ['a', 'b', 'c']);

  // Erra o "a" e sai antes de terminar o baralho.
  const first = session.queue[0];
  reviews = rate(reviews, first, 'errei', '2026-12-08T13:00:00Z');
  session = enterRepescagem(advanceFlashcardSession(session, session.queue, 'errei', true), session.queue.length);
  assert.deepEqual(session.errados, [first]);

  // Volta: os outros dois continuam no baralho e o errado espera na repescagem.
  let reopened = openScheduledSession(reviews);
  assert.equal(reopened.q.flashcards.repescagem.length, 1);
  session = reopened.session;
  assert.equal(session.queue.length, 2);
  assert.deepEqual(session.errados, [first]);
  for (const id of [...session.queue]) {
    reviews = rate(reviews, id, 'bom', '2026-12-08T14:00:00Z');
    session = enterRepescagem(advanceFlashcardSession(session, session.queue, 'bom', false), session.queue.length);
  }
  assert.equal(session.repescagem, true);
  assert.deepEqual(session.queue, [first]);

  // Sai de novo sem acertar: só a repescagem abre, direto no modo repescagem.
  reopened = openScheduledSession(reviews);
  assert.deepEqual(reopened.q.flashcards.ids, []);
  assert.deepEqual(reopened.session.queue, [first]);
  assert.equal(reopened.session.repescagem, true);

  // Erra de novo na repescagem: continua pendente. Acerta: sai da repescagem.
  reviews = rate(reviews, first, 'errei', '2026-12-08T15:00:00Z');
  assert.deepEqual(pendingFlashcardRepescagem(cards, reviews, today), [first]);
  reviews = rate(reviews, first, 'bom', '2026-12-08T15:05:00Z');
  assert.deepEqual(pendingFlashcardRepescagem(cards, reviews, today), []);
});

test('repescagem vale só para o dia e só para erros da revisão espaçada', () => {
  const ontem = { a: { ...due, hist: [{ em: '2026-12-07T13:00:00Z', v: 'errei', revisaoEspacada: true }] } };
  assert.deepEqual(pendingFlashcardRepescagem(cards, ontem, today), []);
  const foraDaFila = { a: { ...due, hist: [{ em: '2026-12-08T13:00:00Z', v: 'errei' }] } };
  assert.deepEqual(pendingFlashcardRepescagem(cards, foraDaFila, today), []);
  // 01h de 09/12 em UTC ainda é 08/12 em Brasília.
  const madrugada = { a: { ...due, hist: [{ em: '2026-12-09T01:00:00Z', v: 'errei', revisaoEspacada: true }] } };
  assert.deepEqual(pendingFlashcardRepescagem(cards, madrugada, today), ['a']);
});
