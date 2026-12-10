import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { URL } from 'node:url';
import {
  RF41, RF41_CENA, STEPS, activePart, canAdvance, carry, changedParts, choose, extra, figureSvg, goTo,
  initialState, model, nextHint, partsText, recommendRf41Practice, rf41Activities, sigs, synthesis,
} from '../src/lib/nexo/rf41-bench.js';
import { REVISION_ACTIVITIES, recommendCuratedRevision } from '../src/lib/nexo/revision-activities.js';
import { fidelityOf, kitProntoParaAluno } from '../src/lib/nexo/visual-fidelity.js';
import { nexoShortcutFor } from '../src/lib/nexo/visual-revision-topics.js';

// Percorre as decisões como o aluno: escolhe e segue.
function caminho(d1, d2, d3) {
  let s = initialState();
  s = choose(s, d1); s = goTo(s, 2);
  s = choose(s, d2); s = goTo(s, 3);
  s = choose(s, d3); s = goTo(s, 4);
  return s;
}

test('RF 4.1: a prática está ligada ao Tópico e passa pelo validador do mapa canônico', () => {
  const [atividade] = rf41Activities();
  assert.equal(atividade.topicId, 'rf-4-1');
  assert.equal(atividade.subjectId, 'rf');
  assert.equal(atividade.modelId, 'revisao:rf-4-1:rf-4-1-bancada');
  assert.ok(REVISION_ACTIVITIES.some(a => a.modelId === atividade.modelId), 'atividade registrada na revisão');
  const decisao = recommendCuratedRevision(atividade, []);
  assert.equal(decisao.status, 'recommended');
  assert.equal(decisao.orientation.nucleus, RF41.mapa.centro);
  assert.ok(nexoShortcutFor('rf-4-1', false), 'atalho do NEXO no Tópico');
});

test('RF 4.1: o validador recusa prática fora do Tópico ou decisão sem apoio no mapa', () => {
  const [atividade] = rf41Activities();
  assert.equal(recommendRf41Practice({ ...atividade, topicId: 'rf-4-2' }).status, 'review');
  const mapaSemFonte = { ...RF41.mapa, ramos: RF41.mapa.ramos.map(r => r.id === 'r5' ? { ...r, x: { ...r.x, src: '' } } : r) };
  assert.equal(recommendRf41Practice(atividade, mapaSemFonte).status, 'review');
  const mapaSemRamo = { ...RF41.mapa, ramos: RF41.mapa.ramos.filter(r => r.id !== 'r6') };
  assert.equal(recommendRf41Practice(atividade, mapaSemRamo).status, 'review');
});

test('RF 4.1: cada decisão tem opções completas, pistas e referência', () => {
  for (const [n, S] of Object.entries(STEPS)) {
    assert.ok(S.opts.length >= 3, 'decisão ' + n);
    assert.ok(S.hints.length >= 2, 'pistas da decisão ' + n);
    for (const o of S.opts) {
      for (const campo of ['id', 't', 'w', 'v', 'bench', 'fb', 'refs']) assert.ok(o[campo], n + '/' + o.id + ' sem ' + campo);
      assert.ok(['ok', 'part', 'no', 'cond'].includes(o.v));
    }
    assert.equal(S.opts.filter(o => o.v === 'ok').length, 1, 'uma resposta que sustenta na decisão ' + n);
  }
});

test('RF 4.1: só avança com escolha; pistas param no fim; voltar não apaga decisões', () => {
  let s = initialState();
  assert.equal(canAdvance(s), false);
  s = choose(s, 'nao-existe');
  assert.equal(s.d1, null);
  s = choose(s, 'dever');
  assert.equal(canAdvance(s), true);
  for (let i = 0; i < 5; i++) s = nextHint(s);
  assert.equal(s.hints[1], STEPS[1].hints.length);
  s = goTo(s, 2); s = goTo(s, 1);
  assert.equal(s.d1, 'dever');
  assert.equal(s.max, 2);
});

test('RF 4.1: cada decisão muda a bancada (modelo, peça ativa e texto das peças)', () => {
  let s = choose(initialState(), 'consent');
  assert.equal(activePart(s), 'reel');
  assert.match(partsText(model(s))[0].state, /pino removível/);
  s = goTo(choose(s, 'dever'), 2);
  const local = model(choose(s, 'local'));
  const integral = model(choose(s, 'integral'));
  assert.equal(local.boltOpen, false);
  assert.equal(integral.boltOpen, true);
  assert.equal(integral.island, 'integral');
  assert.equal(activePart(choose(s, 'integral')), 'island');
  assert.ok(changedParts(sigs(local), sigs(integral)).connector, 'o conector muda entre rota local e proposta inteira');
  assert.deepEqual(changedParts(null, sigs(local)), {});
});

test('RF 4.1: a leitura final reconhece só os caminhos coerentes', () => {
  assert.equal(synthesis(caminho('dever', 'local', 'guarda')).all, true);
  assert.equal(synthesis(caminho('dever', 'cond', 'guarda')).all, true);
  assert.equal(synthesis(caminho('dever', 'proibido', 'guarda')).all, false);
  assert.equal(synthesis(caminho('consent', 'local', 'apagar')).all, false);
});

test('RF 4.1: as decisões anteriores voltam nas seguintes', () => {
  const s = caminho('livre', 'integral', 'reter');
  assert.match(carry(s, 2), /fita sem guia/);
  assert.match(carry(s, 3), /servidor do fornecedor/);
  assert.match(extra(s, 2, 'integral'), /fita sem guia/);
  assert.equal(extra(caminho('dever', 'local', 'guarda'), 3, 'guarda'), '');
});

test('RF 4.1: a variação de acesso restrito fecha a tampa do conector', () => {
  let s = goTo(caminho('dever', 'local', 'guarda'), 5);
  const aut = model(choose(s, 'v_aut'));
  assert.equal(aut.cover, true);
  assert.equal(aut.collar, true);
  assert.equal(aut.route, 'blocked');
  s = choose(s, 'v_local');
  assert.equal(model(s).route, 'local');
  assert.equal(activePart(s), 'module');
});

test('RF 4.1: a figura é acessível, mostra a cena do assunto e não traz cor solta', () => {
  assert.equal(kitProntoParaAluno('rf-4-1'), true);
  assert.equal(fidelityOf('rf-4-1').cena, RF41_CENA);
  for (const s of [initialState(), caminho('dever', 'cond', 'guarda'), caminho('consent', 'integral', 'apagar')]) {
    const svg = figureSvg(model(s), {}, 'teste');
    assert.match(svg, /role="img"/);
    assert.match(svg, /<title id="teste-t">/);
    assert.match(svg, /<desc id="teste-d">1\. Entrada do rolo/);
    assert.ok(svg.includes('data-cena="' + RF41_CENA + '"'));
    assert.doesNotMatch(svg, /#[0-9a-f]{3,8}\b|rgb\(|fill="(?!none)|stroke="/i, 'cores só por classe do DS');
  }
});

test('RF 4.1: o CSS da bancada usa só tokens do DS', () => {
  const css = readFileSync(new URL('../src/components/qb/architect/nexo-rf41-bench.css', import.meta.url), 'utf8');
  assert.doesNotMatch(css, /#[0-9a-f]{3,8}\b/i, 'sem hexadecimal');
  assert.doesNotMatch(css, /rgba?\(|hsla?\(/i, 'sem rgb ou hsl');
  assert.match(css, /var\(--surface-paper\)/);
  assert.match(css, /var\(--text-on-paper\)/);
});
