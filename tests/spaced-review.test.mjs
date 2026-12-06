import assert from 'node:assert/strict';
import test from 'node:test';
import { registerHooks } from 'node:module';
import { reviewFocusSubjects, spacedReviewPerformance, spacedReviewCardPerformance } from '../src/lib/spaced-review-insights.js';
import { flashcardOptions } from '../src/lib/study-session-rules.js';
import { advanceFlashcardSession, enterRepescagem } from '../src/lib/flashcard-review.js';
import { flashcardIsDue, questionReviewDate, reviewDay, scheduleReview, scheduledReviewQueues } from '../src/lib/spaced-review.js';

const today = '2026-11-15';
const previousDay = '2026-11-14';

test('calendário da V1 limita o intervalo pela prova e retoma diariamente na última semana', () => {
  assert.deepEqual(scheduleReview(today, 30), { days: 12, date: '2026-11-27' });
  assert.deepEqual(scheduleReview('2027-01-09', 30), { days: 1, date: '2027-01-10' });
  assert.deepEqual(scheduleReview('2027-01-12', 30), { days: 1, date: '2027-01-13' });
  assert.equal(reviewDay('2026-11-16T02:05:00Z'), today);
});

test('questões antigas recuperam a agenda e respeitam o mínimo de confiança da V1', () => {
  const old = { tentativas: 2, atualizadoEm: '2026-11-14T20:00:00Z' };
  assert.equal(questionReviewDate({ ...old, noCaderno: true }), today);
  assert.equal(questionReviewDate({ ...old, conf: 3, proxRevisao: today }), '2026-11-21');
  assert.equal(questionReviewDate({ ...old, conf: 2, proxRevisao: today }), '2026-11-17');
  assert.equal(questionReviewDate({ ...old, proxRevisao: '2026-11-30' }), '2026-11-30');
  assert.equal(questionReviewDate({}), null);
});

test('registro de questões reage a erro, chute, dúvida e acerto com certeza', async () => {
  const hooks = registerHooks({
    resolve(specifier, context, next) {
      if (specifier === '../api/base44Client.js' && context.parentURL?.endsWith('/study-store.js')) {
        return { url: 'data:text/javascript,export const base44 = {}', shortCircuit: true };
      }
      return next(specifier, context);
    },
  });
  const { buildAnswerRecord } = await import('../src/lib/study-store.js');
  hooks.deregister();
  const question = { id: 'q', gabarito: 'C' };
  const date = new Date('2026-11-16T02:50:00Z');
  const record = (marked, confidence, prev) => buildAnswerRecord({ question, marked, confidence, prev, now: date }).record;
  assert.equal(record('E', 3).proxRevisao, '2026-11-16');
  assert.equal(record('C', 1).proxRevisao, '2026-11-16');
  assert.equal(record('C', 2).proxRevisao, '2026-11-18');
  assert.equal(record('C', 3).proxRevisao, '2026-11-22');
  const first = record('C', 3, record('E', 3));
  assert.equal(first.noCaderno, true);
  assert.equal(first.proxRevisao, '2026-11-18');
  const second = record('C', 3, first);
  assert.equal(second.noCaderno, false);
  assert.equal(second.proxRevisao, '2026-11-22');
});

test('cartões multiplicam o intervalo (Difícil 1,25×, Bom 1,5×, Fácil 2×) e Errei vai para repescagem após o baralho', () => {
  const days = options => [options.errei.days, options.dificil.days, options.bom.days, options.facil.days];
  const early = '2026-01-01'; // longe da prova: o teto do calendário não interfere

  // Cartão novo parte de 1 dia; arredondar nunca junta duas avaliações na mesma data.
  const novo = flashcardOptions({}, early);
  assert.deepEqual(days(novo), [1, 2, 3, 4]);
  assert.equal(novo.errei.label, 'Repescagem e amanhã');
  assert.equal(novo.errei.repeat, true);
  assert.equal(novo.dificil.repeat, false);

  // Proporções exatas quando o arredondamento permite.
  assert.deepEqual(days(flashcardOptions({ intervalo: 8 }, early)), [1, 10, 12, 16]);
  assert.deepEqual(days(flashcardOptions({ intervalo: 20 }, early)), [1, 25, 30, 40]);
  // Sem teto fixo de 30 dias: só o teto da prova (76 dias nesta data) limita, e Bom e Fácil seguem separados.
  assert.deepEqual(days(flashcardOptions({ intervalo: 40 }, early)), [1, 50, 60, 76]);
  // Cartão antigo só com nível usa o degrau antigo como intervalo anterior.
  assert.deepEqual(days(flashcardOptions({ nivel: 3 }, early)), [1, 19, 23, 30]);

  // Em qualquer intervalo anterior, Errei < Difícil < Bom < Fácil.
  for (let interval = 1; interval <= 60; interval++) {
    const [errei, dificil, bom, facil] = days(flashcardOptions({ intervalo: interval }, early));
    assert.ok(errei < dificil && dificil < bom && bom < facil && dificil > interval, 'intervalo ' + interval);
  }

  // Teto do calendário da prova: achata o Fácil primeiro e preserva datas distintas.
  const rating = flashcardOptions({ intervalo: 7 }, today);
  assert.deepEqual(days(rating), [1, 9, 11, 12]);
  assert.equal(rating.errei.date, '2026-11-16');
  const level3 = flashcardOptions({ nivel: 3 }, '2026-11-22');
  assert.deepEqual([level3.dificil.label, level3.bom.label, level3.facil.label], ['9 dias', '10 dias', '11 dias']);
  // Na última semana todos voltam em 1 dia (regra da prova).
  assert.deepEqual(days(flashcardOptions({ intervalo: 7 }, '2027-01-12')), [1, 1, 1, 1]);

  let session = { idx: 0, ratings: [], queue: ['a', 'b', 'c'] };
  session = advanceFlashcardSession(session, session.queue, 'errei', rating.errei.repeat);
  assert.deepEqual(session.queue, ['a', 'b', 'c']);
  assert.equal(session.idx, 1);
  assert.deepEqual(session.errados, ['a']);
  session = enterRepescagem(session, 3);
  assert.equal(session.repescagem, undefined);

  session = advanceFlashcardSession(session, session.queue, 'bom', false);
  session = enterRepescagem(advanceFlashcardSession(session, session.queue, 'bom', false), 3);
  assert.equal(session.repescagem, true);
  assert.deepEqual(session.queue, ['a']);
  assert.equal(session.idx, 0);
  assert.deepEqual(session.errados, []);

  const repescagemMulti = advanceFlashcardSession({ idx: 0, ratings: [], queue: ['a', 'b'], repescagem: true }, ['a', 'b'], 'errei', true);
  assert.deepEqual(repescagemMulti.queue, ['b', 'a']);
  assert.equal(repescagemMulti.idx, 0);
  const doneRepescagem = advanceFlashcardSession(session, session.queue, 'bom', false);
  assert.equal(doneRepescagem.idx, 1);

  assert.equal(flashcardIsDue(undefined, today), false);
  assert.equal(flashcardIsDue({ hist: [{ v: 'n' }] }, today), true);
  assert.equal(flashcardIsDue({ ult: 'bom', prox: '2026-11-16' }, today), false);
});

test('fila limita revisões do dia, prioriza atrasos e erros, intercala tópicos por matéria e mantém o escopo', () => {
  const q = (id, chapter, extra = {}) => ({ id, subjectId: 'da', topicId: chapter, response: { tentativas: 1, proxRevisao: previousDay }, ...extra });
  const questions = [
    q('a', 'da-1', { response: { tentativas: 1, proxRevisao: previousDay, noCaderno: true } }),
    q('b', 'da-1'),
    q('c', 'da-2'),
    q('outside', 'cp-1', { subjectId: 'cp' }),
    q('unseen', 'da-1', { response: null }),
    q('out-of-level', 'da-2', { raw: { foraNivel: true } }),
  ];
  const flashcards = ['x', 'y', 'new', 'future'].map(id => ({ id, topicId: 'da-1', subjectId: 'da' }));
  const reviews = {
    x: { ult: 'errei', prox: today, nivel: 0 },
    y: { ult: 'bom', prox: previousDay, nivel: 2 },
    future: { ult: 'bom', prox: '2026-11-16' },
  };
  const data = { questions, flashcards, reviews, today, subjectId: 'da', cardTopicIds: new Set(['da-1']) };
  const result = scheduledReviewQueues(data);
  assert.deepEqual(result.questions.ids, ['a', 'c', 'b']);
  assert.deepEqual(result.flashcards.ids, ['x', 'y']);
  const rounds = [{ modo: 'revisao', inicio: today, itens: Array.from({ length: 99 }, (_, i) => ({ qid: 'p' + i })) }];
  const limited = scheduledReviewQueues({ ...data, rounds });
  assert.deepEqual(limited.questions, { ids: ['a'], due: 3, postponed: 2 });
  assert.deepEqual(scheduledReviewQueues({ ...data, topicId: 'da-2' }).flashcards.ids, []);

  const multi = scheduledReviewQueues({
    questions: [
      q('da1a', 'da-1'),
      q('cp1a', 'cp-1', { subjectId: 'cp' }),
      q('da2a', 'da-2'),
      q('cp2a', 'cp-2', { subjectId: 'cp' }),
      q('da1b', 'da-1'),
    ],
    flashcards: [
      { id: 'fc-da1a', topicId: 'da-1', subjectId: 'da' },
      { id: 'fc-cp1', topicId: 'cp-1', subjectId: 'cp' },
      { id: 'fc-da2', topicId: 'da-2', subjectId: 'da' },
      { id: 'fc-da1b', topicId: 'da-1', subjectId: 'da' },
    ],
    reviews: {
      'fc-da1a': { ult: 'bom', prox: previousDay, nivel: 1 },
      'fc-cp1': { ult: 'bom', prox: previousDay, nivel: 1 },
      'fc-da2': { ult: 'bom', prox: previousDay, nivel: 1 },
      'fc-da1b': { ult: 'bom', prox: previousDay, nivel: 1 },
    },
    today,
  });
  assert.deepEqual(multi.questions.ids, ['da1a', 'cp1a', 'da2a', 'cp2a', 'da1b']);
  assert.deepEqual(multi.flashcards.ids, ['fc-da1a', 'fc-cp1', 'fc-da2', 'fc-da1b']);
});

const due = (id, subjectId, topicId, response = {}) => ({
  id, subjectId, topicId, key: 'C', response: { tentativas: 1, proxRevisao: today, ...response },
});

test('prioriza Pareto nas vagas, intercala materias e assuntos e nao espalha itens fora do recorte', () => {
  const questions = ['da', 'cp', 'ti'].flatMap(subject =>
    Array.from({ length: 12 }, (_, i) => due(subject + i, subject, subject + '-' + (i % 3))));
  const rounds = [{ modo: 'revisao-qbasc', fim: today, itens: Array.from({ length: 88 }, (_, i) => ({ qid: 'old-' + i })) }];
  const base = { questions, rounds, today, flashcards: [], reviews: {} };
  const counts = ids => Object.fromEntries(['da', 'cp', 'ti'].map(key => [key, ids.filter(id => id.startsWith(key)).length]));
  const selected = scheduledReviewQueues({ ...base, focusSubjectIds: new Set(['ti']) }).questions.ids;
  assert.deepEqual(counts(selected), { da: 3, cp: 3, ti: 6 });
  assert.deepEqual(counts(scheduledReviewQueues(base).questions.ids), { da: 4, cp: 4, ti: 4 });
  assert.ok(selected.every((id, i) => !i || id.slice(0, 2) !== selected[i - 1].slice(0, 2)));
  assert.deepEqual(selected.filter(id => id.startsWith('ti')).slice(0, 3), ['ti0', 'ti1', 'ti2']);
  assert.deepEqual(scheduledReviewQueues({ ...base, subjectId: 'cp', topicId: 'cp-1' }).questions.ids, ['cp1', 'cp4', 'cp7', 'cp10']);
});

test('limites por materia e total contam itens distintos ja revistos mesmo com filtro', () => {
  const questions = Array.from({ length: 20 }, (_, i) => due('da' + i, 'da', i < 9 ? 'first' : 'second',
    i === 0 ? { hist: [{ em: today, rev: true }] } : {}));
  const rounds = [{ modo: 'revisao-qbasc', inicio: previousDay, fim: today,
    itens: [...questions.slice(0, 9).map(q => ({ qid: q.id, em: today })), { qid: 'da0', em: today }, { qid: 'da9', em: previousDay }] }];
  const result = scheduledReviewQueues({ questions: [...questions, questions[0], questions[9]], rounds, today, flashcards: [], reviews: {}, topicId: 'second' });
  assert.deepEqual(result.questions, { ids: ['da9'], due: 11, postponed: 10 });
});

test('aba Desempenho conta exclusivamente revisao espacada e deduplica tentativa e rodada', () => {
  const em = '2026-11-15T15:00:00Z';
  const q = due('da-one', 'da', 'a', { hist: [
    { em, m: 'C', ok: true, sessionId: '1', rev: true },
    { em: '2026-11-14T15:00:00Z', m: 'E', ok: false },
    { em: '2026-11-15T16:00:00Z', m: 'E', ok: false, rev: true },
    { em: '2026-11-01T15:00:00Z', m: 'C', ok: true, rev: true },
  ] });
  const rounds = [
    { id: 'qbasc-1', modo: 'revisao-qbasc', fim: em, itens: [{ qid: q.id, marcada: 'C', gabarito: 'C', em }] },
    { modo: 'revisao-qbasc', fim: em, itens: [{ qid: 'cp-two', marcada: 'B' }] },
    { modo: 'treino-erros-qbasc', fim: em, itens: [{ qid: q.id, marcada: 'C', gabarito: 'C', em }] },
    { modo: 'revisao', fim: em, certos: 5, itens: [] },
  ];
  const result = spacedReviewPerformance({ questions: [q, due('cp-two', 'cp', 'b')], rounds, today });
  assert.deepEqual(result, { correct: 1, wrong: 1, blank: 1, attempts: 3, distinct: 2,
    bySubject: new Map([['da', { correct: 1, wrong: 1, blank: 0 }], ['cp', { correct: 0, wrong: 0, blank: 1 }]]) });
});

test('foco vem dos erros registrados na janela semanal que termina ontem', () => {
  const questions = [due('a', 'da', 'da-1'), due('b', 'cp', 'cp-1'), due('c', 'ti', 'ti-1')];
  const records = { respostas: [
    { qid: 'a', hist: [{ m: 'E', em: '2026-11-14T14:00:00Z', ok: false }] },
    { qid: 'b', hist: [{ m: 'E', em: '2026-11-15T14:00:00Z', ok: false }] },
    { qid: 'c', hist: [{ m: 'E', em: '2026-11-07T14:00:00Z', ok: false }] },
  ] };
  assert.deepEqual(reviewFocusSubjects(records, questions, today), new Set(['da']));
});

test('questões e cartões reservam a primeira passagem para todas as matérias elegíveis', () => {
  const subjects = ['da', 'cp', 'ti', 'lg', 'rf'];
  const questions = subjects.flatMap(s => Array.from({ length: 14 }, (_, i) => due(s + i, s, s + '-' + i % 3)));
  const flashcards = questions.map(q => ({ ...q, id: 'fc-' + q.id }));
  const reviews = Object.fromEntries(flashcards.map(c => [c.id, { ult: 'bom', prox: previousDay }]));
  const rounds = [{ modo: 'revisao-qbasc', fim: today,
    itens: Array.from({ length: 94 }, (_, i) => ({ qid: 'old-' + i })) }];
  for (let i = 0; i < 94; i++) reviews['fc-old-' + i] = { hist: [{ em: today, rev: true }] };
  const result = scheduledReviewQueues({ questions, flashcards, reviews, rounds, today, focusSubjectIds: new Set(['ti']) });
  for (const [name, prefix] of [['questions', ''], ['flashcards', 'fc-']]) {
    const ids = result[name].ids.map(id => id.slice(prefix.length, prefix.length + 2));
    assert.deepEqual(new Set(ids.slice(0, 5)), new Set(subjects));
    assert.equal(ids.length, 6);
    assert.equal(ids.filter(id => id === 'ti').length, 2);
  }
});

test('a cota de 100 e o teto de 10 por matéria também valem para flashcards e deduplicam reapresentações', () => {
  const flashcards = Array.from({ length: 120 }, (_, i) => ({ id: 'fc-' + i, subjectId: 's' + i % 10, topicId: 't' + i }));
  const reviews = Object.fromEntries(flashcards.map(c => [c.id, { ult: 'bom', prox: previousDay }]));
  reviews['fc-0'].hist = Array.from({ length: 7 }, () => ({ em: today, rev: true }));
  const ids = scheduledReviewQueues({ questions: [], flashcards: [...flashcards, flashcards[1]], reviews, today }).flashcards.ids;
  assert.equal(ids.length, 99);
  assert.equal(ids.includes('fc-0'), false);
  const counts = Array.from({ length: 10 }, (_, i) => ids.filter(id => Number(id.slice(3)) % 10 === i).length);
  assert.ok(counts.every((n,i) => n + Number(i === 0) <= 10));
  assert.equal(new Set(ids).size, ids.length);
});

test('no Desempenho não confunde repetições de cartões fora da fila com as avaliações da Revisão Espaçada', () => {
  const reviews = {
    card: { hist: [
      { em: today, v: 'errei', rev: true, revisaoEspacada: true },
      { em: today, v: 'bom', rev: true, revisaoEspacada: true },
      { em: today, v: 'facil', rev: true },
    ] },
    prior: { hist: [{ em: '2026-11-07', v: 'facil', revisaoEspacada: true }] },
  };
  assert.deepEqual(spacedReviewCardPerformance(reviews, today),
    { distinct: 1, attempts: 2, errei: 1, dificil: 0, bom: 1, facil: 0 });
});
