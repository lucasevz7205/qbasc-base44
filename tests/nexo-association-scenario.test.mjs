import test from 'node:test';
import assert from 'node:assert/strict';
import { availablePuzzleSlot, evaluatePuzzle, placePiece, validPuzzle } from '../src/lib/nexo/association-puzzle.js';
import { buildScenarioBoard, evaluateTopicDecision, orderTopicPieces } from '../src/lib/nexo/topic-decisions.js';

const relation = target => ({ target, explanation: 'Resultado obtido das duas peças.' });
const scenario = {
  question: 'Qual percurso pode ser usado?',
  conditions: { base: 'Rota longa disponível.', changed: 'Rota longa fechada.' },
  inputs: { a: 'O veículo pode usar ambas as rotas.', b: 'O veículo só pode usar a rota longa.' },
  destinations: { long: 'Usar rota longa.', short: 'Usar rota curta.', wait: 'Aguardar.' },
  routes: { base: { a: relation('short'), b: relation('long') }, changed: { a: relation('short'), b: relation('wait') } },
};
const warmup = { id: 'teste', instruction: 'Relacione as peças.', layout: 'ladder', reviewTogether: true,
  pieces: [{ id: 'p1', label: 'Uma peça de apoio.' }],
  slots: [{ id: 's1', label: 'Contexto', expected: 'p1', explanation: 'Explicação depois da correção.' }] };
const board = buildScenarioBoard(warmup, scenario);
const [condition, input] = board.connection.inputs;
const { output } = board.connection;

test('a conclusão é um encaixe do quadro, depende das duas entradas e dispensa o aquecimento', () => {
  assert.ok(validPuzzle(board));
  assert.equal(availablePuzzleSlot(board, {}, output), false);
  assert.deepEqual(placePiece(board, {}, output, output + '-long'), {});
  let state = placePiece(board, {}, condition, condition + '-base');
  state = placePiece(board, state, input, input + '-b');
  assert.equal(availablePuzzleSlot(board, state, output), true);
  assert.equal(evaluateTopicDecision(scenario, state), null);
  state = placePiece(board, state, output, output + '-long');
  assert.equal(evaluateTopicDecision(scenario, state)?.correct, true);
  assert.equal(evaluatePuzzle(board, state).status, 'incomplete');

  state = placePiece(board, state, condition, condition + '-changed');
  assert.equal(state[input], input + '-b');
  assert.equal(state[output], undefined);
  assert.equal(evaluateTopicDecision(scenario, state), null);
  assert.equal(evaluateTopicDecision(scenario, placePiece(board, state, output, output + '-long'))?.correct, false);
  assert.equal(evaluateTopicDecision(scenario, placePiece(board, state, output, output + '-wait'))?.correct, true);
});

test('o motor rejeita blocos de múltipla escolha e mantém a permutação estável para uma semente', () => {
  assert.equal(validPuzzle({ ...board, choices: ['a', 'b'], answer: 'a' }), false);
  assert.equal(validPuzzle({ ...board, slots: [{ ...board.slots[0], opcoes: ['a', 'b'], correta: 0 }] }), false);
  assert.throws(() => buildScenarioBoard(warmup, { ...scenario, opcoes: [1, 2] }), /associativo/);
  assert.throws(() => buildScenarioBoard(warmup, { ...scenario, destinations: { ...scenario.destinations, unused: 'Destino sem vínculo' } }), /associativo/);
  assert.deepEqual(orderTopicPieces(board.pieces, 13), orderTopicPieces(board.pieces, 13));
  assert.notDeepEqual(orderTopicPieces(board.pieces, 13), orderTopicPieces(board.pieces, 21));
});
