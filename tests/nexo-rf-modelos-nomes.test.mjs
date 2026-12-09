import test from 'node:test';
import { URL } from 'node:url';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  RFN_CARTOES, RFN_NODE_IDS, RFN_NOMES, RFN_PRACTICES, RFN_TOPIC_ID,
  posicoesEsperadas, problemaDeOrdem, problemasDaPratica, recommendRfNomesPractice, rfNomesActivities,
} from '../src/lib/nexo/rf-modelos-nomes.js';
import { corrigir, destinosDo, exemplosDa, respostaInicial, treinosDa } from '../src/lib/nexo/kit-practice-engine.js';
import { RFN_CENA, RFN_ESQUEMAS, RFN_OBJETOS, rfNomesBench } from '../src/lib/nexo/anatomy/rf-nomes-galeria.mjs';
import { REVISION_ACTIVITIES, REVISION_TASKS, recommendCuratedRevision } from '../src/lib/nexo/revision-activities.js';
import { fidelityOf } from '../src/lib/nexo/visual-fidelity.js';

const gabarito = modelo => Object.fromEntries(modelo.itens.map(item => [item.id, item.expected]));
const modelosDe = pratica => [...exemplosDa(pratica).map(exemplo => exemplo.modelo), ...treinosDa(pratica)];

test('as três práticas são sustentadas pelos kits RF 1.1 e RF 1.2', () => {
  assert.deepEqual(RFN_PRACTICES.map(pratica => pratica.nodeId), [...RFN_NODE_IDS]);
  for (const pratica of RFN_PRACTICES) assert.deepEqual(problemasDaPratica(pratica), [], pratica.title);
  const ids = new Set(RFN_CARTOES.map(card => card.id));
  for (const pratica of RFN_PRACTICES) for (const id of pratica.cartoes) assert.ok(ids.has(id), id);
});

test('as atividades entram no Laboratório Visual sem tomar o lugar das bancadas r1 a r6', () => {
  const atividades = rfNomesActivities();
  assert.equal(atividades.length, 3);
  for (const atividade of atividades) {
    assert.equal(atividade.topicId, RFN_TOPIC_ID);
    assert.equal(REVISION_ACTIVITIES.filter(outra => outra.modelId === atividade.modelId).length, 1, atividade.modelId);
    assert.ok(REVISION_TASKS.some(tarefa => tarefa.modelId === atividade.modelId), atividade.modelId);
    const decisao = recommendCuratedRevision(REVISION_ACTIVITIES.find(outra => outra.modelId === atividade.modelId), []);
    assert.equal(decisao.status, 'recommended', decisao.reason);
    assert.equal(decisao.sourceOrigin, 'curated-kit');
  }
  for (const no of ['r1', 'r2', 'r3', 'r4', 'r5', 'r6']) {
    const bancada = REVISION_ACTIVITIES.find(atividade => atividade.modelId === 'revisao:rf-1-2:' + no);
    assert.ok(bancada?.revision.board, no);
    assert.equal(bancada.revision.kitPractice, undefined);
  }
});

test('o validador recusa prática alterada ou de outro Tópico', () => {
  const [atividade] = rfNomesActivities();
  assert.equal(recommendRfNomesPractice({ ...atividade, topicId: 'rf-1-1' }).status, 'review');
  assert.equal(recommendRfNomesPractice({ ...atividade, nodeId: 'r1' }).status, 'review');
  const copia = { ...atividade, revision: { ...atividade.revision, kitPractice: { ...atividade.revision.kitPractice } } };
  assert.equal(recommendRfNomesPractice(copia).status, 'review');
});

test('trajetórias correta, incorreta e incompleta', () => {
  for (const pratica of RFN_PRACTICES) for (const modelo of treinosDa(pratica)) {
    const certo = corrigir(modelo, gabarito(modelo));
    assert.ok(certo.allCorrect && certo.complete, pratica.title);
    const [primeiro] = modelo.itens;
    const outro = destinosDo(modelo).find(destino => destino.value !== primeiro.expected).value;
    const errado = corrigir(modelo, { ...gabarito(modelo), [primeiro.id]: outro });
    assert.equal(errado.allCorrect, false);
    assert.equal(errado.items.find(item => item.id === primeiro.id).ok, false);
    assert.equal(corrigir(modelo, respostaInicial(modelo)).complete, false);
  }
});

test('o gabarito não acompanha a ordem de apresentação', () => {
  for (const pratica of RFN_PRACTICES) for (const modelo of modelosDe(pratica)) {
    assert.equal(problemaDeOrdem(modelo), null, pratica.title + ' · ' + modelo.mecanica);
    assert.ok(new Set(posicoesEsperadas(modelo)).size > 1);
  }
  const [nomes] = RFN_PRACTICES;
  assert.notDeepEqual(posicoesEsperadas(nomes.exemplo.modelo), posicoesEsperadas(nomes.treino).slice(0, 4));
});

test('o exemplo não responde ao treino', () => {
  for (const pratica of RFN_PRACTICES) {
    const doTreino = new Set(treinosDa(pratica).flatMap(modelo => modelo.itens.map(item => item.label)));
    for (const exemplo of exemplosDa(pratica)) {
      for (const item of exemplo.modelo.itens) assert.ok(!doTreino.has(item.label), item.id);
      const ultimo = exemplo.passos.at(-1).resposta;
      assert.ok(corrigir(exemplo.modelo, ultimo).allCorrect, pratica.title + ': o último passo resolve o exemplo');
      assert.deepEqual(exemplo.passos[0].resposta, {});
    }
  }
});

test('a galeria tem esquema para cada nome e só o mostra depois de conferir', () => {
  assert.deepEqual([...RFN_ESQUEMAS].sort(), Object.keys(RFN_NOMES).sort());
  assert.ok(RFN_OBJETOS.length >= 8);
  for (const pratica of RFN_PRACTICES) for (const modelo of modelosDe(pratica)) {
    const vazia = rfNomesBench(modelo, respostaInicial(modelo));
    assert.ok(vazia.includes(`data-cena="${RFN_CENA}"`));
    assert.ok(!vazia.includes('data-esquema='), 'sem esquema antes de qualquer ficha');
    const posta = rfNomesBench(modelo, gabarito(modelo));
    assert.ok(!posta.includes('data-esquema=') && !posta.includes('rfn-ficha kit-bench--') && !posta.includes('✓'), 'sem gabarito antes de conferir');
    const conferida = rfNomesBench(modelo, gabarito(modelo), { corrigido: true });
    const usados = new Set(modelo.itens.map(item => item.expected));
    for (const destino of destinosDo(modelo)) {
      assert.equal(conferida.includes(`data-esquema="${destino.value}"`), usados.has(destino.value), destino.value);
      assert.ok(conferida.includes('>' + destino.curto + '<'), destino.curto);
    }
    assert.equal(conferida.split('class="rfn-ficha kit-bench--ok"').length - 1, modelo.itens.length, 'uma marca de certo por ficha');
    const [primeiro] = modelo.itens;
    const outro = destinosDo(modelo).find(destino => destino.value !== primeiro.expected).value;
    const comErro = rfNomesBench(modelo, { ...gabarito(modelo), [primeiro.id]: outro }, { corrigido: true });
    assert.ok(comErro.includes('✕'));
  }
});

test('registro de verossimilhança e folha de estilo própria', () => {
  const registro = fidelityOf(RFN_TOPIC_ID);
  assert.equal(registro.status, 'tematica');
  assert.ok(registro.objetosReais.some(objeto => objeto.includes('placa com o nome de cada modelo')));
  const css = readFileSync(new URL('../src/components/qb/architect/nexo-rf-nomes-practice.css', import.meta.url), 'utf8');
  for (const trecho of ['container-type: inline-size', 'max-height: 44vh', 'max-height: 30vh', 'position: sticky', '@container (min-width: 720px)']) assert.ok(css.includes(trecho), trecho);
  assert.ok(!css.includes('.lg62-practice'));
});
