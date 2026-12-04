import test from 'node:test';
import assert from 'node:assert/strict';
import fs from 'node:fs';
import { ensureTrayOrder, trayOrderIssue } from '../src/lib/nexo/association-puzzle.js';
const mk=(n,extra=0)=>({id:'t'+n,pieces:Array.from({length:n+extra},(_,i)=>({id:'p'+i,label:'p'+i})),slots:Array.from({length:n},(_,i)=>({id:'s'+i,label:'s'+i,expected:'p'+i,explanation:'x'}))});
test('ordem natural, ciclo e inverso são recusados',()=>{
  const p=mk(5);
  assert.equal(trayOrderIssue(p,p.pieces),'identidade');
  assert.equal(trayOrderIssue(p,[...p.pieces.slice(1),p.pieces[0]]),'ciclo');
  assert.equal(trayOrderIssue(p,[...p.pieces].reverse()),'inverso');
  assert.equal(trayOrderIssue(p,['p0','p1','p3','p2','p4'].map(id=>({id}))),'pares na posição natural');
  assert.equal(trayOrderIssue(p,['p1','p3','p0','p4','p2'].map(id=>({id}))),null);
});
test('ensureTrayOrder corrige qualquer tamanho de 2 a 8, com e sem peças extras, de modo estável',()=>{
  for(let n=2;n<=8;n+=1)for(const extra of [0,1,2]){
    const p=mk(n,extra);
    const out=ensureTrayOrder(p,p.pieces);
    assert.equal(trayOrderIssue(p,out),null,`n=${n} extra=${extra}`);
    assert.deepEqual(ensureTrayOrder(p,p.pieces).map(x=>x.id),out.map(x=>x.id));
    assert.equal(out.length,p.pieces.length);
    assert.equal(new Set(out.map(x=>x.id)).size,p.pieces.length);
  }
});
test('ordem já aceitável é preservada',()=>{
  const p=mk(5);
  const ok=['p1','p3','p0','p4','p2'].map(id=>({id}));
  assert.equal(ensureTrayOrder(p,ok),ok);
});
test('em n=3 aceita transposição (um par fixo) e recusa a identidade',()=>{
  const p=mk(3);
  assert.equal(trayOrderIssue(p,p.pieces),'identidade');
  assert.equal(trayOrderIssue(p,['p1','p0','p2'].map(id=>({id}))),null);
});
