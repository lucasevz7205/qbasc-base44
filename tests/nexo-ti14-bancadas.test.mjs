import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ti14FilesBench, ti14OrderBench, ti14ResourcesBench, ti14SyncBench } from '../src/lib/nexo/anatomy/ti14-bancadas.mjs';

const acesas = svg => (svg.match(/ti14-lampada--on/g) || []).length;

test('r2 arquivos: acesas = arquivos mantidos no dispositivo + rede disponível', () => {
  const arquivos = [{ id: 'A', estado: 'sempre' }, { id: 'B', estado: 'online' }, { id: 'C', estado: 'sempre' }];
  assert.equal(acesas(ti14FilesBench({ arquivos, rede: true })), 3);
  assert.equal(acesas(ti14FilesBench({ arquivos, rede: false })), 2);
  assert.equal(acesas(ti14FilesBench({ arquivos: [{ id: 'A', estado: 'online' }], rede: false })), 0);
});

test('r3 sincronização: cada arquivo acende os trilhos onde o efeito da ação o deixa', () => {
  // liberar: só nuvem (1); excluir: nenhum (0); nada: local e nuvem (2)
  const arquivos = [{ id: 'A', acao: 'liberar' }, { id: 'B', acao: 'excluir' }, { id: 'C', acao: 'nada' }];
  assert.equal(acesas(ti14SyncBench({ arquivos })), 3);
  assert.equal(acesas(ti14SyncBench({ arquivos: [] })), 0);
});

test('r4 recursos: acende cada recurso escolhido uma vez, ignorando valores inválidos', () => {
  assert.equal(acesas(ti14ResourcesBench({ escolhas: { a: 'lixeira', b: 'lixeira', c: 'limites' } })), 2);
  assert.equal(acesas(ti14ResourcesBench({ escolhas: { exemplo: 'historico' } })), 1);
  assert.equal(acesas(ti14ResourcesBench({ escolhas: { a: 'inexistente' } })), 0);
  assert.equal(acesas(ti14ResourcesBench({})), 0);
});

test('r5 ordem: acende as primeiras posições ativas', () => {
  const ordem = ['local', 'compativel', 'permissao', 'abrir'];
  assert.equal(acesas(ti14OrderBench({ ordem, ativas: 2 })), 2);
  assert.equal(acesas(ti14OrderBench({ ordem, ativas: 0 })), 0);
  assert.equal(acesas(ti14OrderBench({ ordem })), 4);
});

test('as bancadas são puras e rotuladas como figura acessível', () => {
  const args = { arquivos: [{ id: 'A', estado: 'sempre' }], rede: true };
  assert.equal(ti14FilesBench(args), ti14FilesBench(args));
  assert.match(ti14FilesBench(args), /role="img"/);
  assert.match(ti14OrderBench({ ordem: ['a', 'b'] }), /aria-label="Bancada de ordem: 2 de 2 etapa\(s\) ativa\(s\)"/);
});
