import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { URL } from 'node:url';
import { LG62_CARTOES, LG62_MAPA, LG62_PRACTICES, LG62_TOPIC_ID, lg62Activities, recommendLg62Practice } from '../src/lib/nexo/lg62-practices.js';
import {
  cartoesDoModelo, corrigir, destinosDo, modeloDaBancada, problemasDoModelo, respostaInicial,
} from '../src/lib/nexo/kit-practice-engine.js';
import { acesosEsperados } from '../src/lib/nexo/anatomy/kit-practice-bench.mjs';
import { LG38_CENA, lg38Bench, quebrarLinhas } from '../src/lib/nexo/anatomy/lg38-bench.mjs';
import { kitPracticeComponentFor, recommendKitPractice } from '../src/lib/nexo/kit-practices-registry.js';
import { REVISION_ACTIVITIES, recommendCuratedRevision } from '../src/lib/nexo/revision-activities.js';
import { fidelityOf, kitProntoParaAluno } from '../src/lib/nexo/visual-fidelity.js';
import { nexoShortcutFor } from '../src/lib/nexo/visual-revision-topics.js';

const fonte = { mapa: LG62_MAPA, cartoes: LG62_CARTOES };
const css = readFileSync(new URL('../src/components/qb/architect/nexo-lg62-practice.css', import.meta.url), 'utf8');
const pecas = modelo => modelo.itens ?? modelo.etapas;
const certa = modelo => (modelo.mecanica === 'ordenar' ? [...modelo.ordemCorreta] : Object.fromEntries(modelo.itens.map(i => [i.id, i.expected])));
const errada = modelo => (modelo.mecanica === 'ordenar' ? [...modelo.ordemCorreta.slice(1), modelo.ordemCorreta[0]]
  : Object.fromEntries(modelo.itens.map(i => [i.id, destinosDo(modelo).find(d => d.value !== i.expected).value])));
const litCount = svg => (svg.match(/data-lit=""/g) || []).length;

test('LG 6.2: uma prática por Tópico direto do Núcleo, na ordem do mapa', () => {
  assert.equal(fonte.mapa.topico, LG62_TOPIC_ID);
  assert.deepEqual(LG62_PRACTICES.map(p => p.nodeId), fonte.mapa.ramos.map(r => r.id));
  for (const a of lg62Activities()) {
    assert.equal(a.subjectId, 'lg');
    assert.equal(a.modelId, 'revisao:lg-6-2:' + a.nodeId);
    assert.equal(a.revision.anatomyPractice, undefined);
  }
});

test('LG 6.2: o validador canônico recomenda as seis práticas e recusa Tópico trocado', () => {
  for (const a of lg62Activities()) {
    for (const recomendar of [recommendLg62Practice, recommendKitPractice, recommendCuratedRevision]) {
      const decisao = recomendar(a);
      assert.equal(decisao.status, 'recommended', a.label + ': ' + decisao.reason);
      assert.equal(decisao.orientation.topic, a.label);
    }
  }
  const [a] = lg62Activities();
  assert.equal(recommendLg62Practice({ ...a, nodeId: 'r2' }).status, 'review');
  assert.equal(recommendLg62Practice({ ...a, topicId: 'lg-3-8' }).status, 'review');
});

test('LG 6.2: toda citação é cartão do próprio Tópico', () => {
  const porId = new Map(fonte.cartoes.map(c => [c.id, c]));
  for (const p of LG62_PRACTICES) {
    const ramo = fonte.mapa.ramos.find(r => r.id === p.nodeId);
    const nos = new Set([ramo.id]);
    const coletar = r => (r.f || []).forEach(f => { nos.add(f.id); coletar(f); });
    coletar(ramo);
    assert.ok(p.cartoes.length > 0);
    for (const id of [...cartoesDoModelo(p.treino), ...cartoesDoModelo(p.exemplo.modelo)]) {
      assert.ok(nos.has(porId.get(id)?.no), p.title + ': ' + id);
    }
  }
});

test('LG 6.2: modelos coerentes, sem múltipla escolha, e o treino é um caso distinto do exemplo', () => {
  for (const p of LG62_PRACTICES) {
    assert.deepEqual(problemasDoModelo(p.treino), [], p.title);
    assert.deepEqual(problemasDoModelo(p.exemplo.modelo), [], p.title);
    assert.ok(['comparar', 'classificar', 'ordenar'].includes(p.treino.mecanica));
    assert.ok(pecas(p.treino).length >= 4, p.title + ': treino com ao menos 4 decisões');
    const doExemplo = new Set(pecas(p.exemplo.modelo).map(x => x.label));
    for (const peca of pecas(p.treino)) assert.ok(!doExemplo.has(peca.label), p.title + ': período repetido do exemplo');
    assert.notEqual(p.treino.caso, p.exemplo.caso);
    // O último passo do exemplo é a solução inteira; os anteriores, não.
    assert.equal(corrigir(p.exemplo.modelo, p.exemplo.passos.at(-1).resposta).allCorrect, true, p.title);
    assert.equal(corrigir(p.exemplo.modelo, p.exemplo.passos[0].resposta).allCorrect, false, p.title);
  }
});

test('LG 6.2: o texto do período não traz o nome da função que é o gabarito', () => {
  for (const p of LG62_PRACTICES.filter(x => x.treino.itens)) {
    const destinos = new Map(destinosDo(p.treino).map(d => [d.value, d]));
    for (const item of p.treino.itens) {
      const nome = destinos.get(item.expected).curto.toLowerCase();
      assert.ok(!item.label.toLowerCase().includes(nome), p.title + ': ' + item.id);
    }
  }
});

test('LG 6.2: trajetórias certa e errada são corrigidas por decisão, com motivo', () => {
  for (const p of LG62_PRACTICES) {
    const ok = corrigir(p.treino, certa(p.treino));
    assert.equal(ok.allCorrect, true, p.title);
    const ruim = corrigir(p.treino, errada(p.treino));
    assert.equal(ruim.correct, 0, p.title);
    for (const item of ruim.items) { assert.ok(item.expectedWhy); assert.ok(item.chosenWhy); }
    assert.equal(corrigir(p.treino, respostaInicial(p.treino)).allCorrect, false);
    if (p.treino.mecanica !== 'ordenar') assert.equal(corrigir(p.treino, {}).complete, false);
  }
});

test('LG 6.2: a folha mostra os períodos do caso e acende só o que a correção marca', () => {
  for (const p of LG62_PRACTICES) {
    const inicial = lg38Bench(p.treino, respostaInicial(p.treino));
    assert.match(inicial, new RegExp('data-cena="' + LG38_CENA + '"'));
    assert.match(inicial, /role="img"/);
    assert.equal(litCount(inicial), 0, p.title);
    assert.doesNotMatch(inicial, / kit-bench--(ok|erro)"|✓|✕/, p.title + ': marca antes de conferir');
    const primeira = quebrarLinhas(pecas(p.treino)[0].label)[0].replace(/&/g, '&amp;');
    assert.ok(inicial.includes(primeira), p.title + ': a folha traz o texto do período');
    // Decidir sem conferir não revela o gabarito.
    assert.doesNotMatch(lg38Bench(p.treino, errada(p.treino)), / kit-bench--(ok|erro)"/);
    const certo = lg38Bench(p.treino, certa(p.treino), { corrigido: true });
    assert.equal(litCount(certo), pecas(p.treino).length);
    assert.doesNotMatch(certo, / kit-bench--erro"/);
    const errado = lg38Bench(p.treino, errada(p.treino), { corrigido: true });
    assert.equal(litCount(errado), 0);
    assert.equal((errado.match(/ kit-bench--erro"/g) || []).length, pecas(p.treino).length);
    for (const passo of p.exemplo.passos) {
      const svg = lg38Bench(p.exemplo.modelo, passo.resposta, { corrigido: true });
      assert.equal(litCount(svg), acesosEsperados(modeloDaBancada(p.exemplo.modelo, passo.resposta, { corrigido: true })), p.title + ' · ' + passo.titulo);
    }
    assert.equal(lg38Bench(p.treino, certa(p.treino)), lg38Bench(p.treino, certa(p.treino)), 'função pura');
  }
});

test('LG 6.2: nenhum período é cortado na folha e a figura é larga', () => {
  for (const p of LG62_PRACTICES) for (const modelo of [p.treino, p.exemplo.modelo]) {
    for (const peca of pecas(modelo)) assert.ok(!quebrarLinhas(peca.label).at(-1).endsWith('…'), p.title + ': ' + peca.id);
    const [, w, h] = lg38Bench(modelo, respostaInicial(modelo)).match(/viewBox="0 0 (\d+) (\d+)"/).map(Number);
    assert.ok(w / h >= 1.3, p.title + ': proporção ' + (w / h).toFixed(2));
  }
});

test('LG 6.2: registrado no app, com atalho, componente e figura temática', () => {
  assert.equal(REVISION_ACTIVITIES.filter(a => a.topicId === LG62_TOPIC_ID && a.revision.kitPractice).length, 6);
  assert.equal(kitPracticeComponentFor(LG62_TOPIC_ID), 'NexoLg62Practice');
  assert.equal(nexoShortcutFor(LG62_TOPIC_ID, false).visualLabEntry, true);
  assert.equal(fidelityOf(LG62_TOPIC_ID).cena, LG38_CENA);
  assert.equal(kitProntoParaAluno(LG62_TOPIC_ID), true);
});

test('LG 6.2: a folha de estilo própria repete o bloco da figura condensada', () => {
  assert.match(css, /container-type:\s*inline-size/);
  assert.match(css, /max-height:\s*44vh/);
  assert.match(css, /max-height:\s*30vh/);
  assert.match(css, /position:\s*sticky/);
  assert.match(css, /@container \(min-width: 720px\)[^]*grid-template-columns/);
});
