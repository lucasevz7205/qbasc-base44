import test from 'node:test';
import assert from 'node:assert/strict';
import { RF12_BENCH, gradeRf12 } from '../src/lib/nexo/rf12-anatomy.js';
import { RF_ASR_TOPICS } from '../src/lib/nexo/rf-asr-topics.js';

test('RF 1.2 Anatomy cobre cada tópico principal sem alterar o kit central', () => {
  assert.deepEqual(Object.keys(RF12_BENCH), RF_ASR_TOPICS.map(t => t.id));
  for (const panel of Object.values(RF12_BENCH)) {
    assert.ok(panel.skill && panel.task && panel.reason && panel.example.input && panel.example.why);
    assert.ok(panel.example.steps.length >= 2 && panel.example.steps.every(Boolean));
    assert.notEqual(panel.example.input, panel.task);
  }
});
test('RF 1.2 só avalia configurações completas e distingue erros de acertos', () => {
  for (const panel of Object.values(RF12_BENCH).filter(p => p.controls.length)) {
    const solution = panel.controls.map(([,, correct]) => correct);
    assert.equal(gradeRf12(panel, []), null);
    assert.equal(gradeRf12(panel, [99, ...solution.slice(1)]), null);
    assert.equal(gradeRf12(panel, solution).score, solution.length);
    assert.deepEqual(gradeRf12(panel, solution.map(v => 1 - v)).marks, solution.map(() => false));
  }
});

test('O exemplo de CTC explica a ordem sem usar a entrada do treino', () => {
  const {input, steps, why} = RF12_BENCH.r2.example;
  assert.match(input, /A · A · ∅ · A/);
  assert.match(steps[0], /vira A · ∅ · A/);
  assert.match(steps[1], /vira AA/);
  assert.match(why, /apagar o ∅ primeiro/);
  const practice = RF_ASR_TOPICS.find(topic => topic.id === 'r2').path;
  assert.ok(practice.length > 4 && practice.includes('M'));
});
