import { test } from 'node:test';
import assert from 'node:assert/strict';
import { LG36_PRACTICES, LG36_TOPIC_ID, lg36Activities, recommendLg36Practice } from '../src/lib/nexo/lg36-practices.js';
import { corrigir, destinosDo, respostaInicial } from '../src/lib/nexo/kit-practice-engine.js';
import { LG36_CENA, lg36Bench, quebrar } from '../src/lib/nexo/anatomy/lg36-bench.mjs';
import { REVISION_ACTIVITIES, recommendCuratedRevision } from '../src/lib/nexo/revision-activities.js';
import { fidelityOf, kitProntoParaAluno } from '../src/lib/nexo/visual-fidelity.js';
import { nexoShortcutFor } from '../src/lib/nexo/visual-revision-topics.js';

const certa = modelo => Object.fromEntries(modelo.itens.map(item => [item.id, item.expected]));
const errada = modelo => Object.fromEntries(modelo.itens.map(item => [item.id, destinosDo(modelo).find(d => d.value !== item.expected).value]));
const conta = (svg, trecho) => svg.split(trecho).length - 1;

test('LG 3.6: seis práticas, uma por Tópico do mapa, registradas no app e recomendadas', () => {
  assert.deepEqual(LG36_PRACTICES.map(p => p.nodeId), ['r1', 'r2', 'r3', 'r4', 'r5', 'r6']);
  const noApp = REVISION_ACTIVITIES.filter(a => a.topicId === LG36_TOPIC_ID);
  assert.equal(noApp.length, 6);
  for (const atividade of lg36Activities()) {
    assert.equal(recommendLg36Practice(atividade).status, 'recommended', atividade.label);
    assert.equal(recommendCuratedRevision(atividade, [], null).status, 'recommended', atividade.label);
  }
  assert.equal(nexoShortcutFor(LG36_TOPIC_ID, false).visualLabEntry, true);
  assert.equal(kitProntoParaAluno(LG36_TOPIC_ID), true);
});

test('LG 3.6: nenhuma prática é múltipla escolha; toda decisão cita cartão e motivo', () => {
  for (const p of LG36_PRACTICES) {
    assert.ok(['classificar', 'comparar', 'associar'].includes(p.mecanica), p.title);
    assert.ok(p.treino.itens.length >= 5, p.title + ': ao menos cinco decisões');
    for (const item of [...p.treino.itens, ...p.exemplo.modelo.itens]) assert.ok(item.cartao && item.why, p.title + ' · ' + item.id);
    // Cada destino do treino é usado por alguma decisão: não há destino de enfeite.
    for (const destino of destinosDo(p.treino)) assert.ok(p.treino.itens.some(item => item.expected === destino.value), p.title + ' · ' + destino.label);
  }
});

test('LG 3.6: a figura é a folha em leitura e traz todos os enunciados e carimbos', () => {
  assert.equal(fidelityOf(LG36_TOPIC_ID).cena, LG36_CENA);
  for (const p of LG36_PRACTICES) {
    for (const modelo of [p.treino, p.exemplo.modelo]) {
      const svg = lg36Bench(modelo, respostaInicial(modelo), { standalone: true });
      assert.match(svg, /data-cena="leitura"/);
      assert.equal(conta(svg, 'class="lg36-enunciado"'), modelo.itens.length, p.title);
      assert.equal(conta(svg, 'class="lg36-carimbeira"'), destinosDo(modelo).length, p.title);
      assert.equal(conta(svg, 'class="lg36-vaga"'), modelo.itens.length, p.title + ': tudo sem carimbo no início');
      assert.match(svg, /viewBox="0 0 520 325"/, 'proporção larga (16:10)');
    }
  }
});

test('LG 3.6: antes de verificar a figura não entrega o gabarito', () => {
  for (const p of LG36_PRACTICES) {
    const modelo = p.treino;
    for (const resposta of [respostaInicial(modelo), certa(modelo), errada(modelo)]) {
      const svg = lg36Bench(modelo, resposta);
      assert.doesNotMatch(svg, /lg36-carimbo--|lg36-selo|lg36-ficha--|lg36-marca/, p.title);
    }
  }
});

test('LG 3.6: depois de verificar, cada carimbo mostra acerto ou erro com ícone, como a correção', () => {
  for (const p of LG36_PRACTICES) {
    const modelo = p.treino;
    const acerto = lg36Bench(modelo, certa(modelo), { corrigido: true });
    assert.equal(conta(acerto, 'lg36-carimbo--ok'), modelo.itens.length, p.title);
    assert.equal(conta(acerto, '✓'), modelo.itens.length, p.title);
    assert.doesNotMatch(acerto, /lg36-carimbo--erro/);
    const erro = lg36Bench(modelo, errada(modelo), { corrigido: true });
    assert.equal(conta(erro, 'lg36-carimbo--erro'), modelo.itens.length, p.title);
    assert.equal(conta(erro, '✕'), modelo.itens.length, p.title);
    // Trajetória mista: a figura marca exatamente o que a correção marca.
    const mista = { ...certa(modelo), [modelo.itens[0].id]: errada(modelo)[modelo.itens[0].id] };
    const resultado = corrigir(modelo, mista);
    const svg = lg36Bench(modelo, mista, { corrigido: true });
    assert.equal(conta(svg, 'lg36-carimbo--ok'), resultado.correct, p.title);
    assert.equal(conta(svg, 'lg36-carimbo--erro'), resultado.total - resultado.correct, p.title);
  }
});

test('LG 3.6: o grifo da palavra que aciona a leitura existe no texto e só aparece corrigido', () => {
  for (const p of LG36_PRACTICES) {
    for (const modelo of [p.treino, p.exemplo.modelo]) {
      const trecho = (modelo.folha?.linhas ?? []).join(' ');
      for (const marca of modelo.folha?.marcas ?? []) assert.ok(trecho.includes(marca), p.title + ': ' + marca);
      for (const item of modelo.itens) if (item.marca) assert.ok(item.label.includes(item.marca), p.title + ': ' + item.marca);
    }
  }
  const r3 = LG36_PRACTICES[2];
  const corrigido = lg36Bench(r3.treino, certa(r3.treino), { corrigido: true });
  assert.match(corrigido, /<tspan class="lg36-marca">voltou a<\/tspan>/);
  assert.match(corrigido, /<tspan class="lg36-marca">Até<\/tspan>/);
});

test('LG 3.6: o exemplo resolvido avança um carimbo por passo e não responde ao treino', () => {
  for (const p of LG36_PRACTICES) {
    const { modelo, passos } = p.exemplo;
    passos.forEach((s, n) => assert.equal(Object.keys(s.resposta).length, n + 1, p.title + ' · ' + s.titulo));
    const frasesDoExemplo = [...modelo.itens.map(item => item.label), ...(modelo.folha?.linhas ?? [])];
    const frasesDoTreino = [...p.treino.itens.map(item => item.label), ...(p.treino.folha?.linhas ?? [])];
    assert.deepEqual(frasesDoTreino.filter(frase => frasesDoExemplo.includes(frase)), [], p.title);
  }
});

test('LG 3.6: o texto da figura cabe na folha e escapa caracteres', () => {
  assert.deepEqual(quebrar('um dois três quatro', 9), ['um dois', 'três…']);
  for (const p of LG36_PRACTICES) {
    for (const modelo of [p.treino, p.exemplo.modelo]) {
      for (const item of modelo.itens) assert.ok(item.label.length <= 86, p.title + ': enunciado longo demais para a folha: ' + item.label);
      for (const linha of modelo.folha?.linhas ?? []) assert.ok(linha.length <= 56, p.title + ': linha do trecho longa demais');
      for (const destino of destinosDo(modelo)) assert.ok(destino.curto.length <= 12, p.title + ': carimbo longo: ' + destino.curto);
    }
  }
  const svg = lg36Bench({ ...LG36_PRACTICES[0].treino, folha: { titulo: 'a < b & "c"' } }, {});
  assert.match(svg, /A &lt; B &amp; &quot;C&quot;/);
});
