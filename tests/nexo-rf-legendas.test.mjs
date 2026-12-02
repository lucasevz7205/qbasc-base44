import test from 'node:test';
import assert from 'node:assert/strict';
import { RF15 } from '../src/lib/nexo/rf15-practices.js';
import { RF16 } from '../src/lib/nexo/rf16-practices.js';
import { RF17 } from '../src/lib/nexo/rf17-practices.js';
import { legendaRf15 } from '../src/lib/nexo/anatomy/rf15-legenda.mjs';
import { legendaRf16 } from '../src/lib/nexo/anatomy/rf16-legenda.mjs';
import { legendaRf17 } from '../src/lib/nexo/anatomy/rf17-legenda.mjs';
import { rf16Bench } from '../src/lib/nexo/anatomy/rf16-bench.mjs';
import { rf17Bench } from '../src/lib/nexo/anatomy/rf17-bench.mjs';

const KITS = [['RF 1.5', RF15, legendaRf15], ['RF 1.6', RF16, legendaRf16], ['RF 1.7', RF17, legendaRf17]];
const texto = legenda => legenda.map(l => l.texto).join('|');

// Todas as combinações de decisões de um bloco (inclui "sem decisão" em cada uma).
function combinacoes(decisoes = []) {
  return decisoes.reduce((lista, d) => lista.flatMap(base => [base, ...d.options.map(o => ({ ...base, [d.id]: o.value }))]), [{}]);
}

test('toda legenda do RF cabe na tela: até 6 linhas de até 60 caracteres, em qualquer estado', () => {
  for (const [nome, kit, legenda] of KITS) {
    for (const pratica of kit.practices) {
      for (const modo of ['exemplo', 'treino']) {
        const bloco = pratica[modo];
        const estados = [
          ...combinacoes(bloco.decisoes).map(ajustes => ({ ajustes })),
          ...[0, 1, 2, 3, 4].map(ativas => ({ ativas })),
          ...(bloco.ordemInicial?.length ? [{ ordem: bloco.ordemInicial }, { ordem: [...bloco.ordemInicial].reverse() }] : []),
        ];
        for (const estado of estados) {
          const linhas = legenda(pratica, { modo, ...estado });
          const onde = nome + ' ' + pratica.title + ' ' + modo + ' ' + JSON.stringify(estado);
          assert.ok(linhas.length >= 1 && linhas.length <= 6, onde + ': ' + linhas.length + ' linhas');
          for (const linha of linhas) assert.ok(linha.texto.length > 0 && linha.texto.length <= 60, onde + ': «' + linha.texto + '»');
        }
      }
    }
  }
});

test('no RF 1.6 e 1.7 cada decisão do treino muda a legenda', () => {
  for (const [nome, kit, legenda] of KITS.slice(1)) {
    for (const pratica of kit.practices) {
      const treino = pratica.treino;
      if (treino.ordemInicial?.length) {
        assert.notEqual(texto(legenda(pratica, { ordem: treino.ordemInicial })), texto(legenda(pratica, { ordem: [...treino.ordemInicial].reverse() })), nome + ' ' + pratica.title);
        continue;
      }
      for (const d of treino.decisoes) {
        const vistos = new Set(d.options.map(o => texto(legenda(pratica, { ajustes: { [d.id]: o.value } }))));
        vistos.add(texto(legenda(pratica, {})));
        assert.equal(vistos.size, d.options.length + 1, nome + ' ' + pratica.title + ' · ' + d.id);
      }
    }
  }
});

test('a legenda do RF 1.6 e 1.7 aparece no SVG e é determinística', () => {
  for (const [, kit, legenda, ] of KITS.slice(1)) {
    const bench = kit === RF16 ? rf16Bench : rf17Bench;
    for (const pratica of kit.practices) {
      const svg = bench(pratica, { modo: 'treino' });
      assert.equal(svg, bench(pratica, { modo: 'treino' }));
      const primeira = legenda(pratica, { modo: 'treino' })[0].texto.replace(/&/g, '&amp;').replace(/</g, '&lt;');
      assert.ok(svg.includes(primeira.slice(0, 12)), pratica.title);
    }
  }
});
