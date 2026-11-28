import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { URL } from 'node:url';
import { mechanismForKey } from '../src/lib/cebraspe-v1-taxonomy.js';
import { BRANCO, reduzirCtc } from '../kits-complemento/nexo-revisao-2026-11-28/modelo.js';
import { rccn } from '../kits-complemento/nexo-revisao-2026-11-28/pl-3-1.js';
import { fala } from '../kits-complemento/nexo-revisao-2026-11-28/rf-1-2.js';
import { ti } from '../kits-complemento/nexo-revisao-2026-11-28/ti-5-2.js';

const kits = [[rccn, 10, 10, 12], [fala, 19, 10, 11], [ti, 8, 8, 8]];
const enunciados = new Set();

for (const [kit, total, selecionados, praticas] of kits) {
  test(kit.topico + ' vincula a curadoria aos nós e às fontes do mapa original', () => {
    const path = new URL('../src/data/kits/' + kit.materia + '/' + kit.topico + '/mapa.json', import.meta.url);
    const mapa = JSON.parse(readFileSync(path, 'utf8'));
    assert.equal(mapa.topico, kit.topico);
    const oficiais = new Map(mapa.ramos.flatMap(ramo => ramo.f ?? []).map(no => [no.id, no]));
    assert.equal(oficiais.size, total);
    assert.equal(kit.nos.length, selecionados);
    assert.equal(new Set(kit.nos.map(no => no.id)).size, selecionados);
    assert.ok(kit.inicio.every(id => kit.nos.some(no => no.id === id)));
    assert.equal(kit.nos.reduce((soma, no) => soma + no.praticas.length, 0), praticas);
    for (const no of kit.nos) {
      assert.equal(no.referencia, oficiais.get(no.id).x.src);
      assert.equal(no.titulo, oficiais.get(no.id).t);
      assert.ok(no.explicacao.trim());
      if (no.instrumento !== 'ctc') assert.ok(no.visual.length >= 2);
      for (const [destino] of no.saidas ?? []) assert.ok(kit.nos.some(alvo => alvo.id === destino));
      for (const caso of no.praticas) {
        assert.equal(new Set(caso.opcoes).size, 3);
        assert.ok(caso.opcoes[caso.correta]);
        assert.ok(caso.explicacao.trim());
      }
      assert.deepEqual([no.d0.gabarito, no.d7.gabarito].sort(), ['C', 'E']);
      for (const item of [no.d0, no.d7]) {
        assert.ok(mechanismForKey(item.mecanismo, item.gabarito));
        assert.ok(item.explicacao.trim());
        assert.ok(!enunciados.has(item.enunciado));
        enunciados.add(item.enunciado);
      }
    }
  });
}

test('PL 3.1 liga as duas entradas a dez nós e mantém as solenidades em sobreposição com DC 8.2', () => {
  const visitados = new Set();
  function visitar(id) {
    if (visitados.has(id)) return;
    visitados.add(id);
    for (const [destino] of rccn.nos.find(no => no.id === id).saidas) visitar(destino);
  }
  rccn.inicio.forEach(visitar);
  assert.equal(visitados.size, 10);
  const artigos = rccn.nos.flatMap(({ artigos: [a, b] }) => Array.from({ length: b - a + 1 }, (_, i) => a + i));
  assert.deepEqual(artigos, Array.from({ length: 50 }, (_, i) => 22 + i));
  assert.deepEqual(rccn.sobreposicao.artigos, [53, 71]);
  assert.equal(rccn.sobreposicao.topico, 'dc-8-2');
  assert.ok(readFileSync(new URL('../' + rccn.sobreposicao.mapa, import.meta.url), 'utf8').length);
  assert.match(rccn.nos.find(no => no.id === 'r2.1').explicacao, /inauguração e a posse não têm esses oradores/);
});

test('CTC primeiro funde adjacentes, depois remove brancos e preserva repetições separadas', () => {
  const ctc = fala.nos.find(no => no.instrumento === 'ctc');
  assert.equal(reduzirCtc(ctc.exemplos[0]).texto, 'SESSÃO');
  assert.equal(reduzirCtc(ctc.exemplos[1]).texto, 'SESÃO');
  assert.deepEqual(reduzirCtc([BRANCO, BRANCO, 'M', BRANCO, 'M']),
    { fundidos: [BRANCO, 'M', BRANCO, 'M'], texto: 'MM' });
  assert.deepEqual(reduzirCtc([BRANCO, BRANCO]), { fundidos: [BRANCO], texto: '' });
  for (const pratica of ctc.praticas) assert.equal(reduzirCtc(pratica.quadros).texto, pratica.opcoes[pratica.correta]);
});
