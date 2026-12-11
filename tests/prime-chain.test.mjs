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

test('a mesma ideia-chave aparece uma vez só (maiúscula, acento e artigo não contam)', () => {
  const ns = [{ id: 'r' }, { id: 'm', parent: 'r' }, { id: 'm.0', parent: 'm' }, { id: 'm.1', parent: 'm' }, { id: 'm.2', parent: 'm' }, { id: 'm.3', parent: 'm' }];
  const cs = {
    m: { prime: 'a pessoa é objeto indireto' },
    'm.0': { prime: 'a pessoa é objeto indireto' },
    'm.1': { prime: 'pessoa é objeto indireto' },
    'm.2': { prime: 'A pessoa é objeto indireto' },
    'm.3': { prime: 'Verbos de permanência pedem “em”' },
  };
  const chain = primeChain(ns, 'm.3', cs, ['m.0', 'm.1', 'm.2']);
  assert.deepEqual(chain.map(x => x.nodeId), ['m']);
});

test('a prime do nó aberto esconde a igual do ascendente', () => {
  const ns = [{ id: 'r' }, { id: 'a', parent: 'r' }, { id: 'a.0', parent: 'a' }];
  const cs = { a: { prime: 'com o núcleo do sujeito' }, 'a.0': { prime: 'Com o núcleo do sujeito' } };
  assert.deepEqual(primeChain(ns, 'a.0', cs), []);
});

test('primeOf usa a ideia-chave escolhida pelo estudante', async () => {
  const { primeKey } = await import('../src/lib/prime-chain.js');
  assert.equal(primeKey('A pessoa é objeto indireto.'), primeKey('pessoa e objeto indireto'));
  const ns = [{ id: 'r' }, { id: 'a', parent: 'r' }, { id: 'a.0', parent: 'a' }];
  const cs = { a: { prime: 'x' }, 'a.0': { prime: 'y' } };
  const chain = primeChain(ns, 'a.0', cs, [], { primeOf: n => (n.id === 'a' ? 'minha' : cs[n.id]?.prime), focusPrime: 'y' });
  assert.deepEqual(chain, [{ nodeId: 'a', parentId: 'r', prime: 'minha' }]);
});
