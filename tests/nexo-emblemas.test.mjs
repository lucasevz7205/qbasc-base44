import test from 'node:test';
import assert from 'node:assert/strict';
import { modeloDaBancada, respostaInicial } from '../src/lib/nexo/kit-practice-engine.js';
import { kitPracticeBench } from '../src/lib/nexo/anatomy/kit-practice-bench.mjs';
import { EMBLEMAS, EMBLEMAS_POR_TEMA, emblemaDe } from '../src/lib/nexo/anatomy/kit-emblemas.mjs';
import { CP9_PRACTICES } from '../src/lib/nexo/cp9-practices.js';
import { CP10_PRACTICES } from '../src/lib/nexo/cp10-practices.js';

const KITS = [['estado', CP9_PRACTICES], ['brasil', CP10_PRACTICES]];
const MODELOS = KITS.flatMap(([tema, praticas]) => praticas.flatMap(p => [
  { tema, modelo: p.treino, titulo: p.title + ' (treino)' },
  { tema, modelo: p.exemplo.modelo, titulo: p.title + ' (exemplo)' },
]));
// Chaves que recebem emblema: destinos, etapas ou saídas, conforme a mecânica.
const chavesDe = modelo => {
  if (modelo.mecanica === 'ordenar') return modelo.etapas.map(etapa => etapa.id);
  if (modelo.mecanica === 'simular') return modelo.saidas.map(saida => saida.id);
  return (modelo.categorias ?? modelo.lados ?? modelo.alvos).map(destino => destino.value);
};
const figura = (tema, modelo, resposta, opcoes) => kitPracticeBench(modeloDaBancada(modelo, resposta, opcoes), { tema });
const emblemasNoSvg = svg => [...svg.matchAll(/data-emblema="([^"]+)"/g)].map(m => m[1]);
const certa = modelo => Object.fromEntries(modelo.itens.map(item => [item.id, item.expected]));
const errada = modelo => {
  const destinos = (modelo.categorias ?? modelo.lados ?? modelo.alvos).map(destino => destino.value);
  return Object.fromEntries(modelo.itens.map(item => [item.id, destinos[(destinos.indexOf(item.expected) + 1) % destinos.length]]));
};

test('todo destino, etapa e saída do CP 9 e do CP 10 tem um objeto do assunto', () => {
  for (const { tema, modelo, titulo } of MODELOS) {
    for (const chave of chavesDe(modelo)) {
      assert.ok(chave in EMBLEMAS_POR_TEMA[tema], `${titulo}: sem emblema para ${chave}`);
      assert.ok(EMBLEMAS.includes(emblemaDe(tema, chave)), `${titulo}: ${chave} aponta para um emblema que não existe`);
    }
  }
});

test('os objetos de uma mesma prática são todos diferentes', () => {
  for (const { tema, modelo, titulo } of MODELOS) {
    const nomes = chavesDe(modelo).map(chave => emblemaDe(tema, chave));
    assert.equal(new Set(nomes).size, nomes.length, `${titulo}: ${nomes.join(', ')}`);
  }
});

test('a figura traz um objeto para cada peça da mecânica', () => {
  for (const { tema, modelo, titulo } of MODELOS) {
    const svg = figura(tema, modelo, respostaInicial(modelo));
    assert.equal(emblemasNoSvg(svg).length, chavesDe(modelo).length, titulo);
    assert.match(svg, new RegExp(`data-cena="${tema}"`), titulo);
  }
});

test('os objetos não dependem do gabarito: as respostas só mudam a cor, não o conjunto', () => {
  for (const { tema, modelo, titulo } of MODELOS.filter(m => ['classificar', 'comparar', 'associar'].includes(m.modelo.mecanica))) {
    const nomes = svg => emblemasNoSvg(svg).sort().join();
    const base = nomes(figura(tema, modelo, respostaInicial(modelo)));
    assert.equal(nomes(figura(tema, modelo, certa(modelo))), base, titulo);
    assert.equal(nomes(figura(tema, modelo, errada(modelo))), base, titulo);
  }
});

test('em ordenar, cada objeto acompanha a sua etapa quando ela muda de posição', () => {
  for (const { tema, modelo, titulo } of MODELOS.filter(m => m.modelo.mecanica === 'ordenar')) {
    const inicial = figura(tema, modelo, modelo.ordemInicial);
    const correta = figura(tema, modelo, modelo.ordemCorreta);
    assert.equal(emblemasNoSvg(inicial).sort().join(), emblemasNoSvg(correta).sort().join(), titulo);
    assert.notEqual(inicial, correta, titulo);
  }
});

test('depois de corrigir, o objeto fica verde no destino certo e vermelho no errado; antes, neutro', () => {
  const verdes = svg => (svg.match(/kit-emblema kit-bench--ok/g) || []).length;
  const vermelhos = svg => (svg.match(/kit-emblema kit-bench--erro/g) || []).length;
  for (const { tema, modelo, titulo } of MODELOS.filter(m => ['classificar', 'comparar', 'associar'].includes(m.modelo.mecanica))) {
    const antes = figura(tema, modelo, certa(modelo));
    assert.equal(verdes(antes) + vermelhos(antes), 0, titulo + ': neutro antes de corrigir');
    const acertou = figura(tema, modelo, certa(modelo), { corrigido: true });
    assert.ok(verdes(acertou) > 0 && vermelhos(acertou) === 0, titulo + ': verde ao acertar');
    const errou = figura(tema, modelo, errada(modelo), { corrigido: true });
    assert.ok(vermelhos(errou) > 0, titulo + ': vermelho ao errar');
  }
});

test('na simulação, o objeto da saída acende junto com a lâmpada', () => {
  const verdes = svg => (svg.match(/kit-emblema kit-bench--ok/g) || []).length;
  for (const { tema, modelo, titulo } of MODELOS.filter(m => m.modelo.mecanica === 'simular')) {
    const ligada = Object.fromEntries(modelo.controles.map(controle => [controle.id, controle.expected]));
    const acesas = modelo.saidas.filter(saida => saida.acende(ligada)).length;
    assert.ok(acesas > 0, titulo);
    const svg = figura(tema, modelo, ligada);
    assert.ok(verdes(svg) > 0, titulo + ': saída acesa deixa o objeto aceso');
    const desligada = Object.fromEntries(modelo.controles.map(controle => [controle.id, controle.estados.find(estado => estado.value !== controle.expected).value]));
    if (modelo.saidas.some(saida => saida.acende(desligada))) continue;
    assert.equal(verdes(figura(tema, modelo, desligada)), 0, titulo + ': nada aceso, objetos neutros');
  }
});
