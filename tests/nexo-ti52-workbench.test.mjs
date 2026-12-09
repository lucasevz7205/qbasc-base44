import test from 'node:test';
import assert from 'node:assert/strict';
import mapa from '../src/data/kits/ti/ti-5-2/mapa.json' with { type: 'json' };
import { ti } from '../kits-complemento/nexo-revisao-2026-11-28/ti-5-2.js';
import { TI52_ACTIVITIES, PARCELS, PROBE, labeledPrediction, unlabeledGroups, routeSignals, evaluateRoutes } from '../src/lib/nexo/ti52-workbench.js';

// (auditoria 09/12) nós que a auditoria acrescentou ao mapa e que ainda não têm bancada (pendência):
// os sub-ramos novos r2.2–r2.5, r3.3, r3.4 e r4.3 e os Tópicos novos r6 e r7.
const SEM_BANCADA = ['r2.2', 'r2.3', 'r2.4', 'r2.5', 'r3.3', 'r3.4', 'r4.3', 'r6.1', 'r6.2', 'r7.1', 'r7.2'];

test('TI 5.2 serves every direct topic and all eight established visual tasks', () => {
  assert.equal(mapa.ramos.length, 7); // (auditoria 09/12) era 5; r6 e r7 ainda sem bancada
  assert.equal(ti.nos.length, 8);
  const nosDoMapa = mapa.ramos.flatMap(topic => topic.f.map(branch => branch.id));
  assert.ok(SEM_BANCADA.every(id => nosDoMapa.includes(id) && !TI52_ACTIVITIES[id]));
  assert.deepEqual(Object.keys(TI52_ACTIVITIES), nosDoMapa.filter(id => !SEM_BANCADA.includes(id)));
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
