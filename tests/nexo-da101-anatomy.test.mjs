import assert from 'node:assert/strict';
import test from 'node:test';
import { casos, corrigir, destinos, modelos, montarRodada } from '../src/lib/nexo/da101-anatomy.js';

test('DA 10.1: contrasta fato decisivo e resultado, sem usar o exemplo na rodada', () => {
  assert.deepEqual(modelos.map(modelo => modelo.escolhas.map(item => item.classe)), [
    ['inexigibilidade', 'insuficiente'], ['dispensa', 'insuficiente'],
  ]);
  assert.ok(casos.every(caso => !modelos.some(modelo => caso.contexto.includes(modelo.nome))));
  const ronda = montarRodada(() => 0);
  assert.deepEqual(ronda.map(caso => caso.id).sort(), casos.map(caso => caso.id).sort());
  assert.notDeepEqual(ronda, casos);
  assert.equal(new Set(casos.map(caso => caso.id)).size, 6);
  for (const classe of Object.keys(destinos)) assert.equal(casos.filter(caso => caso.classe === classe).length, 2);
  assert.deepEqual(casos.map(caso => caso.chave).sort(), [0, 0, 1, 1, 2, 2]);
});

test('DA 10.1: avalia enquadramento e indício de forma independente', () => {
  for (const caso of casos) {
    assert.equal(caso.indicios.length, 3);
    assert.match(caso.artigo, /Art\. 7[45]/);
    assert.equal(corrigir(caso, caso.classe, null), null);
    assert.equal(corrigir(caso, 'inventado', caso.chave), null);
    assert.equal(corrigir(caso, caso.classe, 3), null);
    assert.deepEqual(corrigir(caso, caso.classe, caso.chave), { destino: true, indicio: true });
    assert.deepEqual(corrigir(caso, caso.classe, (caso.chave + 1) % 3), { destino: true, indicio: false });
    const outra = Object.keys(destinos).find(classe => classe !== caso.classe);
    assert.deepEqual(corrigir(caso, outra, caso.chave), { destino: false, indicio: true });
  }
});
