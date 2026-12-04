import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { URL } from 'node:url';
import { LG37_PRACTICES, LG37_TOPIC_ID, lg37Activities, recommendLg37Practice } from '../src/lib/nexo/lg37-practices.js';
import { corrigir, modeloDaBancada, problemasDoModelo, respostaInicial, saidasDa } from '../src/lib/nexo/kit-practice-engine.js';
import { kitPracticeComponentFor, recommendKitPractice } from '../src/lib/nexo/kit-practices-registry.js';
import { REVISION_ACTIVITIES, recommendCuratedRevision } from '../src/lib/nexo/revision-activities.js';
import { nexoShortcutFor } from '../src/lib/nexo/visual-revision-topics.js';
import { fidelityOf, kitProntoParaAluno } from '../src/lib/nexo/visual-fidelity.js';
import { lg37Bench } from '../src/lib/nexo/anatomy/lg37-bench.mjs';
import { EMBLEMAS, EMBLEMAS_POR_TEMA, emblemaDe } from '../src/lib/nexo/anatomy/kit-emblemas.mjs';

const json = path => JSON.parse(readFileSync(new URL(path, import.meta.url)));
const mapa = json('../src/data/nexo/lg-3-7/mapa-estrutura.json');
const cartoes = json('../src/data/nexo/lg-3-7/cartoes-indice.json');
const TEMA = 'inferencia';

const fontesDe = modelo => (modelo.mecanica === 'simular' ? modelo.controles : modelo.itens);
const certa = modelo => Object.fromEntries(fontesDe(modelo).map(f => [f.id, f.expected]));
const opcoesDe = (modelo, fonte) => (modelo.mecanica === 'simular' ? fonte.estados : modelo.categorias ?? modelo.lados ?? modelo.alvos).map(o => o.value);
// Associar é um a um: a resposta toda errada desloca os alvos em roda.
const errada = modelo => Object.fromEntries(fontesDe(modelo).map(f => {
  const opcoes = opcoesDe(modelo, f);
  return [f.id, opcoes[(opcoes.indexOf(f.expected) + 1) % opcoes.length]];
}));
const chavesDe = modelo => (modelo.mecanica === 'simular' ? modelo.saidas.map(s => s.id) : (modelo.categorias ?? modelo.lados ?? modelo.alvos).map(dst => dst.value));
const emblemasNoSvg = svg => [...svg.matchAll(/data-emblema="([^"]+)"/g)].map(m => m[1]);
const textoDe = modelo => JSON.stringify(fontesDe(modelo).map(f => f.label)) + (modelo.caso ?? '');

test('LG 3.7: uma prática por Tópico direto do Núcleo, sem múltipla escolha', () => {
  assert.equal(mapa.topico, LG37_TOPIC_ID);
  assert.deepEqual(LG37_PRACTICES.map(p => p.nodeId), mapa.ramos.map(ramo => ramo.id));
  for (const p of LG37_PRACTICES) {
    assert.ok(['comparar', 'classificar', 'associar', 'simular', 'ordenar'].includes(p.mecanica), p.title);
    assert.deepEqual(problemasDoModelo(p.treino), [], p.title + ' (treino)');
    assert.deepEqual(problemasDoModelo(p.exemplo.modelo), [], p.title + ' (exemplo)');
    assert.ok(p.objetivo && p.exemplo.resumo && p.treino.caso && p.exemplo.caso, p.title);
  }
  assert.ok(new Set(LG37_PRACTICES.map(p => p.mecanica)).size >= 4, 'as práticas não são todas a mesma mecânica');
});

test('LG 3.7: o validador aceita as seis práticas e recusa cartão de outro Tópico', () => {
  const atividades = lg37Activities();
  assert.equal(atividades.length, 6);
  for (const atividade of atividades) {
    assert.equal(recommendLg37Practice(atividade).status, 'recommended', atividade.label);
    assert.equal(recommendKitPractice(atividade).status, 'recommended', atividade.label);
    assert.equal(recommendCuratedRevision(atividade).status, 'recommended', atividade.label);
  }
  const [r1] = atividades;
  const alheio = cartoes.find(card => card.no.startsWith('r6')).id;
  const adulterada = { ...r1, revision: { ...r1.revision, kitPractice: { ...r1.revision.kitPractice, cartoes: [...r1.revision.kitPractice.cartoes, alheio] } } };
  assert.equal(recommendLg37Practice(adulterada).status, 'review');
  assert.equal(recommendLg37Practice({ ...r1, topicId: 'cp-9' }).status, 'review');
});

test('LG 3.7: todo cartão citado existe, é do Tópico e tem fonte da apostila', () => {
  const porId = new Map(cartoes.map(card => [card.id, card]));
  for (const p of LG37_PRACTICES) {
    assert.ok(p.cartoes.length >= 3, p.title);
    for (const id of p.cartoes) {
      const card = porId.get(id);
      assert.ok(card, p.title + ': ' + id);
      assert.ok(card.no === p.nodeId || card.no.startsWith(p.nodeId + '.'), `${p.title}: ${id} é de ${card.no}`);
    }
  }
});

test('LG 3.7: o exemplo resolvido não responde ao treino', () => {
  for (const p of LG37_PRACTICES) {
    assert.notEqual(p.exemplo.caso, p.treino.caso, p.title);
    const doExemplo = new Set(fontesDe(p.exemplo.modelo).map(f => f.label));
    if (p.mecanica !== 'simular') for (const f of fontesDe(p.treino)) assert.ok(!doExemplo.has(f.label), `${p.title}: "${f.label}" repete o exemplo`);
    // O último passo do exemplo é a resposta certa do exemplo, e o exemplo anda um passo por vez.
    const passos = p.exemplo.passos;
    assert.ok(passos.length >= 3, p.title);
    assert.equal(corrigir(p.exemplo.modelo, passos.at(-1).resposta).allCorrect, true, p.title);
    for (const passo of passos) assert.ok(passo.acao && passo.efeito && passo.porque, p.title);
    assert.notEqual(textoDe(p.exemplo.modelo), textoDe(p.treino), p.title);
  }
  // Na validação (r5), o gabarito do treino difere do gabarito do exemplo.
  const r5 = LG37_PRACTICES.find(p => p.nodeId === 'r5');
  assert.notDeepEqual(certa(r5.treino), certa(r5.exemplo.modelo));
});

test('LG 3.7: o treino não antecipa o gabarito (ordem das fichas e rótulos)', () => {
  for (const p of LG37_PRACTICES.filter(item => item.mecanica !== 'simular')) {
    const destinos = opcoesDe(p.treino);
    const esperados = p.treino.itens.map(item => item.expected);
    // As fichas não vêm agrupadas na ordem dos destinos.
    assert.notDeepEqual(esperados, [...esperados].sort((a, b) => destinos.indexOf(a) - destinos.indexOf(b)), p.title);
    for (const item of p.treino.itens) for (const dst of p.treino.categorias ?? p.treino.lados ?? p.treino.alvos) {
      assert.ok(!item.label.toLowerCase().includes(dst.label.toLowerCase()), `${p.title}: a ficha "${item.label}" traz o nome do destino`);
    }
  }
});

test('LG 3.7: trajetórias certa, errada e incompleta do treino', () => {
  for (const p of LG37_PRACTICES) {
    const modelo = p.treino;
    const vazia = corrigir(modelo, respostaInicial(modelo));
    assert.equal(vazia.complete, false, p.title);
    const boa = corrigir(modelo, certa(modelo));
    assert.equal(boa.allCorrect, true, p.title);
    assert.equal(boa.total, fontesDe(modelo).length);
    const ruim = corrigir(modelo, errada(modelo));
    assert.equal(ruim.correct, 0, p.title);
    for (const item of ruim.items) {
      assert.ok(item.chosenWhy, p.title + ': o erro explica a decisão tomada');
      assert.ok(item.expectedLabel && item.expectedWhy, p.title + ': o erro mostra o gabarito e o motivo');
    }
  }
});

test('LG 3.7: no teste da âncora, ponte e força, o selo segue os ajustes do aluno, não o gabarito', () => {
  const r5 = LG37_PRACTICES.find(p => p.nodeId === 'r5');
  const acesas = (modelo, resposta) => saidasDa(modelo, resposta).filter(s => s.acesa).map(s => s.id);
  assert.deepEqual(acesas(r5.treino, {}), []);
  assert.deepEqual(acesas(r5.treino, { ancora: 'tem', ponte: 'comum', forca: 'igual' }), ['ancora', 'ponte', 'forca', 'autorizada']);
  // A resposta certa do treino deixa o selo apagado: a conclusão aperta o texto.
  assert.deepEqual(acesas(r5.treino, certa(r5.treino)), ['ancora', 'ponte']);
  assert.equal(corrigir(r5.treino, { ancora: 'tem', ponte: 'comum', forca: 'igual' }).allCorrect, false);
  // No exemplo, a conclusão é autorizada e o selo acende.
  assert.ok(acesas(r5.exemplo.modelo, certa(r5.exemplo.modelo)).includes('autorizada'));
});

test('LG 3.7: a figura traz um objeto do assunto por peça e só a cor muda com a resposta', () => {
  for (const p of LG37_PRACTICES) for (const modelo of [p.treino, p.exemplo.modelo]) {
    const chaves = chavesDe(modelo);
    for (const chave of chaves) {
      assert.ok(chave in EMBLEMAS_POR_TEMA[TEMA], `${p.title}: sem objeto para ${chave}`);
      assert.ok(EMBLEMAS.includes(emblemaDe(TEMA, chave)), `${p.title}: ${chave}`);
    }
    const nomes = chaves.map(chave => emblemaDe(TEMA, chave));
    assert.equal(new Set(nomes).size, nomes.length, p.title);
    const neutra = lg37Bench(modelo, respostaInicial(modelo));
    assert.match(neutra, /data-cena="inferencia"/);
    assert.deepEqual(emblemasNoSvg(neutra).sort(), [...nomes].sort(), p.title);
    assert.doesNotMatch(neutra, /kit-bench--ok|kit-bench--erro/, p.title + ': nada marcado antes de corrigir');
    // Sem conferir, a resposta certa não pinta nada de verde (a não ser as saídas da simulação).
    if (modelo.mecanica !== 'simular') assert.doesNotMatch(lg37Bench(modelo, certa(modelo)), /kit-bench--ok|kit-bench--erro/, p.title);
    assert.match(lg37Bench(modelo, certa(modelo), { corrigido: true }), /kit-bench--ok/, p.title);
    assert.match(lg37Bench(modelo, errada(modelo), { corrigido: true }), /kit-bench--erro/, p.title);
    assert.deepEqual(emblemasNoSvg(lg37Bench(modelo, errada(modelo), { corrigido: true })).sort(), [...nomes].sort(), p.title);
    assert.equal(modeloDaBancada(modelo, certa(modelo), { corrigido: true }).correcao.allCorrect, true);
  }
});

test('LG 3.7: registrado no app, com atalho, componente e figura temática', () => {
  const noApp = REVISION_ACTIVITIES.filter(a => a.topicId === LG37_TOPIC_ID);
  assert.equal(noApp.length, 6);
  for (const a of noApp) assert.ok(a.revision.kitPractice && a.items.length === 0 && a.modelId === 'revisao:lg-3-7:' + a.nodeId);
  assert.equal(kitPracticeComponentFor(LG37_TOPIC_ID), 'NexoLg37Practice');
  assert.deepEqual(nexoShortcutFor(LG37_TOPIC_ID, false), { visualLabEntry: true, requiresMap: false });
  assert.equal(fidelityOf(LG37_TOPIC_ID).cena, TEMA);
  assert.equal(kitProntoParaAluno(LG37_TOPIC_ID), true);
  const piloto = readFileSync(new URL('../src/components/qb/architect/NexoControlledPilot.jsx', import.meta.url), 'utf8');
  assert.match(piloto, /'lg-3-7': NexoLg37Practice/);
});

test('LG 3.7: os dados de apoio não trazem conteúdo além de ids, títulos e fontes', () => {
  for (const card of cartoes) assert.deepEqual(Object.keys(card).sort(), ['fonte', 'id', 'no']);
  const chaves = new Set();
  const andar = no => { Object.keys(no).forEach(k => chaves.add(k)); (no.f ?? []).forEach(andar); };
  mapa.ramos.forEach(andar);
  assert.deepEqual([...chaves].sort(), ['f', 'id', 't']);
});
