import assert from 'node:assert/strict';
import test from 'node:test';
import tiMap from '../src/data/kits/ti/ti-6/mapa.json' with { type: 'json' };
import lgMap from '../src/data/kits/lg/lg-2/mapa.json' with { type: 'json' };
import apMap from '../src/data/kits/da/da-8-3/mapa.json' with { type: 'json' };
import { nexoShortcutFor } from '../src/lib/nexo/visual-revision-topics.js';
import { topicosComNexoNavegador } from '../src/lib/navegador-prioridades.js';
import { DIRECT_PROCUREMENT, buildNexoActivityCatalog } from '../src/lib/nexo/activity-catalog.js';
import { ALL_PILOT_ACTIVITIES } from '../src/lib/nexo/controlled-pilot.js';
import { PILOT_TASKS } from '../src/lib/nexo/pilot-recommendation.js';
import { REVISION_TASKS } from '../src/lib/nexo/revision-activities.js';
import { MASSA_TOPIC_IDS } from '../src/lib/nexo/massa/index.js';

const accountMaps = [tiMap, lgMap, apMap].map(map => ({ topicId: map.topico, subjectId: map.materia }));
const unmappedShortcuts = ['pl-3-1', 'rf-1-2', 'rf-1-3', 'da-10-1', 'ti-1-4', 'ti-1-1', 'ti-1-3', 'rf-1', 'rf-1-5', 'rf-1-6', 'rf-1-7', 'rf-4-1', 'ti-7-1', 'cp-9', 'cp-10', 'lg-3-4', 'lg-3-5', 'lg-3-6', 'lg-3-7', 'lg-3-8', 'lg-6-2', 'pl-2-1', 'ti-5-2', 'dc-8-2', 'lp-2', 'ti-5-1', 'dc-2a', 'da-5-1', 'da-5-2', ...MASSA_TOPIC_IDS];

test('study entry and Navigator agree for the same effective maps; permissions and exact IDs stay in force', () => {
  const allTopics = [...unmappedShortcuts, ...accountMaps.map(map => map.topicId), 'lg-3-2', 'rf-1-7', 'ti-6:child'];
  for (const maps of [[], accountMaps, accountMaps.slice(1), [{ topicId: 'rf-1-7' }, { topicId: 'ti-6:child' }]]) {
    const navigator = topicosComNexoNavegador(true, maps);
    assert.deepEqual(navigator, [...unmappedShortcuts, ...maps.filter(map => accountMaps.some(real => real.topicId === map.topicId)).map(map => map.topicId)]);
    assert.deepEqual(allTopics.filter(id => Boolean(nexoShortcutFor(id, maps.some(map => map.topicId === id)))), allTopics.filter(id => navigator.includes(id)));
    assert.deepEqual(topicosComNexoNavegador(false, maps), []);
  }
});

test('LP2 keeps its special launch and contextual shortcuts keep their entry mode', () => {
  assert.equal(nexoShortcutFor('lp-2', false).visualLabEntry, false);
  for (const topicId of [...unmappedShortcuts.filter(id => id !== 'lp-2'), ...accountMaps.map(map => map.topicId)]) {
    assert.equal(nexoShortcutFor(topicId, true).visualLabEntry, true);
  }
  assert.equal(nexoShortcutFor('TI-6', true), null);
  assert.equal(nexoShortcutFor(undefined, true), null);
});

test('each shortcut resolves to catalog options, without exposing unrolled Studio topics', () => {
  const groups = new Map();
  for (const { subjectId, topicId } of ALL_PILOT_ACTIVITIES) {
    if (!groups.has(subjectId)) groups.set(subjectId, new Set());
    groups.get(subjectId).add(topicId);
  }
  groups.get('da').add('da-10-1');
  const subjects = [...groups].map(([id, topics]) => ({ id, name: id, topics: [...topics].map(id => ({ id })) }));
  const config = { subjects, syllabus: subjects, tasks: [...PILOT_TASKS, ...REVISION_TASKS], activities: ALL_PILOT_ACTIVITIES };
  const catalog = buildNexoActivityCatalog({ ...config, directProcurementAvailable: true });
  for (const topicId of topicosComNexoNavegador(true, accountMaps)) {
    assert.ok(catalog.topicById.get(topicId)?.options.length > 0, topicId);
  }
  assert.equal(catalog.topicByTask.get(DIRECT_PROCUREMENT), 'da-10-1');
  assert.ok(!buildNexoActivityCatalog({ ...config, directProcurementAvailable: false }).topicByTask.has(DIRECT_PROCUREMENT));
  assert.ok(catalog.topicById.get('lg-3-2')?.options.length > 0);
  assert.equal(nexoShortcutFor('lg-3-2', true), null);
});
