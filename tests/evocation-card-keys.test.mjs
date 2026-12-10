import fs from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
import { URL } from 'node:url';

// O cartão de evocação e o bloco "Fontes" são irmãos no painel do nó e ambos mudam com o nó.
// Com a mesma chave (o id do nó), o React em produção deixa o cartão antigo na tela: o campo
// "O que você lembra?" do nó anterior fica por cima, travado, com a resposta antiga.
const read = p => fs.readFileSync(new URL('../' + p, import.meta.url), 'utf8');

test('cartão de evocação e Fontes usam chaves distintas no painel do nó', () => {
  const panel = read('src/components/qb/mindmap/ConceptPanel.jsx');
  const view = read('src/components/qb/screens/MindMapView.jsx');
  assert.match(panel, /<details key=\{`fontes:\$\{nodeId\}`\}>/);
  assert.match(view, /<EvocationCard key=\{`evocar:\$\{node\.id\}`\}/);
  assert.doesNotMatch(panel, /<details key=\{nodeId\}>/);
  assert.doesNotMatch(view, /<EvocationCard key=\{node\.id\}/);
});
