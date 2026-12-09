import test from 'node:test';
import assert from 'node:assert/strict';
import mapa from '../src/data/kits/ti/ti-5-2/mapa.json' with { type: 'json' };
import { ti } from '../kits-complemento/nexo-revisao-2026-11-28/ti-5-2.js';
import { ti52Boards } from '../kits-complemento/nexo-revisao-2026-11-28/ti-5-2-quadros.js';
import { ti52Scenarios } from '../kits-complemento/nexo-revisao-2026-11-28/ti-5-2-cenarios.js';
import {
  availablePuzzleSlot, evaluatePuzzle, placePiece, removePuzzlePiece, validPuzzle,
} from '../src/lib/nexo/association-puzzle.js';

const boards = Object.values(ti52Scenarios).flat();
const solve = board => board.slots.reduce((placements, slot) =>
  placePiece(board, placements, slot.id, slot.expected), {});

test('TI 5.2 mantém os oito quadros existentes e oferece dois casos adicionais por Tópico direto', () => {
  assert.equal(ti.nos.length, 8);
  assert.equal(boards.length, 10);
  assert.equal(new Set(boards.map(board => board.id)).size, boards.length);
  // (auditoria 09/12) r6 e r7 entraram no mapa sem casos NEXO (pendência); os cinco Tópicos antigos seguem com dois.
  const semCasos = ['r6', 'r7'];
  for (const topic of mapa.ramos) {
    const variants = boards.filter(board => board.topicNodeId === topic.id);
    if (semCasos.includes(topic.id)) { assert.equal(variants.length, 0, topic.id); continue; }
    assert.equal(variants.length, 2, topic.id);
    assert.notEqual(variants[0].instruction, variants[1].instruction);
    assert.notDeepEqual(variants[0].slots.map(slot => slot.label), variants[1].slots.map(slot => slot.label));
    assert.ok(variants.every(board => {
      const descendants = new Set(topic.f.map(node => node.id));
      return board.requiredNodes.every(node => descendants.has(node.id));
    }));
  }
  for (const lesson of ti.nos) {
    assert.deepEqual(lesson.boards, [ti52Boards[lesson.id], ...(ti52Scenarios[lesson.id] ?? [])]);
  }
});

test('cada caso do TI 5.2 tem transferência de evidências, não um botão de alternativa', () => {
  for (const board of boards) {
    assert.ok(validPuzzle(board), board.id);
    assert.equal(board.reviewTogether, true, board.id);
    assert.equal(new Set(board.pieces.map(piece => piece.label)).size, board.pieces.length, board.id);
    assert.ok(board.pieces.length > board.slots.length, board.id);
    const conclusion = board.slots.find(slot => slot.dependsOn?.length >= 2);
    assert.ok(conclusion, board.id);
    assert.equal(availablePuzzleSlot(board, {}, conclusion.id), false, board.id);
    const complete = solve(board);
    assert.equal(evaluatePuzzle(board, complete).status, 'correct', board.id);
    const dependency = conclusion.dependsOn[0];
    const unused = board.pieces.find(piece => !Object.values(complete).includes(piece.id));
    assert.equal(evaluatePuzzle(board, { ...complete, [dependency]: unused.id }).status, 'incorrect', board.id);
    const removed = removePuzzlePiece(board, complete, dependency);
    assert.equal(removed[conclusion.id], undefined, board.id);
    assert.ok(!Object.values(removed).includes(complete[dependency]), board.id);
    const filled = placePiece(board, removed, dependency, complete[dependency]);
    const restored = placePiece(board, filled, conclusion.id, conclusion.expected);
    assert.equal(evaluatePuzzle(board, restored).status, 'correct', board.id);
  }
});

test('os dois casos novos de reforço não premiam a primeira opção ou o maior ganho imediato por padrão', () => {
  const winningPiece = board => board.pieces.find(piece => piece.id === board.slots.at(-1).expected).label;
  const variants = ti52Scenarios['r4.1'];
  assert.match(winningPiece(variants[0]), /Praça/);
  assert.match(winningPiece(variants[1]), /Revisar já/);
  assert.match(variants[0].slots.at(-1).explanation, /2 \+ 4 = 6.*7 − 5 = 2/);
  assert.match(variants[1].slots.at(-1).explanation, /−3 \+ 10 = 7.*2 − 4 = −2/);
});
