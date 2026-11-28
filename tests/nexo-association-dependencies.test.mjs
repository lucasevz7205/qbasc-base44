import test from 'node:test';
import assert from 'node:assert/strict';
import { availablePuzzleSlot, evaluatePuzzle, placePiece, validPuzzle } from '../src/lib/nexo/association-puzzle.js';
const board={
  pieces:['first','second','third','other'].map(id=>({id,label:id})),
  slots:[['a','first'],['b','second'],['result','third']].map(([id,expected])=>({id,label:id,expected,explanation:id})),
};
board.slots[2].dependsOn=['a','b'];
test('a conclusão exige as duas peças e fica inválida se uma evidência for trocada',()=>{
  assert.equal(availablePuzzleSlot(board,{a:'first'},'result'),false);
  assert.deepEqual(placePiece(board,{},'result','third'),{});
  const all={a:'first',b:'second',result:'third'};
  assert.equal(evaluatePuzzle(board,all).status,'correct');
  const replaced=placePiece(board,all,'a','other');
  assert.deepEqual(replaced,{a:'other',b:'second'});
  const guessed=placePiece(board,replaced,'result','third');
  assert.equal(evaluatePuzzle(board,guessed).checks.find(c=>c.slotId==='result').correct,false);
});
test('vínculos a si próprio e ciclos são rejeitados',()=>{
  let invalid=JSON.parse(JSON.stringify(board)); invalid.slots[2].dependsOn=['a','result']; assert.equal(validPuzzle(invalid),false);
  invalid=JSON.parse(JSON.stringify(board)); invalid.slots[0].dependsOn=['b','result']; assert.equal(validPuzzle(invalid),false);
});
