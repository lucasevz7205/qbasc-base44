import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { URL } from 'node:url';
import {
  TI13_PRACTICES, TI13_SOURCE_PREFIXES, TI13_TOPIC_ID, recommendTi13Practice, ti13Activities,
} from '../src/lib/nexo/ti13-practices.js';
import {
  cartoesDoModelo, corrigir, destinosDo, MECANICAS, problemasDoModelo, respostaInicial,
} from '../src/lib/nexo/kit-practice-engine.js';
import { TI13_CENA, ti13Bench } from '../src/lib/nexo/anatomy/ti13-bench.mjs';
import { recommendCuratedRevision } from '../src/lib/nexo/revision-activities.js';
import { nexoShortcutFor } from '../src/lib/nexo/visual-revision-topics.js';
import { fidelityOf } from '../src/lib/nexo/visual-fidelity.js';

const json = path => JSON.parse(readFileSync(new URL(path, import.meta.url)));
const mapa = json('../src/data/kits/ti/ti-1-3/mapa.json');
const cartoes = json('../src/data/kits/ti/ti-1-3/cartoes.json');

function respostaCerta(modelo) {
  if (modelo.mecanica === 'ordenar') return [...modelo.ordemCorreta];
  const fontes = modelo.mecanica === 'simular' ? modelo.controles : modelo.itens;
  return Object.fromEntries(fontes.map(f => [f.id, f.expected]));
}
function respostaErrada(modelo) {
  if (modelo.mecanica === 'ordenar') return [...modelo.ordemCorreta.slice(1), modelo.ordemCorreta[0]];
  if (modelo.mecanica === 'simular') return Object.fromEntries(modelo.controles.map(c => [c.id, c.estados.find(e => e.value !== c.expected).value]));
  const destinos = destinosDo(modelo);
  return Object.fromEntries(modelo.itens.map(i => [i.id, destinos.find(d => d.value !== i.expected).value]));
}
const MARCAS = /pp-ficha--ok|pp-ficha--erro|pp-selo-correcao/;

test('TI 1.3 has one practice per direct Tópico of the canonical map, in map order', () => {
  assert.equal(TI13_TOPIC_ID, 'ti-1-3');
  assert.equal(TI13_PRACTICES.length, 8);
  assert.deepEqual(TI13_PRACTICES.map(p => p.nodeId), mapa.ramos.map(r => r.id));
  for (const a of ti13Activities()) {
    assert.equal(a.topicId, 'ti-1-3');
    assert.equal(a.subjectId, 'ti');
    assert.equal(a.modelId, 'revisao:ti-1-3:' + a.nodeId);
    assert.ok(a.revision.kitPractice);
    assert.equal(a.revision.anatomyPractice, undefined);
  }
});

test('every practice is recommended by the canonical validator and by the curated gate', () => {
  for (const a of ti13Activities()) {
    const decision = recommendTi13Practice(a);
    assert.equal(decision.status, 'recommended', a.label + ': ' + decision.reason);
    assert.equal(decision.orientation.topic, a.label);
    assert.equal(decision.sourceOrigin, 'curated-kit');
    const gate = recommendCuratedRevision(a, [], a.revision.kitPractice);
    assert.equal(gate.status, 'recommended', a.label + ': ' + gate.reason);
    assert.equal(gate.sourceOrigin, 'curated-kit');
  }
});

test('citations exist in the kit, stay inside the Tópico and come from the PowerPoint source', () => {
  const porId = new Map(cartoes.map(c => [c.id, c]));
  for (const p of TI13_PRACTICES) {
    const ramo = mapa.ramos.find(r => r.id === p.nodeId);
    const nos = new Set([ramo.id]);
    const coletar = r => (r.f || []).forEach(f => { nos.add(f.id); coletar(f); });
    coletar(ramo);
    for (const id of [...p.cartoes, ...cartoesDoModelo(p.treino), ...cartoesDoModelo(p.exemplo.modelo)]) {
      assert.ok(porId.has(id), p.title + ': ' + id);
      assert.ok(nos.has(porId.get(id).no), p.title + ': ' + id + ' is outside the Tópico');
      assert.ok(TI13_SOURCE_PREFIXES.some(pre => porId.get(id).fonte.startsWith(pre)), p.title + ': ' + id);
    }
  }
});

test('a citation from another Tópico, a wrong node or a missing card is refused', () => {
  const [first, second] = ti13Activities();
  const intruso = second.revision.kitPractice.cartoes[0];
  const com = extra => ({ ...first, revision: { ...first.revision, kitPractice: { ...first.revision.kitPractice, cartoes: [...first.revision.kitPractice.cartoes, extra] } } });
  const decision = recommendTi13Practice(com(intruso));
  assert.equal(decision.status, 'review');
  assert.match(decision.reason, new RegExp(intruso));
  assert.equal(recommendTi13Practice(com('ti-1-3-c999')).status, 'review');
  assert.equal(recommendTi13Practice({ ...first, nodeId: first.nodeId + '-x' }).status, 'review');
});

test('models are coherent, use allowed mechanics and mix at least three of them', () => {
  for (const p of TI13_PRACTICES) {
    assert.ok(MECANICAS.includes(p.mecanica), p.title);
    assert.equal(p.mecanica, p.treino.mecanica);
    assert.deepEqual(problemasDoModelo(p.treino), [], p.title + ' treino');
    assert.deepEqual(problemasDoModelo(p.exemplo.modelo), [], p.title + ' exemplo');
  }
  assert.ok(new Set(TI13_PRACTICES.map(p => p.mecanica)).size >= 3);
});

test('worked example has action, visible effect and reason at each step and ends correct', () => {
  for (const p of TI13_PRACTICES) {
    assert.ok(p.exemplo.caso && p.exemplo.resumo, p.title);
    assert.ok(p.exemplo.passos.length >= 2, p.title);
    for (const s of p.exemplo.passos) assert.ok(s.titulo && s.acao && s.efeito && s.porque && s.resposta, p.title + ' · ' + s.titulo);
    assert.equal(corrigir(p.exemplo.modelo, p.exemplo.passos.at(-1).resposta).allCorrect, true, p.title);
  }
});

test('training is a new case, with no answer revealed up front', () => {
  for (const p of TI13_PRACTICES) {
    const t = p.treino;
    const rotulos = m => (m.itens ?? m.etapas ?? m.controles).map(x => x.label);
    assert.deepEqual(rotulos(t).filter(l => rotulos(p.exemplo.modelo).includes(l)), [], p.title + ': training repeats the example');
    assert.equal(corrigir(t, respostaInicial(t)).allCorrect, false, p.title + ': initial state already correct');
    for (const item of t.itens ?? []) {
      for (const destino of destinosDo(t)) {
        assert.ok(!item.label.toLowerCase().includes(destino.label.toLowerCase()), p.title + ': "' + item.label + '" names "' + destino.label + '"');
      }
    }
    for (const destino of destinosDo(t)) assert.ok(!t.caso.includes(destino.desc), p.title + ': case quotes a destination description');
  }
});

test('grading reports every decision with a reason, right and wrong', () => {
  for (const p of TI13_PRACTICES) {
    const t = p.treino;
    const certo = corrigir(t, respostaCerta(t));
    assert.equal(certo.allCorrect, true, p.title);
    assert.ok(certo.items.every(i => i.expectedWhy && i.chosenLabel), p.title);
    const errado = corrigir(t, respostaErrada(t));
    assert.equal(errado.correct, 0, p.title);
    assert.ok(errado.items.every(i => i.chosenWhy && i.expectedLabel && i.expectedWhy), p.title);
    if (t.mecanica !== 'ordenar') assert.equal(corrigir(t, {}).complete, false, p.title);
  }
});

test('the figure is the PowerPoint window, drawn from the model and the answer', () => {
  assert.equal(fidelityOf('ti-1-3').cena, TI13_CENA);
  for (const p of TI13_PRACTICES) {
    for (const modelo of [p.treino, p.exemplo.modelo]) {
      const inicial = ti13Bench(modelo, respostaInicial(modelo), { standalone: true });
      assert.match(inicial, /^<svg[\s\S]*<\/svg>\s*$/, p.title);
      assert.ok(inicial.includes('data-cena="' + TI13_CENA + '"'), p.title);
      assert.doesNotMatch(inicial, /NaN|undefined/, p.title);
    }
    // O estado da figura muda com a resposta: certa e errada não desenham a mesma tela.
    const certa = ti13Bench(p.treino, respostaCerta(p.treino), {});
    const errada = ti13Bench(p.treino, respostaErrada(p.treino), {});
    assert.notEqual(certa, errada, p.title);
    assert.notEqual(certa, ti13Bench(p.treino, respostaInicial(p.treino), {}), p.title);
  }
});

test('no correction mark is drawn before the student checks the answer', () => {
  for (const p of TI13_PRACTICES) {
    const t = p.treino;
    for (const r of [respostaInicial(t), respostaCerta(t), respostaErrada(t)]) {
      assert.doesNotMatch(ti13Bench(t, r, {}), MARCAS, p.title);
    }
    const certa = ti13Bench(t, respostaCerta(t), { corrigido: true });
    const errada = ti13Bench(t, respostaErrada(t), { corrigido: true });
    assert.match(certa, /pp-ficha--ok|pp-selo-correcao--ok/, p.title);
    assert.doesNotMatch(certa, /pp-ficha--erro|pp-selo-correcao--erro/, p.title);
    assert.match(errada, /pp-ficha--erro|pp-selo-correcao--erro/, p.title);
    assert.doesNotMatch(errada, /pp-ficha--ok|pp-selo-correcao--ok/, p.title);
  }
});

test('the practices leave out the points still under doubt in the kit', () => {
  const texto = JSON.stringify(TI13_PRACTICES);
  assert.doesNotMatch(texto, /Ctrl\s*\+\s*A\b|tecla E\b|incorporad|vinculad|F7|pasta de trabalho|\.ppsx|\.pps\b/i);
  assert.doesNotMatch(texto, /@|userId|aluno_id|respostaAluno/i);
});

test('TI 1.3 opens as an entry point of the NEXO shortcuts', () => {
  assert.ok(nexoShortcutFor('ti-1-3', false));
  assert.equal(nexoShortcutFor('ti-1-3', false).requiresMap, false);
});
