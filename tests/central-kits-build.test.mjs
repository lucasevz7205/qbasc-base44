import { execFileSync } from 'node:child_process';
import { readFileSync } from 'node:fs';
import { execPath } from 'node:process';
import test from 'node:test';
import { URL, fileURLToPath } from 'node:url';

test('o bundle carrega o kit da Central sem injeção de módulos', () => {
  // (09/12) da-10-1 saiu da central a pedido do Lucas; o teste passou a usar o da-8-1.
  const chapter = 'da-8-1';
  const dir = 'da/da-8-1';
  const kit = (name) => JSON.parse(readFileSync(new URL(`../src/data/kits/${dir}/${name}.json`, import.meta.url), 'utf8'));
  const countNodes = (nodes) => nodes.reduce((total, node) => total + 1 + countNodes(node.f ?? []), 0);
  const activeCards = kit('cartoes').filter(card => !card.arquivadoPorDivisao && !card.arquivadoPorDuplicacao);
  // (auditoria 09/12) itens com arquivadoPorAuditoria saem do banco (qb-real-model.js), como os cartões arquivados.
  const activeItems = kit('itens').filter(item => !item.arquivadoPorAuditoria);
  const counts = [countNodes(kit('mapa').ramos), activeCards.length, activeItems.length];
  const check = fileURLToPath(new URL('./check-central-kit-build.mjs', import.meta.url));
  execFileSync(execPath, [check, chapter, dir, ...counts.map(String)]);
});
