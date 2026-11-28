import assert from 'node:assert/strict';
import test from 'node:test';
import { availablePuzzleSlot, evaluatePuzzle, placePiece, shufflePuzzlePieces, validPuzzle } from '../src/lib/nexo/association-puzzle.js';
import { lg32MainIdeaBoard, LG32_MAIN_IDEA_ID } from '../src/lib/nexo/lg32-main-idea.js';
import { TOPIC_ASSEMBLIES } from '../src/lib/nexo/topic-assemblies.js';
import { buildScenarioBoard, evaluateTopicDecision } from '../src/lib/nexo/topic-decisions.js';

const main = TOPIC_ASSEMBLIES.find(assembly => assembly.topic.id === LG32_MAIN_IDEA_ID);
const normalize = label => label.normalize('NFKC').toLocaleLowerCase('pt-BR').replace(/[^\p{L}\p{N}]+/gu, ' ').trim();

test('LG 3.2: todos os sete Tópicos têm bandeja sem categorias explícitas nem fragmentos visualmente duplicados', () => {
  assert.equal(TOPIC_ASSEMBLIES.length, 7);
  for (const assembly of TOPIC_ASSEMBLIES) {
    const { puzzle, decision, topic } = assembly;
    const board = topic.id === LG32_MAIN_IDEA_ID
      ? lg32MainIdeaBoard('a', assembly.links).puzzle
      : buildScenarioBoard(puzzle, decision, { unlabelledFragments: true });
    assert.ok(validPuzzle(board), topic.t);
    assert.ok(board.pieces.length > board.slots.length, topic.t);
    assert.ok(board.pieces.every(piece => !/^(Afirmação(?: principal)?|Condição|Dado|Resultado|Evidência)\s*:/iu.test(piece.label)), topic.t);
    assert.equal(new Set(board.pieces.map(piece => normalize(piece.label))).size, board.pieces.length, topic.t);
    assert.match(board.instruction, /fragmentos/i);
    const orders = [0, .23, .51, .77, .95].map(draw => shufflePuzzlePieces(board.pieces, () => draw).map(piece => piece.id).join(','));
    assert.ok(new Set(orders).size > 2, topic.t);
  }
});

test('Ideia principal pede quatro de oito e a mesma evidência factual muda de função entre dois trechos', () => {
  const a = lg32MainIdeaBoard('a', main.links);
  const b = lg32MainIdeaBoard('b', main.links);
  assert.equal(a.puzzle.slots.length, 4);
  assert.equal(a.puzzle.pieces.length, 8);
  assert.deepEqual(a.puzzle.pieces, b.puzzle.pieces);
  assert.equal(a.passage.slice(0, a.passage.indexOf('As duas mudanças')), b.passage.slice(0, b.passage.indexOf('As duas mudanças')));
  const expected = board => Object.fromEntries(board.slots.map(slot => [slot.id, slot.expected]));
  const aKey = expected(a.puzzle), bKey = expected(b.puzzle);
  assert.equal(aKey.afirmacao, bKey.afirmacao);
  assert.equal(aKey.dado, bKey.dado);
  assert.notEqual(aKey.condicao, bKey.condicao);
  assert.notEqual(aKey.resultado, bKey.resultado);
  const dependencies = a.puzzle.slots.at(-1).dependsOn;
  assert.deepEqual(dependencies, ['afirmacao', 'condicao', 'dado']);
  const aFacts = Object.fromEntries(dependencies.map(id => [id, aKey[id]]));
  assert.equal(availablePuzzleSlot(a.puzzle, {}, 'resultado'), false);
  assert.equal(evaluatePuzzle(a.puzzle, aFacts).status, 'incomplete');
  assert.equal(a.puzzle.pieces.filter(piece => !Object.values(aFacts).includes(piece.id)).length, 5);
  assert.equal(evaluatePuzzle(a.puzzle, aKey).status, 'correct');
  assert.equal(evaluatePuzzle(b.puzzle, bKey).status, 'correct');
  const mixed = evaluatePuzzle(a.puzzle, { ...aKey, condicao: bKey.condicao });
  assert.equal(mixed.status, 'incorrect');
  assert.equal(mixed.correctCount, 2);
  assert.equal(mixed.checks.find(check => check.slotId === 'resultado').correct, false);
  const placed = placePiece(a.puzzle, aKey, 'condicao', bKey.condicao);
  assert.equal(placed.resultado, undefined);
});

test('Estrutura usa peças brutas sem perder a dependência da condição e do trecho de fecho', () => {
  const { puzzle, decision } = TOPIC_ASSEMBLIES[1];
  const board = buildScenarioBoard(puzzle, decision, { unlabelledFragments: true });
  const [condition, input] = board.connection.inputs;
  const { output } = board.connection;
  const base = { [condition]: condition + '-base', [input]: input + '-a' };
  const valid = placePiece(board, base, output, output + '-' + decision.routes.base.a.target);
  assert.equal(evaluateTopicDecision(decision, valid)?.correct, true);
  const edited = placePiece(board, valid, condition, condition + '-changed');
  assert.equal(edited[output], undefined);
  const mixed = placePiece(board, edited, output, output + '-' + decision.routes.base.a.target);
  assert.equal(evaluateTopicDecision(decision, mixed)?.correct, false);
});
