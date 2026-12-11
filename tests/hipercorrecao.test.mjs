import assert from 'node:assert/strict';
import test from 'node:test';
import { registerHooks } from 'node:module';
import { scheduledReviewQueues } from '../src/lib/spaced-review.js';
import { buildErrorReflection } from '../src/lib/question-feedback.js';

const q = { id: 'q1', cap: 't1', gabarito: 'E' };

test('erro com confiança 3 marca erroCerteza; acertos seguidos limpam a marca', async () => {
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
  const now = new Date('2026-12-11T12:00:00Z');
  const wrong = buildAnswerRecord({ question: q, marked: 'C', confidence: 3, now }).record;
  assert.equal(wrong.erroCerteza, true);
  assert.equal(wrong.errosCerteza, 1);
  const low = buildAnswerRecord({ question: q, marked: 'C', confidence: 2, now }).record;
  assert.equal(low.erroCerteza, undefined);
  const r1 = buildAnswerRecord({ question: q, prev: wrong, marked: 'E', confidence: 2, now: new Date('2026-12-12T12:00:00Z') }).record;
  assert.equal(r1.erroCerteza, true);
  const r2 = buildAnswerRecord({ question: q, prev: r1, marked: 'E', confidence: 2, now: new Date('2026-12-13T12:00:00Z') }).record;
  assert.equal(r2.noCaderno, false);
  assert.equal(r2.erroCerteza, false);
});

test('fila põe erro com certeza primeiro e traz um irmão inédito com o mesmo mecanismo', () => {
  const base = (id, extra = {}) => ({ id, subjectId: 'lg', topicId: 'lg-1', key: 'E', trap: { code: 'F3' }, ...extra });
  const questions = [
    base('normal', { response: { tentativas: 1, proxRevisao: '2026-12-11', noCaderno: true }, trap: { code: 'F1' } }),
    base('certeza', { response: { tentativas: 1, proxRevisao: '2026-12-11', noCaderno: true, erroCerteza: true } }),
    base('irmao'),
    base('outro-mec', { trap: { code: 'F5' } }),
  ];
  const queue = scheduledReviewQueues({ questions, flashcards: [], reviews: {}, today: '2026-12-11' });
  assert.deepEqual(queue.questions.ids, ['certeza', 'irmao', 'normal']);
});

test('reflexão exige o motivo da certeza só quando a confiança era alta', () => {
  const draft = { questionId: 'q1', sessionId: 's', attemptAt: '2026-12-11T12:00:00Z', marked: 'C', origin: 'leitura', text: 'x' };
  assert.equal(buildErrorReflection(draft).porqueCerteza, undefined);
  assert.throws(() => buildErrorReflection({ ...draft, highConfidence: true }));
  assert.equal(buildErrorReflection({ ...draft, highConfidence: true, certainty: 'regra_parecida' }).porqueCerteza, 'regra_parecida');
});
