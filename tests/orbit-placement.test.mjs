import test from 'node:test';
import assert from 'node:assert/strict';
import { placeKeys, collides, isVerticalBranch } from '../src/components/qb/mindmap/orbit-placement.js';

test('rótulo sai de cima do texto da ideia-chave', () => {
  // ideia-chave vertical descendo em x=600, de y=100 a y=520 (como no print do Lucas)
  const prime = [];
  for (let y = 100; y <= 520; y += 9) prime.push({ x: 610, y, r: 22 });
  const key = { id: 'Oliveira Vianna', x: 598, y: 552, w: 234, h: 54, away: -1 };
  const placed = placeKeys([key], prime);
  const p = placed['Oliveira Vianna'];
  assert.ok(!collides({ ...p, w: key.w, h: key.h }, prime));
  assert.ok(Math.abs(p.y - key.y) < 1, 'desliza na própria faixa antes de subir');
});

test('rótulos não se sobrepõem entre si nem ao nó', () => {
  const node = { x: 600, y: 670, w: 366, h: 112 };
  const keys = [
    { id: 'a', x: 600, y: 590, w: 160, h: 30, away: -1 },
    { id: 'b', x: 600, y: 590, w: 160, h: 30, away: -1 },
  ];
  const placed = placeKeys(keys, [node]);
  const ra = { ...placed.a, w: 160, h: 30 };
  const rb = { ...placed.b, w: 160, h: 30 };
  assert.ok(!collides(ra, [node]) && !collides(rb, [node]));
  assert.ok(!collides(ra, [rb]));
});

test('posição arrastada pelo usuário é mantida', () => {
  const placed = placeKeys([{ id: 'x', x: 10, y: 10, w: 100, h: 30, manual: true }], [{ x: 10, y: 10, w: 400, h: 400 }]);
  assert.deepEqual(placed.x, { x: 10, y: 10 });
});

test('ramo vertical deixa a ideia-chave na horizontal', () => {
  assert.equal(isVerticalBranch({ x: 600, y: 0 }, { x: 604, y: 600 }), true);
  assert.equal(isVerticalBranch({ x: 0, y: 0 }, { x: 400, y: 300 }), false);
});
