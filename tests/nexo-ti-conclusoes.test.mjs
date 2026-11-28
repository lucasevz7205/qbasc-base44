import test from 'node:test';
import assert from 'node:assert/strict';
import ti53map from '../src/data/kits/ti/ti-5-3/mapa.json' with { type: 'json' };
import { ti52Boards } from '../kits-complemento/nexo-revisao-2026-11-28/ti-5-2-quadros.js';
import { ti53 } from '../kits-complemento/nexo-revisao-2026-11-28/ti-5-3.js';
import { KIT_PUZZLES, getKitPuzzleSource } from '../src/lib/nexo/kit-visuals.js';
import { availablePuzzleSlot, evaluatePuzzle, placePiece } from '../src/lib/nexo/association-puzzle.js';

const solved = board => Object.fromEntries(board.slots.map(({ id, expected }) => [id, expected]));
const conclusionCheck = (board, placements, id) => evaluatePuzzle(board, placements).checks.find(check => check.slotId === id);

test('TI 5.2/5.3: 11 Tópicos com conclusão ligada a duas ou mais peças e não resolvível por eliminação', () => {
  const scope52 = new Map(Object.values(ti52Boards).map(board => [board.topicNodeId, board]));
  const scope53 = new Map(ti53.nos.map(lesson => [lesson.boards[0].topicNodeId, lesson.boards[0]]));
  const comparison = getKitPuzzleSource(ti53map, KIT_PUZZLES.find(model => model.id === 'ti53-gendisc'));
  assert.ok(comparison);
  scope53.set(ti53map.ramos[1].id, comparison.model.stages.find(stage => stage.id === 'matriz'));
  assert.deepEqual([scope52.size,scope53.size],[5,6]);
  for (const [topic, board] of [...scope52, ...scope53]) {
    const conclusions = board.slots.filter(slot => slot.dependsOn?.length >= 2);
    assert.ok(conclusions.length, topic);
    assert.ok(board.pieces.length > board.slots.length, topic);
    const solution = solved(board);
    assert.equal(evaluatePuzzle(board, solution).status, 'correct', topic);
    for (const slot of conclusions) {
      assert.equal(availablePuzzleSlot(board, {}, slot.id), false, topic);
      assert.deepEqual(placePiece(board, {}, slot.id, slot.expected), {}, topic);
      for (const predecessor of slot.dependsOn) {
        const alternate = board.pieces.find(p => !board.slots.some(s => s.expected === p.id));
        assert.ok(alternate, topic);
        const invalid = { ...solution, [predecessor]: alternate.id };
        assert.equal(conclusionCheck(board, invalid, slot.id).correct, false, topic);
        assert.equal(placePiece(board, solution, predecessor, alternate.id)[slot.id], undefined, topic);
      }
    }
  }
});

test('TI 5.2: comparar os dois saldos exige montar as recompensas antes da decisão de política', () => {
  const board = ti52Boards['r4.1'];
  const slot = board.slots.find(row => row.id === 'encaixe-politica');
  assert.deepEqual(slot.dependsOn, ['encaixe-saldo-atalho', 'encaixe-saldo-rampa']);
  const rewardsToTotal = (ids, placements) => ids.map(id => {
    const label = board.pieces.find(piece => piece.id === placements[id]).label;
    return Number(label.split(' ')[0].replace('−','-'));
  }).reduce((a,b) => a+b,0);
  const solution = solved(board);
  assert.deepEqual(slot.dependsOn.map(id => rewardsToTotal(board.slots.find(s=>s.id===id).dependsOn, solution)),[1,5]);
  const noInputs = { ...solution };
  delete noInputs['encaixe-colisao'];
  assert.equal(conclusionCheck(board,noInputs,slot.id).correct,false);
  const changed = placePiece(board, solution, 'encaixe-colisao', 'subida');
  for(const id of [...slot.dependsOn, slot.id]) assert.equal(changed[id], undefined);
  assert.equal(conclusionCheck(board,solution,slot.id).correct,true);
  assert.match(slot.explanation,/rampa fica com \+5.*\+1.*atalho/);
});
