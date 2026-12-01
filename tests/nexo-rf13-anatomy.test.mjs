import assert from 'node:assert/strict';
import test from 'node:test';
import map from '../src/data/kits/rf/rf-1-3/mapa.json' with { type: 'json' };
import { RF13_VISUAL_ACTIVITIES, recommendRf13Visual, rf13VisualTopic, routeRf13 } from '../src/lib/nexo/rf13-visual-companion.js';

test('RF 1.3 covers every second-level topic and resolves all canonical descendants', () => {
  assert.deepEqual(RF13_VISUAL_ACTIVITIES.map(item => item.nodeId), map.ramos.map(root => root.id));
  for (const topic of map.ramos) {
    for (const node of [topic, ...topic.f]) assert.equal(rf13VisualTopic(node.id), topic.id);
  }
  assert.equal(rf13VisualTopic('custom-node', { concepts: { 'custom-node': { nexo: { rawId: 'r4.2' } } } }), 'r4');
});

test('each RF 1.3 topic has a worked example and a different scenario with corrective effects on both channels', () => {
  const correctSlots = new Set();
  for (const { revision: { rf13Visual: { id, objective, example, practice, sources } } } of RF13_VISUAL_ACTIVITIES) {
    assert.ok(objective.length > 15);
    assert.ok(sources.every(source => source.id.startsWith(id + '.') && source.x.src && source.x.e));
    assert.notEqual(example.prompt, practice.prompt);
    for (const exercise of [example, practice]) {
      assert.equal(routeRf13(exercise, [null, null]), null);
      assert.equal(routeRf13(exercise, [exercise.correct[0], null]), null);
      assert.equal(routeRf13(exercise, [null, exercise.correct[1]]), null);
      const correct = routeRf13(exercise, exercise.correct);
      assert.equal(correct.score, 2);
      assert.deepEqual(correct.matches, [true, true]);
      const wrong = routeRf13(exercise, exercise.correct.map(value => 1 - value));
      assert.equal(wrong.score, 0);
      assert.deepEqual(wrong.matches, [false, false]);
      for (const i of [0, 1]) {
        assert.notEqual(correct.routes[i].effect, wrong.routes[i].effect);
        assert.ok(correct.routes[i].why && wrong.routes[i].why);
        const partial = [...exercise.correct];
        partial[i] = 1 - partial[i];
        assert.equal(routeRf13(exercise, partial).score, 1);
      }
    }
    correctSlots.add(practice.correct.join(','));
  }
  assert.ok(correctSlots.size > 1);
});

test('curated RF 1.3 gets a recommendation even when the saved source is not an exact match', () => {
  const entry = RF13_VISUAL_ACTIVITIES[0];
  const subjects = [{ id: 'rf', topics: [{ id: 'rf-1-3' }] }];
  assert.equal(recommendRf13Visual(entry, subjects, []).status, 'recommended');
  assert.equal(recommendRf13Visual(entry, [], []).status, 'review');
  assert.equal(recommendRf13Visual({ ...entry, revision: {} }, subjects, []).status, 'review');
});
