import assert from 'node:assert/strict';
import test from 'node:test';
import { topicOrientation } from '../src/lib/nexo/topic-orientation.js';

const scope = { subjectId: 'lg', topicId: 'lg-3-2', nodeId: 'curated-topic' };
const root = { id: 'root', parent: null, label: 'Núcleo fictício' };
const topic = { id: 'topic', parent: root.id, label: 'Tópico fictício' };
const branch = { id: 'branch', parent: topic.id, label: 'Não revelar a peça do Ramo' };
const leaf = { id: 'leaf', parent: branch.id, label: 'Não revelar o Sub-ramo' };
const map = { ...scope, id: root.id, nodes: [root, topic, branch, leaf] };
const source = { ...scope, mapNodeId: topic.id, central: true, referenceLevel: 'node', lines: ['Não revelar resposta da fonte'] };

test('orientação usa o verdadeiro Núcleo e seu filho direto, sem dados de peças', () => {
  assert.deepEqual(topicOrientation({ mindMaps: [map] }, [source], scope), {
    nucleus: root.label, topic: topic.label,
  });
});

test('orientação prefere guia genérico quando o alvo é Ramo, Sub-ramo, duplicado ou não verificado', () => {
  for (const candidate of [{ ...source, mapNodeId: branch.id }, { ...source, mapNodeId: leaf.id },
    { ...source, central: false }, { ...source, referenceLevel: 'map' }, { ...source, subjectId: 'pl' }]) {
    assert.equal(topicOrientation({ mindMaps: [map] }, [candidate], scope), null);
  }
  assert.equal(topicOrientation({ mindMaps: [map, { ...map }] }, [source], scope), null);
  assert.equal(topicOrientation({ mindMaps: [map] }, [source, { ...source }], scope), null);
});
