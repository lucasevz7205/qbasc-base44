import test from 'node:test';
import assert from 'node:assert/strict';
import { modeloDaBancada, respostaInicial } from '../src/lib/nexo/kit-practice-engine.js';
import { kitPracticeBench } from '../src/lib/nexo/anatomy/kit-practice-bench.mjs';
import { TI11_PRACTICES } from '../src/lib/nexo/ti11-practices.js';
import { CP9_PRACTICES } from '../src/lib/nexo/cp9-practices.js';
import { CP10_PRACTICES } from '../src/lib/nexo/cp10-practices.js';

const KITS = [['word', TI11_PRACTICES], ['estado', CP9_PRACTICES], ['brasil', CP10_PRACTICES]];
const MODELOS = KITS.flatMap(([tema, praticas]) => praticas.flatMap(p => [p.treino, p.exemplo.modelo].map(modelo => ({ tema, modelo, titulo: p.title }))));
const desfazer = texto => texto.replace(/&quot;/g, '"').replace(/&amp;/g, '&').replace(/&lt;/g, '<').replace(/&gt;/g, '>');
const nomesNoSvg = svg => [...svg.matchAll(/kit-bench-nome"[^>]*>([^<]*)</g)].map(m => desfazer(m[1]));
const semEspaco = texto => texto.replace(/\s+/g, '');

test('todo nome de destino, controle e saída aparece inteiro na figura, sem corte', () => {
  for (const { tema, modelo, titulo } of MODELOS) {
    const bancada = modeloDaBancada(modelo, respostaInicial(modelo));
    const nomes = [...(bancada.destinos ?? []), ...(bancada.controles ?? []), ...(bancada.saidas ?? [])].map(parte => parte.label);
    const linhas = nomesNoSvg(kitPracticeBench(bancada, { tema }));
    assert.ok(!linhas.some(linha => linha.includes('…')), titulo + ': nome cortado');
    // As plaquinhas saem na ordem de profundidade, não na do modelo: confere nome a nome e o total.
    const tudo = semEspaco(linhas.join(''));
    for (const nome of nomes) assert.ok(tudo.includes(semEspaco(nome)), titulo + ': falta ' + nome);
    assert.equal(tudo.length, semEspaco(nomes.join('')).length, titulo);
  }
});

test('a letra das plaquinhas nunca fica abaixo do corpo mínimo', () => {
  for (const { tema, modelo, titulo } of MODELOS) {
    const svg = kitPracticeBench(modeloDaBancada(modelo, respostaInicial(modelo)), { tema });
    for (const [, corpo] of svg.matchAll(/kit-bench-nome"[^>]*font-size="([\d.]+)"/g)) assert.ok(Number(corpo) >= 3.4, titulo + ': corpo ' + corpo);
  }
});

test('o enquadramento é justo: largura fixa e altura que sai do desenho', () => {
  for (const { tema, modelo, titulo } of MODELOS) {
    const svg = kitPracticeBench(modeloDaBancada(modelo, respostaInicial(modelo)), { tema });
    const [, largura, altura] = svg.match(/viewBox="0 0 (\d+) (\d+)"/);
    assert.equal(Number(largura), 520, titulo);
    assert.ok(Number(altura) >= 150 && Number(altura) <= 440, titulo + ': altura ' + altura);
  }
});

test('em simular, cada saída acesa acende a lâmpada da própria plaquinha', () => {
  for (const { tema, modelo, titulo } of MODELOS.filter(m => m.modelo.mecanica === 'simular')) {
    const bancada = modeloDaBancada(modelo, respostaInicial(modelo));
    const svg = kitPracticeBench(bancada, { tema });
    const acesas = (svg.match(/kit-bench-lampada--on/g) || []).length;
    // Cada lâmpada acesa traz a classe base e a classe --on: desconta uma ocorrência por acesa.
    assert.equal((svg.match(/kit-bench-lampada/g) || []).length - acesas, bancada.saidas.length, titulo);
    assert.equal(acesas, bancada.saidas.filter(saida => saida.acesa).length, titulo);
  }
});
