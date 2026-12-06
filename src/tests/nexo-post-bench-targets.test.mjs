import assert from 'node:assert/strict';
import test from 'node:test';
import { nexoPostBenchTargets } from '../src/lib/nexo/post-bench-targets.js';

const studyData = {
  mindMaps: [
    {
      id: 'map-rf-1', subjectId: 'rf', topicId: 'rf-1',
      nodes: [
        { id: 'rf-root', parent: null },
        { id: 'rf-n1', parent: 'rf-root' },
        { id: 'rf-n1-child', parent: 'rf-n1' },
      ],
    },
    {
      id: 'map-lp-1', subjectId: 'lp', topicId: 'lp-1',
      nodes: [{ id: 'lp1-root', parent: null }, { id: 'lp1-r1', parent: 'lp1-root' }],
    },
    {
      id: 'map-da-10-1', subjectId: 'da', topicId: 'da-10-1',
      nodes: [{ id: 'da-root', parent: null }],
    },
  ],
  concepts: {
    'rf-n1': { nexo: { rawId: 'kit-rf-1-r1' } },
  },
  questionBank: [
    { id: 'q1', subjectId: 'rf', topicId: 'rf-1', node: 'rf-n1-child' },
    { id: 'q2', subjectId: 'rf', topicId: 'rf-1', node: 'rf-root' },
    { id: 'q-lp1', subjectId: 'lp', topicId: 'lp-1', node: 'lp1-r1' },
    { id: 'q-da', subjectId: 'da', topicId: 'da-10-1', node: 'da-root' },
  ],
  flashcards: [
    { id: 'f1', subjectId: 'rf', topicId: 'rf-1', node: 'rf-n1' },
    { id: 'f-lp1', subjectId: 'lp', topicId: 'lp-1', node: 'lp1-r1' },
  ],
};

test('resolve nó, questões do subramo e flashcards via rawId em qualquer matéria', () => {
  const targets = nexoPostBenchTargets({ subjectId: 'rf', topicId: 'rf-1', nodeId: 'kit-rf-1-r1' }, studyData);
  assert.deepEqual(targets.map, { topicId: 'rf-1', node: 'rf-n1', scope: 'node' });
  assert.deepEqual(targets.questions, {
    topicId: 'rf-1', subjectId: 'rf', questionIds: ['q1'], filter: 'all', scope: 'node', count: 1,
  });
  assert.deepEqual(targets.flashcards, {
    topicId: 'rf-1', cardIds: ['f1'], scope: 'node', count: 1,
  });
});

test('funciona para Português 1 (lp-1) por nó e para Contratação Direta (da-10-1) por assunto', () => {
  const lp1 = nexoPostBenchTargets({ subjectId: 'lp', topicId: 'lp-1', nodeId: 'lp1-r1' }, studyData);
  assert.deepEqual(lp1.map, { topicId: 'lp-1', node: 'lp1-r1', scope: 'node' });
  assert.equal(lp1.questions.count, 1);
  assert.equal(lp1.flashcards.count, 1);

  const da = nexoPostBenchTargets({ subjectId: 'da', topicId: 'da-10-1' }, studyData);
  assert.deepEqual(da.map, { topicId: 'da-10-1', scope: 'topic' });
  assert.deepEqual(da.questions, { topicId: 'da-10-1', subjectId: 'da', filter: 'all', scope: 'topic', count: 1 });
  assert.equal(da.flashcards, null);
});

test('retorna null quando não há mapa, questões nem flashcards para o tópico', () => {
  assert.equal(nexoPostBenchTargets({ subjectId: 'ti', topicId: 'inexistente' }, studyData), null);
});