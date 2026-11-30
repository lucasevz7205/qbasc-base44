import test from 'node:test';
import assert from 'node:assert/strict';
import rfMap from '../src/data/kits/rf/rf-1-2/mapa.json' with { type: 'json' };
import plMap from '../src/data/kits/pl/pl-3-1/mapa.json' with { type: 'json' };
import { generationSources } from '../src/lib/nexo/generation.js';
import { effectiveGenerationSources, nodeSourceDetail } from '../src/lib/nexo/effective-sources.js';
import { recommendCuratedRevision, recommendRevision, REVISION_ACTIVITIES, REVISION_TASKS } from '../src/lib/nexo/revision-activities.js';
import { rfAsrBoardNode } from '../src/lib/nexo/rf-asr-topics.js';

function effectiveMap(map, superseded = []) {
  const copy = globalThis.structuredClone(map);
  for (const topic of copy.ramos.filter(root => superseded.includes(root.id))) {
    topic.x.e = 'Resumo alterado no mapa fictício, sem equivalência com o kit.';
    topic.f[0].x.src = 'Referência antiga fictícia';
  }
  const { materia: subjectId, topico: id } = copy;
  const rootId = 'store-map-' + id;
  const nodes = [{ id: rootId, label: copy.centro }];
  const concepts = {};
  for (const root of copy.ramos) {
    const topicId = 'store-' + root.id;
    nodes.push({ id: topicId, label: root.t, parent: rootId });
    concepts[topicId] = { nexo: nodeSourceDetail(root, []) };
    for (const child of root.f) {
      const nodeId = 'store-' + child.id;
      nodes.push({ id: nodeId, label: child.t, parent: topicId });
      concepts[nodeId] = { nexo: nodeSourceDetail(child, []) };
    }
  }
  const data = { studySubjects: [{ id: subjectId, topics: [{ id }] }],
    mindMaps: [{ id: rootId, subjectId, topicId: id, nodes, title: copy.centro }], concepts };
  const canonical = generationSources({ ['../../data/kits/' + subjectId + '/' + id + '/mapa.json']: map }, subjectId, id);
  return { data, sources: effectiveGenerationSources(data, subjectId, id, canonical) };
}

test('RF abre os seis tópicos, mantém o mapa salvo e identifica a origem canônica somente quando necessário', () => {
  const { sources } = effectiveMap(rfMap, ['r1', 'r2', 'r3']);
  const activities = REVISION_ACTIVITIES.filter(a => a.topicId === 'rf-1-2' && a.revision.board);
  assert.equal(activities.length, 6);
  const before = globalThis.structuredClone(sources);
  for (const [i, activity] of activities.entries()) {
    const effective = recommendRevision(activity, sources);
    assert.equal(effective.status, i < 3 ? 'review' : 'recommended');
    const result = recommendCuratedRevision(activity, sources);
    assert.equal(result.status, 'recommended');
    assert.equal(result.sourceOrigin, i < 3 ? 'curated-kit' : undefined);
    if (i < 3) {
      assert.equal(result.orientation.topic, rfMap.ramos[i].t);
      assert.equal(result.reference, rfMap.ramos[i].x.src);
      assert.equal(result.reason, 'Treino do kit central RF 1.2. O mapa salvo não foi alterado.');
    }
  }
  assert.deepEqual(sources, before);
});

test('os dois tabuleiros gerais PL mantêm fallback apenas quando o treino está vinculado', () => {
  const { sources } = effectiveMap(plMap, ['r1', 'r2']);
  const tasks = REVISION_TASKS.filter(task => task.id.startsWith('revisao:pl-3-1:') && task.practice && !task.practice.topicNodeId);
  assert.equal(tasks.length, 2);
  for (const task of tasks) {
    const activity = REVISION_ACTIVITIES.find(a => a.modelId === task.modelId);
    assert.equal(recommendRevision(activity, sources, task.practice).status, 'review');
    const fallback = recommendCuratedRevision(activity, sources, task.practice);
    assert.equal(fallback.status, 'recommended');
    assert.equal(fallback.sourceOrigin, 'curated-kit');
    assert.equal(fallback.orientation.topic, task.practice.title);
    assert.equal(recommendCuratedRevision(activity, sources).status, 'review');
    assert.equal(recommendCuratedRevision(activity, sources, { ...task.practice }).status, 'review');
  }
});

test('fallback das seis seções PL mantém orientação no Tópico e não abrange itens avulsos', () => {
  const normal = effectiveMap(plMap).sources;
  const stale = effectiveMap(plMap, ['r1']).sources;
  const topic = plMap.ramos[0];
  for (const section of topic.f) {
    const id = 'revisao:pl-3-1:' + section.id;
    const [task] = REVISION_TASKS.filter(entry => entry.id === id);
    const activity = REVISION_ACTIVITIES.find(entry => entry.modelId === id);
    assert.equal(REVISION_TASKS.filter(entry => entry.id === id).length, 1);
    assert.equal(task.practice.topicNodeId, topic.id);
    assert.equal(recommendRevision(activity, normal, task.practice).status, 'recommended');
    const actual = recommendCuratedRevision(activity, stale, task.practice);
    assert.equal(actual.status, 'recommended');
    assert.equal(actual.sourceOrigin, 'curated-kit');
    assert.equal(actual.reference, section.x.src);
    const fallback = recommendCuratedRevision(activity, [], task.practice);
    assert.equal(fallback.sourceOrigin, 'curated-kit');
    assert.equal(fallback.orientation.topic, topic.t);
    assert.equal(fallback.model.title, section.t);
    assert.equal(recommendCuratedRevision(activity, [], { ...task.practice }).status, 'review');
    assert.equal(recommendCuratedRevision(activity, []).status, 'review');
    const wrongParent = normal.map(source => source.nodeId === 'r1' ? { ...source, children: [] } : source);
    assert.equal(recommendRevision(activity, wrongParent, task.practice).status, 'review');
  }
  const noBoard = REVISION_ACTIVITIES.find(entry => entry.modelId === 'revisao:pl-3-1:r2.1');
  assert.equal(recommendCuratedRevision(noBoard, []).status, 'review');
});

test('revisão não allowlisted ou renderizador não registrado nunca troca de fonte', () => {
  const rf = REVISION_ACTIVITIES.find(a => a.topicId === 'rf-1-2' && a.nodeId === 'r1');
  const adulterated = { ...rf, revision: { ...rf.revision, board: { ...rf.revision.board } } };
  assert.equal(recommendCuratedRevision(adulterated, []).status, 'review');
  const rfBranch = REVISION_ACTIVITIES.find(a => a.topicId === 'rf-1-2' && a.nodeId === 'r1.3');
  const ti = REVISION_ACTIVITIES.find(a => a.topicId === 'ti-5-2');
  assert.equal(recommendCuratedRevision(rfBranch, []).status, 'review');
  assert.equal(recommendCuratedRevision(ti, []).status, 'review');
});

test('RF resolve contexto canônico ou de mapa efetivo sem adivinhar por rótulo', () => {
  const { data } = effectiveMap(rfMap, ['r1']);
  for (const root of rfMap.ramos) {
    assert.equal(rfAsrBoardNode(root.id, data), root.id);
    assert.equal(rfAsrBoardNode('store-' + root.f[0].id, data), root.id);
  }
  assert.equal(rfAsrBoardNode(data.mindMaps[0].id, data), null);
  assert.equal(rfAsrBoardNode(rfMap.ramos[0].t, data), null);
  const duplicated = { ...data, mindMaps: [...data.mindMaps, ...data.mindMaps] };
  assert.equal(rfAsrBoardNode('store-r1', duplicated), null);
});
