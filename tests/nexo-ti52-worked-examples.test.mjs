import test from 'node:test';
import assert from 'node:assert/strict';
import { PARCELS, TI52_ACTIVITIES } from '../src/lib/nexo/ti52-workbench.js';
import { TI52_OBJECTIVES, ti52ChangedMembers, ti52WorkedModel } from '../src/lib/nexo/ti52-worked-examples.js';

test('os oito tópicos têm objetivos concretos e os quatro modelos independentes explicam a mudança', () => {
  assert.deepEqual(Object.keys(TI52_OBJECTIVES), Object.keys(TI52_ACTIVITIES));
  for (const [mode, output] of [['labeled', 'class'], ['labeled', 'number'], ['groups'], ['reward']]) {
    const demo = ti52WorkedModel(mode, output);
    assert.ok(demo.title && demo.scenario && demo.action && demo.why && demo.control);
    assert.notEqual(demo.before.value, demo.after.value);
    for (const { id } of PARCELS) {
      assert.doesNotMatch(demo.before.evidence + demo.after.evidence, new RegExp('(^| )' + id + '($| )'));
    }
  }
  assert.deepEqual([ti52WorkedModel('labeled', 'class').before.value, ti52WorkedModel('labeled', 'class').after.value], ['Bandeja âmbar', 'Bandeja azul']);
  assert.deepEqual([ti52WorkedModel('labeled', 'number').before.value, ti52WorkedModel('labeled', 'number').after.value], ['11 unidades', '15 unidades']);
});

test('a comparação distingue mudança de posição e mudança de grupo', () => {
  const before = [['A', 'B'], ['C', 'D'], ['E']];
  assert.deepEqual(ti52ChangedMembers(before, [['D', 'C'], ['E'], ['B', 'A']]), []);
  assert.deepEqual(ti52ChangedMembers(before, [['A','B'],['C','D','E']]), ['C','D','E']);
});
