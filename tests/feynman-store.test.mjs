import assert from 'node:assert/strict';
import test from 'node:test';
import { createFeynmanStore } from '../src/lib/feynman-store.js';

const memory = () => {
  const data = new Map();
  return { getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, value) };
};

test('rascunho e diagnóstico ficam por conta e por recorte', () => {
  const store = createFeynmanStore(memory);
  const storage = memory();
  const local = createFeynmanStore(() => storage);
  local.write('u1', 'cp-4|n1|exam', { text: 'Minha explicação', fb: { clarityScore: 70 } });
  assert.deepEqual(local.read('u1', 'cp-4|n1|exam'), { text: 'Minha explicação', fb: { clarityScore: 70 } });
  assert.equal(local.read('u2', 'cp-4|n1|exam'), null);
  assert.equal(local.read('u1', 'cp-4|n1|child'), null);
  assert.equal(store.read(null, 'x'), null);
});

test('texto vazio sem diagnóstico apaga o recorte e o armazenamento quebrado não derruba a tela', () => {
  const storage = memory();
  const local = createFeynmanStore(() => storage);
  local.write('u1', 'k', { text: 'abc', fb: null });
  local.write('u1', 'k', { text: '   ', fb: null });
  assert.equal(local.read('u1', 'k'), null);
  const broken = createFeynmanStore(() => { throw new Error('bloqueado'); });
  assert.doesNotThrow(() => broken.write('u1', 'k', { text: 'abc' }));
  assert.equal(broken.read('u1', 'k'), null);
});

test('guarda no máximo 150 recortes, descartando os mais antigos', () => {
  const storage = memory();
  const local = createFeynmanStore(() => storage);
  const realNow = Date.now;
  let clock = 1_000_000;
  Date.now = () => ++clock;
  try { for (let i = 0; i < 160; i++) local.write('u1', 'k' + i, { text: 'texto ' + i }); } finally { Date.now = realNow; }
  assert.equal(local.read('u1', 'k159').text, 'texto 159');
  assert.equal(local.read('u1', 'k0'), null);
});
