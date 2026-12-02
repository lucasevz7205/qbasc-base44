import test from 'node:test';
import assert from 'node:assert/strict';
import { modeloDaBancada, respostaInicial, siglasDo } from '../src/lib/nexo/kit-practice-engine.js';
import { kitPracticeBench } from '../src/lib/nexo/anatomy/kit-practice-bench.mjs';
import { TI11_PRACTICES } from '../src/lib/nexo/ti11-practices.js';
import { CP9_PRACTICES } from '../src/lib/nexo/cp9-practices.js';
import { CP10_PRACTICES } from '../src/lib/nexo/cp10-practices.js';

const PRATICAS = [...TI11_PRACTICES, ...CP9_PRACTICES, ...CP10_PRACTICES];
const comFichas = PRATICAS.filter(p => p.treino.mecanica !== 'simular');
const letrasNoSvg = svg => [...svg.matchAll(/kit-bench-sigla"[^>]*>([^<]+)</g)].map(m => m[1]).sort().join('');

test('cada ficha ou etapa tem uma letra única', () => {
  for (const pratica of comFichas) {
    for (const modelo of [pratica.treino, pratica.exemplo.modelo].filter(m => m.mecanica !== 'simular')) {
      const siglas = [...siglasDo(modelo).values()];
      const total = modelo.mecanica === 'ordenar' ? modelo.etapas.length : modelo.itens.length;
      assert.equal(siglas.length, total, pratica.title);
      assert.equal(new Set(siglas).size, total, pratica.title);
    }
  }
});

test('em ordenar, a letra segue a ordem inicial e não a do gabarito', () => {
  for (const pratica of comFichas.filter(p => p.treino.mecanica === 'ordenar')) {
    const modelo = pratica.treino;
    const siglas = siglasDo(modelo);
    assert.equal(modelo.ordemInicial.map(id => siglas.get(id)).join(''), 'ABCDEFGH'.slice(0, modelo.ordemInicial.length), pratica.title);
    assert.notEqual(modelo.ordemCorreta.map(id => siglas.get(id)).join(''), 'ABCDEFGH'.slice(0, modelo.ordemCorreta.length), pratica.title);
  }
});

test('a figura mostra a letra de toda ficha, colocada ou não', () => {
  for (const pratica of comFichas) {
    const modelo = pratica.treino;
    const esperado = [...siglasDo(modelo).values()].sort().join('');
    const inicial = respostaInicial(modelo);
    assert.equal(letrasNoSvg(kitPracticeBench(modeloDaBancada(modelo, inicial), { tema: 'estado' })), esperado, pratica.title + ' (início)');
    if (Array.isArray(inicial)) continue;
    // Todas as fichas no primeiro destino: a grade passa a uma segunda camada sem perder letra.
    const destino = (modelo.categorias ?? modelo.lados ?? modelo.alvos)[0].value;
    const cheia = Object.fromEntries(modelo.itens.map(item => [item.id, destino]));
    assert.equal(letrasNoSvg(kitPracticeBench(modeloDaBancada(modelo, cheia), { tema: 'estado' })), esperado, pratica.title + ' (tudo num destino)');
  }
});
