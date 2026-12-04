import test from 'node:test';
import assert from 'node:assert/strict';
import { REVISION_ACTIVITIES } from '../src/lib/nexo/revision-activities.js';
import {
  FIDELITY, VISUAL_FIDELITY, fidelityOf, kitProntoParaAluno, validateFidelity,
} from '../src/lib/nexo/visual-fidelity.js';
import { respostaInicial } from '../src/lib/nexo/kit-practice-engine.js';
import { TI11_PRACTICES } from '../src/lib/nexo/ti11-practices.js';
import { CP9_PRACTICES } from '../src/lib/nexo/cp9-practices.js';
import { CP10_PRACTICES } from '../src/lib/nexo/cp10-practices.js';
import { RF1 } from '../src/lib/nexo/rf1-pipeline.js';
import { RF15 } from '../src/lib/nexo/rf15-practices.js';
import { RF16 } from '../src/lib/nexo/rf16-practices.js';
import { RF17 } from '../src/lib/nexo/rf17-practices.js';
import { ti11Bench } from '../src/lib/nexo/anatomy/ti11-bench.mjs';
import { cp9Bench } from '../src/lib/nexo/anatomy/cp9-bench.mjs';
import { cp10Bench } from '../src/lib/nexo/anatomy/cp10-bench.mjs';
import { rf1Bench } from '../src/lib/nexo/anatomy/rf1-bench.mjs';
import { rf15Bench } from '../src/lib/nexo/anatomy/rf15-bench.mjs';
import { rf16Bench } from '../src/lib/nexo/anatomy/rf16-bench.mjs';
import { rf17Bench } from '../src/lib/nexo/anatomy/rf17-bench.mjs';

// `board` é a prática do RF 1.2 e `rf13Visual`, a do RF 1.3.
const PRATICAS = ['anatomyPractice', 'kitPractice', 'board', 'rf13Visual'];

test('o registro de verossimilhança é bem formado', () => {
  assert.deepEqual(validateFidelity(), []);
});

test('todo Tópico com prática visual registrada declara se a figura é verossímil', () => {
  const topicos = new Set(REVISION_ACTIVITIES
    .filter(atividade => PRATICAS.some(chave => atividade.revision?.[chave]))
    .map(atividade => atividade.topicId));
  assert.ok(topicos.size >= 7, 'os sete Tópicos do Laboratório Visual estão registrados');
  for (const topicId of topicos) assert.ok(fidelityOf(topicId), `${topicId} sem declaração de verossimilhança`);
  for (const topicId of Object.keys(VISUAL_FIDELITY)) assert.ok(topicos.has(topicId), `${topicId} declarado, mas sem prática registrada`);
});

test('a regra recusa tema sem objetos reais e figura incompleta sem pendência', () => {
  const ruim = {
    a: { status: FIDELITY.TEMATICA, objetosReais: ['um'] },
    b: { status: FIDELITY.GENERICA },
    c: { status: FIDELITY.PARCIAL, objetosReais: ['um', 'dois', 'três'] },
    d: { status: 'x' },
  };
  assert.equal(validateFidelity(ruim).length, 5);
});

test('só kit temático segue para o aluno; parcial e genérico ficam no estudo do admin', () => {
  for (const topicId of ['ti-1-4', 'rf-1', 'rf-1-2', 'rf-1-3', 'rf-1-5', 'rf-1-6', 'rf-1-7', 'ti-1-1', 'ti-1-3', 'cp-9', 'cp-10', 'lg-3-4', 'lg-3-5']) assert.equal(kitProntoParaAluno(topicId), true, topicId);
});

// Cada kit parcial traz, em toda figura, a cena com os objetos do assunto declarada no registro.
const cenaNoSvg = (svg, cena) => svg.includes(`data-cena="${cena}"`);
const bancadaDeKit = (desenho, pratica) => desenho(pratica.treino, respostaInicial(pratica.treino));

test('as figuras do TI 1.1 mostram a janela do Word', () => {
  for (const pratica of TI11_PRACTICES) assert.ok(cenaNoSvg(bancadaDeKit(ti11Bench, pratica), fidelityOf('ti-1-1').cena), pratica.title);
});

test('as figuras do CP 9 trazem o mostruário de objetos do assunto', () => {
  for (const pratica of CP9_PRACTICES) assert.ok(cenaNoSvg(bancadaDeKit(cp9Bench, pratica), fidelityOf('cp-9').cena), pratica.title);
});

test('as figuras do CP 10 trazem o mostruário de objetos do assunto', () => {
  for (const pratica of CP10_PRACTICES) assert.ok(cenaNoSvg(bancadaDeKit(cp10Bench, pratica), fidelityOf('cp-10').cena), pratica.title);
});

test('as figuras do RF 1 e do RF 1.5 a 1.7 mostram a estação de transcrição', () => {
  for (const [topicId, kit, desenho] of [['rf-1', RF1, rf1Bench], ['rf-1-5', RF15, rf15Bench], ['rf-1-6', RF16, rf16Bench], ['rf-1-7', RF17, rf17Bench]]) {
    for (const pratica of kit.practices) assert.ok(cenaNoSvg(desenho(pratica, { modo: 'treino' }), fidelityOf(topicId).cena), pratica.title);
  }
});

// A cena do Word mostra o mesmo estado que a correção usa: caixa acesa só quando o modelo acende.
test('a lista de verificação do documento Word acende como as saídas da simulação', () => {
  const simulacoes = TI11_PRACTICES.filter(pratica => pratica.treino.mecanica === 'simular');
  assert.ok(simulacoes.length >= 2);
  const acesas = svg => (svg.match(/kit-cena--on/g) || []).length;
  for (const pratica of simulacoes) {
    const modelo = pratica.treino;
    const certa = Object.fromEntries(modelo.controles.map(controle => [controle.id, controle.expected]));
    assert.equal(acesas(ti11Bench(modelo, respostaInicial(modelo))), 0, pratica.title + ': nada aceso no início');
    assert.equal(acesas(ti11Bench(modelo, certa)), modelo.saidas.filter(saida => saida.acende(certa)).length, pratica.title);
  }
});

test('a decisão errada aparece vermelha na cena e não acende', () => {
  const pratica = TI11_PRACTICES.find(item => item.treino.mecanica === 'associar');
  const modelo = pratica.treino;
  const errada = Object.fromEntries(modelo.itens.map(item => [item.id, modelo.alvos[(modelo.alvos.findIndex(alvo => alvo.value === item.expected) + 1) % modelo.alvos.length].value]));
  const svg = ti11Bench(modelo, errada, { corrigido: true });
  assert.match(svg, /kit-cena--erro/);
  assert.doesNotMatch(svg, /kit-cena--on/);
});
