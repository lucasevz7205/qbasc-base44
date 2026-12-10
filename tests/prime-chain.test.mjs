import assert from 'node:assert/strict';
import test from 'node:test';
import { primeChain } from '../src/lib/prime-chain.js';

const nodes = [
  { id: 'cp6' },
  { id: 'r4', parent: 'cp6' },
  { id: 'r4.2', parent: 'r4' },
  { id: 'r4.2.1', parent: 'r4.2' },
  { id: 'r4.2.1.3', parent: 'r4.2.1' },
];
const concepts = {
  cp6: { prime: 'partido' },
  r4: { prime: 'modelos' },
  'r4.2': { prime: 'pega-tudo' },
  'r4.2.1': { prime: '' },
  'r4.2.1.3': { prime: 'reforço' },
};

test('liga a prime de cada ascendente à sua ligação até o núcleo', () => {
  assert.deepEqual(primeChain(nodes, 'r4.2.1.3', concepts), [
    { nodeId: 'r4.2', parentId: 'r4', prime: 'pega-tudo' },
    { nodeId: 'r4', parentId: 'cp6', prime: 'modelos' },
  ]);
});

test('não repete a prime do nó aberto nem usa a da raiz', () => {
  const chain = primeChain(nodes, 'r4.2.1.3', concepts);
  assert.ok(!chain.some(c => c.nodeId === 'r4.2.1.3' || c.nodeId === 'cp6'));
});

test('raiz, ramo de 1º nível e nó desconhecido não têm cadeia', () => {
  assert.deepEqual(primeChain(nodes, 'cp6', concepts), []);
  assert.deepEqual(primeChain(nodes, 'r4', concepts), []);
  assert.deepEqual(primeChain(nodes, 'x', concepts), []);
});

test('resiste a ciclo nos pais', () => {
  const loop = [{ id: 'a', parent: 'b' }, { id: 'b', parent: 'a' }, { id: 'c', parent: 'a' }];
  assert.ok(primeChain(loop, 'c', { a: { prime: 'x' }, b: { prime: 'y' } }).length <= 2);
});

test('ramos abertos na sessão entram na cadeia, sem repetir o caminho nem o nó aberto', () => {
  const more = [...nodes, { id: 'r2', parent: 'cp6' }, { id: 'r2.1', parent: 'r2' }];
  const c = { ...concepts, r2: { prime: 'origem' }, 'r2.1': { prime: 'interna' } };
  const chain = primeChain(more, 'r4.2.1.3', c, ['r2.1', 'r4', 'r4.2.1.3', 'cp6', 'nada']);
  assert.deepEqual(chain.map(x => x.prime), ['pega-tudo', 'modelos', 'interna']);
});

test('rememberOpened guarda por mapa, sem duplicar', async () => {
  const { readOpened, rememberOpened } = await import('../src/lib/prime-chain.js');
  const mem = new Map();
  const storage = { getItem: k => mem.get(k) ?? null, setItem: (k, v) => mem.set(k, v) };
  rememberOpened('m1', 'a', storage);
  rememberOpened('m1', 'a', storage);
  rememberOpened('m1', 'b', storage);
  rememberOpened('m2', 'z', storage);
  assert.deepEqual(readOpened('m1', storage), ['a', 'b']);
  assert.deepEqual(readOpened('m2', storage), ['z']);
  assert.deepEqual(readOpened('m3', storage), []);
  assert.deepEqual(readOpened('m1', { getItem: () => '{quebrado' }), []);
});
