import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { URL } from 'node:url';
import { LG35_PRACTICES, LG35_TOPIC_ID, lg35Activities, recommendLg35Practice } from '../src/lib/nexo/lg35-practices.js';
import fonte from '../src/lib/nexo/lg35-fonte.json' with { type: 'json' };
import { cartoesDoModelo, corrigir, destinosDo, MECANICAS, problemasDoModelo, respostaInicial } from '../src/lib/nexo/kit-practice-engine.js';
import { lg35Bench, LG35_CENA } from '../src/lib/nexo/anatomy/lg35-bench.mjs';
import { kitPracticeComponentFor, recommendKitPractice } from '../src/lib/nexo/kit-practices-registry.js';
import { REVISION_ACTIVITIES, recommendCuratedRevision } from '../src/lib/nexo/revision-activities.js';
import { fidelityOf, kitProntoParaAluno } from '../src/lib/nexo/visual-fidelity.js';

const certa = modelo => Object.fromEntries(modelo.itens.map(item => [item.id, item.expected]));
const errada = modelo => {
  const destinos = destinosDo(modelo);
  return Object.fromEntries(modelo.itens.map(item => [item.id, destinos.find(d => d.value !== item.expected).value]));
};
const conta = (svg, trecho) => svg.split(trecho).length - 1;

test('LG 3.5: uma prática por Tópico direto do Núcleo, na ordem do mapa', () => {
  assert.deepEqual(LG35_PRACTICES.map(p => p.nodeId), fonte.ramos.map(r => r.id));
  assert.equal(LG35_PRACTICES.length, 6);
  for (const a of lg35Activities()) {
    assert.equal(a.topicId, LG35_TOPIC_ID);
    assert.equal(a.subjectId, 'lg');
    assert.equal(a.modelId, 'revisao:lg-3-5:' + a.nodeId);
    assert.ok(a.revision.kitPractice);
    assert.equal(a.revision.anatomyPractice, undefined);
  }
});

test('LG 3.5: o validador canônico recomenda as seis práticas e o app as despacha', () => {
  for (const a of lg35Activities()) {
    const decisao = recommendLg35Practice(a);
    assert.equal(decisao.status, 'recommended', a.label + ': ' + decisao.reason);
    assert.equal(decisao.orientation.topic, a.label);
    assert.match(decisao.reference, /^Etapa 12 · Cap\. 3\.5/);
    assert.equal(recommendKitPractice(a).status, 'recommended');
    assert.equal(recommendCuratedRevision(a).status, 'recommended');
    assert.ok(REVISION_ACTIVITIES.some(r => r.modelId === a.modelId));
  }
  assert.equal(kitPracticeComponentFor(LG35_TOPIC_ID), 'NexoLg35Practice');
  const piloto = readFileSync(new URL('../src/components/qb/architect/NexoControlledPilot.jsx', import.meta.url), 'utf8');
  assert.match(piloto, /'lg-3-5': NexoLg35Practice/);
});

test('LG 3.5: as citações existem e pertencem só ao Tópico da prática', () => {
  const porId = new Map(fonte.cartoes.map(card => [card.id, card]));
  for (const p of LG35_PRACTICES) {
    const prefixo = p.nodeId + '.';
    for (const id of [...p.cartoes, ...cartoesDoModelo(p.treino), ...cartoesDoModelo(p.exemplo.modelo)]) {
      const card = porId.get(id);
      assert.ok(card, p.title + ': ' + id);
      assert.ok(card.no === p.nodeId || card.no.startsWith(prefixo), p.title + ': ' + id + ' fora do Tópico');
    }
  }
  const [primeira, segunda] = lg35Activities();
  const intruso = segunda.revision.kitPractice.cartoes[0];
  const adulterada = { ...primeira, revision: { ...primeira.revision, kitPractice: { ...primeira.revision.kitPractice, cartoes: [...primeira.revision.kitPractice.cartoes, intruso] } } };
  assert.equal(recommendLg35Practice(adulterada).status, 'review');
});

test('LG 3.5: modelos coerentes, sem múltipla escolha e com mais de uma mecânica', () => {
  for (const p of LG35_PRACTICES) {
    assert.ok(MECANICAS.includes(p.mecanica), p.title);
    assert.deepEqual(problemasDoModelo(p.treino), [], p.title + ' treino');
    assert.deepEqual(problemasDoModelo(p.exemplo.modelo), [], p.title + ' exemplo');
  }
  assert.ok(new Set(LG35_PRACTICES.map(p => p.mecanica)).size >= 3);
});

test('LG 3.5: o exemplo é resolvido passo a passo e termina correto', () => {
  for (const p of LG35_PRACTICES) {
    assert.ok(p.exemplo.caso && p.exemplo.resumo && p.exemplo.passos.length >= 2, p.title);
    for (const s of p.exemplo.passos) assert.ok(s.titulo && s.acao && s.efeito && s.porque && s.resposta, p.title + ' · ' + s.titulo);
    assert.equal(corrigir(p.exemplo.modelo, p.exemplo.passos.at(-1).resposta).allCorrect, true, p.title);
  }
});

test('LG 3.5: o treino é caso inédito, sem repetir o exemplo e sem gabarito antecipado', () => {
  for (const p of LG35_PRACTICES) {
    const t = p.treino;
    const palavras = m => m.itens.flatMap(i => [i.label, i.figura, ...(i.par ?? [])].filter(Boolean).map(x => x.toLowerCase()));
    assert.deepEqual(palavras(t).filter(x => palavras(p.exemplo.modelo).includes(x)), [], p.title + ': repete o exemplo');
    assert.equal(corrigir(t, respostaInicial(t)).allCorrect, false, p.title);
    assert.equal(corrigir(t, {}).complete, false, p.title);
    for (const item of t.itens) for (const destino of destinosDo(t)) {
      assert.ok(!item.label.toLowerCase().includes(destino.label.toLowerCase()), p.title + ': "' + item.label + '" nomeia "' + destino.label + '"');
    }
    for (const destino of destinosDo(t)) assert.ok(!t.caso.includes(destino.desc), p.title);
    // Nem todo destino recebe o mesmo número de itens em classificar e comparar (não se resolve por eliminação).
    if (t.mecanica !== 'associar') assert.ok(new Set(destinosDo(t).map(d => t.itens.filter(i => i.expected === d.value).length)).size > 1, p.title);
  }
});

test('LG 3.5: a correção explica cada decisão, certa ou errada', () => {
  for (const p of LG35_PRACTICES) {
    const ok = corrigir(p.treino, certa(p.treino));
    assert.equal(ok.allCorrect, true, p.title);
    const ruim = corrigir(p.treino, errada(p.treino));
    assert.equal(ruim.correct, 0, p.title);
    assert.ok(ruim.items.every(i => i.chosenWhy && i.expectedLabel && i.expectedWhy), p.title);
  }
});

test('LG 3.5: a figura é a do assunto e não entrega o gabarito antes de conferir', () => {
  assert.equal(fidelityOf(LG35_TOPIC_ID).cena, LG35_CENA);
  assert.equal(kitProntoParaAluno(LG35_TOPIC_ID), true);
  for (const p of LG35_PRACTICES) {
    const t = p.treino;
    const vazia = lg35Bench(t, respostaInicial(t));
    assert.ok(vazia.includes('data-cena="' + LG35_CENA + '"'), p.title);
    assert.equal(conta(vazia, 'data-estado="sem-decisao"'), t.itens.length, p.title);
    for (const resposta of [certa(t), errada(t)]) {
      const antes = lg35Bench(t, resposta);
      assert.equal(conta(antes, 'data-estado="decidida"'), t.itens.length, p.title);
      assert.doesNotMatch(antes, /lg35-ok|lg35-erro|Certo: |Errado: /, p.title);
      for (const item of t.itens) if (item.revela) assert.ok(!antes.includes(item.revela.replace(/&/g, '&amp;')), p.title + ': revela antes da hora');
    }
    // A mesma decisão desenha a mesma figura, esteja certa ou errada: só a correção as distingue.
    const depoisCerta = lg35Bench(t, certa(t), { corrigido: true });
    const depoisErrada = lg35Bench(t, errada(t), { corrigido: true });
    assert.equal(conta(depoisCerta, 'class="lg35-ok"'), t.itens.length, p.title);
    assert.equal(conta(depoisErrada, 'class="lg35-erro"'), t.itens.length, p.title);
    assert.equal(conta(depoisCerta, 'class="lg35-erro"'), 0, p.title);
  }
});

test('LG 3.5: a figura muda com a decisão (sílabas, acento, peça e sinal do par)', () => {
  const [r1, r2, r3, , r5] = LG35_PRACTICES;
  const texto = svg => svg.replace(/<[^>]+>/g, '|');
  assert.match(texto(lg35Bench(r1.treino, { saida: 'hia' })), /\|sa\|.*\|í\|.*\|da\|/);
  assert.match(texto(lg35Bench(r1.treino, { saida: 'dit' })), /\|saí\|.*\|da\|/);
  assert.ok(lg35Bench(r2.treino, { jiboia: 'com' }).includes('>jibóia<'));
  assert.ok(lg35Bench(r2.treino, { jiboia: 'sem' }).includes('>jiboia<'));
  assert.ok(lg35Bench(r3.treino, { z: 'lig' }).includes('Consoante de ligação'));
  assert.ok(lg35Bench(r5.treino, { acento: 'par' }).includes('>≈<'));
  assert.ok(lg35Bench(r5.treino, { acento: 'hom' }).includes('>=<'));
});

test('LG 3.5: a folha de estilo própria repete o bloco da figura condensada', () => {
  const css = readFileSync(new URL('../src/components/qb/architect/nexo-lg35-practice.css', import.meta.url), 'utf8');
  for (const trecho of ['container-type: inline-size', 'max-height: 42vh', 'max-height: 30vh', 'position: sticky', '@container (min-width: 720px)']) assert.ok(css.includes(trecho), trecho);
});
