import test from 'node:test';
import assert from 'node:assert/strict';
import { LP2_REVISION_ACTIVITIES } from '../src/lib/nexo/lp-2-revision.js';
import { lp2AttemptReview } from '../src/lib/nexo/lp-2-feedback.js';
import { evaluatePuzzle, placePiece, removePuzzlePiece } from '../src/lib/nexo/association-puzzle.js';

const boardById = id => LP2_REVISION_ACTIVITIES.find(entry => entry.revision.association.id === id).revision.association;
const solved = board => Object.fromEntries(board.slots.map(slot => [slot.id, slot.expected]));

test('LP 2 revela as duas dimensões com citações literais do trecho realmente encaixado', () => {
  for (const board of ['lp-2-r1','lp-2-r2'].map(boardById)) {
    assert.deepEqual(lp2AttemptReview(board, null), []);
    const review = lp2AttemptReview(board, evaluatePuzzle(board, solved(board)));
    assert.equal(review.length, 4);
    for (const entry of review) {
      assert.equal(entry.correct, true);
      assert.equal(entry.criteria.length, 2);
      assert.ok(entry.criteria.every(rule => entry.text.includes(rule.quote)));
    }
  }
  const board = boardById('lp-2-r1');
  const mixed = { ...solved(board), 'quadro-0': 'texto-1', 'quadro-1': 'texto-0' };
  const [manual, recipe] = lp2AttemptReview(board, evaluatePuzzle(board, mixed));
  assert.equal(manual.correct, false);
  assert.deepEqual(manual.same, ['Tipo textual']);
  assert.equal(manual.classification, 'Manual · injunção');
  assert.equal(recipe.classification, 'Receita culinária · injunção');
});

test('narrador e forma de fala são eixos independentes com 4/4, 2/4 e 0/4 por ID', () => {
  const board = boardById('lp-2-r2');
  const cases = [
    [[0,1,2,3],4], [[1,0,2,3],2], [[2,3,0,1],0],
  ];
  for (const [order, total] of cases) {
    let attempt = {};
    for (const [index, piece] of order.entries()) attempt = placePiece(board, attempt, 'quadro-' + index, 'texto-' + piece);
    const result = evaluatePuzzle(board, attempt);
    assert.equal(result.correctCount, total);
    if(total===2) {
      const [first] = lp2AttemptReview(board, result);
      assert.deepEqual(first.same, ['Foco narrativo']);
      assert.equal(first.classification, 'Narrador personagem · discurso indireto');
    }
    if(total===0) {
      const [first] = lp2AttemptReview(board, result);
      assert.deepEqual(first.same, ['Forma da fala']);
      assert.equal(first.classification, 'Foco observador no trecho · discurso direto');
    }
  }
});

test('retirar por identidade preserva peças com texto igual e invalida conclusão dependente', () => {
  const puzzle = {
    pieces: [{id:'a',label:'Igual'},{id:'b',label:'Igual'},{id:'r',label:'Resultado'}],
    slots: [{id:'p1',label:'P1',expected:'a',explanation:'A'},
      {id:'p2',label:'P2',expected:'b',explanation:'B'},
      {id:'conclusion',label:'Conclusão',expected:'r',explanation:'R',dependsOn:['p1','p2']}],
  };
  const placements = {p1:'a',p2:'b',conclusion:'r'};
  assert.deepEqual(removePuzzlePiece(puzzle, placements, 'p1'), {p2:'b'});
  assert.deepEqual(removePuzzlePiece(puzzle, placements, 'conclusion'), {p1:'a',p2:'b'});
  assert.equal(evaluatePuzzle(puzzle,placements).status,'correct');
});
