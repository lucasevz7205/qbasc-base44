import assert from 'node:assert/strict';
import test from 'node:test';
import { spacedReviewCardInsights } from '../src/lib/spaced-review-card-insights.js';

const today = '2026-11-15';

test('desempenho dos cartões separa a 1ª avaliação do dia da repescagem', () => {
  const reviews = {
    a: { hist: [
      { em: '2026-11-15T10:00:00Z', v: 'errei', revisaoEspacada: true },
      { em: '2026-11-15T10:05:00Z', v: 'errei', revisaoEspacada: true },
      { em: '2026-11-15T10:09:00Z', v: 'bom', revisaoEspacada: true },
    ] },
    b: { hist: [{ em: '2026-11-15T11:00:00Z', v: 'errei', revisaoEspacada: true }] },
    c: { hist: [
      { em: '2026-11-14T11:00:00Z', v: 'facil', revisaoEspacada: true },
      { em: '2026-11-15T11:00:00Z', v: 'dificil' },
    ] },
    velho: { hist: [{ em: '2026-11-01T11:00:00Z', v: 'bom', revisaoEspacada: true }] },
  };
  const cards = [{ id: 'a', subjectId: 'lp' }, { id: 'b', subjectId: 'lp' }, { id: 'c', subjectId: 'dc' }];
  const r = spacedReviewCardInsights({ reviews, cards, today });
  assert.equal(r.distinct, 3);
  assert.equal(r.attempts, 5);
  assert.deepEqual([r.errei, r.dificil, r.bom, r.facil], [3, 0, 1, 1]);
  assert.deepEqual(r.first, { n: 3, lembrou: 1, taxa: 1 / 3 });
  assert.deepEqual(r.repescagem, { entraram: 2, recuperados: 1, pendentes: 1, tentativas: 2 });
  assert.deepEqual(r.hoje, { entraram: 2, recuperados: 1, pendentes: 1 });
  assert.equal(r.daily.length, 7);
  assert.deepEqual(r.daily.at(-1), { date: today, correct: 0, wrong: 2, blank: 0, n: 2 });
  assert.deepEqual(r.daily.at(-2), { date: '2026-11-14', correct: 1, wrong: 0, blank: 0, n: 1 });
  assert.deepEqual(r.bySubject.get('lp'), { n: 2, lembrou: 0, errei: 2, entraram: 2, recuperados: 1, pendentes: 1 });
  assert.deepEqual(r.bySubject.get('dc'), { n: 1, lembrou: 1, errei: 0, entraram: 0, recuperados: 0, pendentes: 0 });
});

test('sem avaliações na fila, o desempenho fica vazio', () => {
  const r = spacedReviewCardInsights({ reviews: { a: { hist: [{ em: today, v: 'bom' }] } }, cards: [], today });
  assert.equal(r.attempts, 0);
  assert.equal(r.first.taxa, null);
});

test('análise de um dia passado conta só aquele dia', () => {
  const reviews = {
    a: { k: 'a', hist: [
      { em: '2026-12-06T12:00:00-03:00', v: 'bom', revisaoEspacada: true },
      { em: '2026-12-07T09:00:00-03:00', v: 'errei', revisaoEspacada: true },
      { em: '2026-12-07T09:10:00-03:00', v: 'facil', revisaoEspacada: true },
      { em: '2026-12-08T09:00:00-03:00', v: 'errei', revisaoEspacada: true },
    ] },
  };
  const r = spacedReviewCardInsights({ reviews, cards: [{ id: 'a', subjectId: 's1' }], today: '2026-12-07', days: 1 });
  assert.equal(r.attempts, 2);
  assert.equal(r.errei, 1);
  assert.equal(r.facil, 1);
  assert.equal(r.first.n, 1);
  assert.equal(r.first.lembrou, 0);
  assert.equal(r.repescagem.recuperados, 1);
  assert.equal(r.bySubject.get('s1').entraram, 1);
});
