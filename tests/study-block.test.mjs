import assert from 'node:assert/strict';
import test from 'node:test';
import { initialStudyClock, studyClockReducer, studyClockTimes, studyTimeTotal } from '../src/lib/study-clock.js';
import { blockProgress, blockSignals, blockStats, clampBlockMinutes, suggestRest } from '../src/lib/study-block.js';

const id = 'e4c0ad7f-055c-4dd5-9022-b53157c1c331';
const base = Date.parse('2026-12-11T12:00:00Z');
const act = (state, now, change) => studyClockReducer(state, { now, at: base + now, sessionId: id, ...change });
const q = (t, result, level = 2) => ({ kind: 'questions', t, result, level });

test('clamps custom block minutes', () => {
  assert.equal(clampBlockMinutes(2), 5);
  assert.equal(clampBlockMinutes(500), 240);
  assert.equal(clampBlockMinutes('45'), 45);
  assert.equal(clampBlockMinutes(0), null);
  assert.equal(clampBlockMinutes('x'), null);
});

test('block counts down only active study time', () => {
  let s = act(initialStudyClock, 0, { type: 'block', minutes: 25 });
  s = act(s, 0, { type: 'activity', activity: { kind: 'questions', key: 'q' } });
  s = act(s, 10 * 60000, { type: 'toggle' });
  s = act(s, 30 * 60000, { type: 'toggle' });
  const total = studyTimeTotal(studyClockTimes(s, 35 * 60000));
  const p = blockProgress(s.block, total);
  assert.equal(p.studiedMs, 15 * 60000);
  assert.equal(p.remainingMs, 10 * 60000);
  assert.equal(p.done, false);
  assert.equal(blockProgress(s.block, 25 * 60000).done, true);
});

test('record keeps events with result, level and time', () => {
  let s = act(initialStudyClock, 0, { type: 'activity', activity: { kind: 'questions', key: 'q' } });
  s = act(s, 30000, { type: 'record', kind: 'questions', id, result: 'wrong', level: 1 });
  s = act(s, 50000, { type: 'record', kind: 'flashcards', id, grade: 'errei' });
  assert.equal(s.counts.questions, 1);
  assert.deepEqual(s.events[0], { kind: 'questions', at: base + 30000, t: 30000, result: 'wrong', level: 1 });
  assert.equal(s.events[1].grade, 'errei');
});

test('rest pauses the session and rest-end opens a new block', () => {
  let s = act(initialStudyClock, 0, { type: 'block', minutes: 25 });
  s = act(s, 0, { type: 'activity', activity: { kind: 'questions', key: 'q' } });
  s = act(s, 26 * 60000, { type: 'rest-start', minutes: 7 });
  assert.equal(s.status, 'paused');
  assert.equal(s.block.restUntil, base + 33 * 60000);
  const pausedTotal = studyTimeTotal(studyClockTimes(s, 40 * 60000));
  assert.equal(pausedTotal, 26 * 60000);
  s = act(s, 40 * 60000, { type: 'rest-end' });
  assert.equal(s.status, 'active');
  assert.equal(s.block.restUntil, null);
  assert.equal(s.block.startMs, 26 * 60000);
  assert.equal(blockProgress(s.block, studyTimeTotal(studyClockTimes(s, 45 * 60000))).studiedMs, 5 * 60000);
});

test('changing minutes mid-block keeps studied time; dismiss on done opens a new block', () => {
  let s = act(initialStudyClock, 0, { type: 'block', minutes: 25 });
  s = act(s, 0, { type: 'activity', activity: { kind: 'questions', key: 'q' } });
  s = act(s, 10 * 60000, { type: 'block', minutes: 50 });
  assert.equal(s.block.startMs, 0);
  assert.equal(s.block.minutes, 50);
  s = act(s, 60 * 60000, { type: 'dismiss', blockDone: true });
  assert.equal(s.block.startMs, 60 * 60000);
  s = act(s, 61 * 60000, { type: 'dismiss', blockDone: false, signals: 2 });
  assert.equal(s.block.dismissed, 2);
});

test('no signals with a calm block; base rest follows studied time', () => {
  const events = Array.from({ length: 20 }, (_, i) => q((i + 1) * 60000, i % 4 === 0 ? 'wrong' : 'correct'));
  assert.deepEqual(blockSignals(events, {}), []);
  assert.deepEqual(suggestRest({ studiedMs: 50 * 60000, events, startT: {}, blockDone: true }), { minutes: 10, base: 10, signals: [], stopNow: false });
  assert.equal(suggestRest({ studiedMs: 10 * 60000 }).minutes, 5);
  assert.equal(suggestRest({ studiedMs: 300 * 60000 }).minutes, 20);
});

test('accuracy drop, slowdown and easy errors add rest and can stop early', () => {
  const early = Array.from({ length: 10 }, (_, i) => q((i + 1) * 60000, 'correct', 2));
  const late = Array.from({ length: 10 }, (_, i) => q(10 * 60000 + (i + 1) * 120000, i < 5 ? 'wrong' : 'correct', i < 3 ? 1 : 2));
  const events = [...early, ...late];
  const signals = blockSignals(events, {});
  assert.ok(signals.includes('queda'));
  assert.ok(signals.includes('lentidao'));
  assert.ok(signals.includes('base'));
  const rest = suggestRest({ studiedMs: 30 * 60000, events, startT: {}, blockDone: false });
  assert.equal(rest.base, 6);
  assert.equal(rest.minutes, 6 + 5 * signals.length);
  assert.equal(rest.stopNow, true);
});

test('needs a minimum sample before comparing', () => {
  const events = Array.from({ length: 12 }, (_, i) => q((i + 1) * 60000, i < 2 ? 'correct' : 'wrong', 2));
  assert.deepEqual(blockSignals(events, {}), []);
});

test('flashcard misses signal and stats', () => {
  const cards = Array.from({ length: 10 }, (_, i) => ({ kind: 'flashcards', grade: i < 4 ? 'errei' : 'bom' }));
  assert.deepEqual(blockSignals(cards, {}), ['flashcards']);
  const stats = blockStats([...cards, q(60000, 'correct', 1), q(180000, 'wrong', 3)], {});
  assert.equal(stats.flashcards, 10);
  assert.equal(stats.errei, 4);
  assert.equal(stats.questions, 2);
  assert.equal(stats.accuracy, 0.5);
  assert.equal(stats.medianMs, 90000);
  assert.equal(stats.indice, 0.25);
});
