import test from 'node:test';
import assert from 'node:assert/strict';
import mapa from '../src/data/kits/ti/ti-5-2/mapa.json' with { type: 'json' };
import { ti } from '../kits-complemento/nexo-revisao-2026-11-28/ti-5-2.js';
import { TI52_ACTIVITIES, PARCELS, PROBE, labeledPrediction, unlabeledGroups, routeSignals, evaluateRoutes } from '../src/lib/nexo/ti52-workbench.js';

test('TI 5.2 serves every direct topic and all eight established visual tasks', () => {
  assert.equal(mapa.ramos.length, 5);
  assert.equal(ti.nos.length, 8);
  assert.deepEqual(Object.keys(TI52_ACTIVITIES), mapa.ramos.flatMap(topic => topic.f.map(branch => branch.id)));
  assert.ok(ti.nos.every(node => TI52_ACTIVITIES[node.id] && node.boards.length > 0));
});

test('supervised labeling affects the output and the evidence used', () => {
  assert.deepEqual(labeledPrediction(PARCELS, PROBE), { output: 'amber', evidence: ['C'] });
  const withoutC = PARCELS.filter(row => row.id !== 'C');
  assert.deepEqual(labeledPrediction(withoutC, PROBE), { output: 'blue', evidence: ['B'] });
  assert.notEqual(labeledPrediction(PARCELS, PROBE, 'number').output, labeledPrediction(withoutC, PROBE, 'number').output);
  assert.equal(labeledPrediction([], PROBE), null);
});

test('unlabeled groups and isolation change when geometry or threshold changes, not labels', () => {
  assert.deepEqual(unlabeledGroups(PARCELS, ['x', 'y'], 2), [['A', 'B'], ['C', 'D'], ['E']]);
  assert.deepEqual(unlabeledGroups(PARCELS, ['x'], 3), [['A', 'B', 'C', 'D', 'E']]);
  assert.deepEqual(unlabeledGroups(PARCELS.map(row => ({ ...row, label: null })), ['x', 'y'], 2),
    unlabeledGroups(PARCELS, ['x', 'y'], 2));
});

test('a late consequence reverses the action favored by the immediate reward', () => {
  for (const robot of [false, true]) {
    assert.ok(routeSignals('shortcut', { robot })[0] > routeSignals('ramp', { robot })[0]);
    assert.equal(evaluateRoutes({ robot }).preferred, 'ramp');
    assert.equal(evaluateRoutes({ robot, safer: true }).preferred, 'shortcut');
  }
});
