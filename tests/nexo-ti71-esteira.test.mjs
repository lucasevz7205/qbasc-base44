import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { URL } from 'node:url';
import {
  TI71, TI71_CENA, STEPS, activePart, canAdvance, carry, changedParts, choose, extra, figureSvg, goTo,
  initialState, model, nextHint, partsText, recommendTi71Practice, ti71Activities, sigs, synthesis,
} from '../src/lib/nexo/ti71-esteira.js';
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

test('TI 7.1: a prática está ligada ao Tópico e passa pelo validador do mapa salvo', () => {
  const [atividade] = ti71Activities();
  assert.equal(atividade.topicId, 'ti-7-1');
  assert.equal(atividade.subjectId, 'ti');
  assert.equal(atividade.modelId, 'revisao:ti-7-1:ti-7-1-esteira');
  assert.ok(REVISION_ACTIVITIES.some(a => a.modelId === atividade.modelId), 'atividade registrada na revisão');
  const decisao = recommendCuratedRevision(atividade, []);
  assert.equal(decisao.status, 'recommended');
  assert.equal(decisao.orientation.nucleus, TI71.centro);
  assert.ok(nexoShortcutFor('ti-7-1', false), 'atalho do NEXO no Tópico');
});

test('TI 7.1: o validador recusa prática fora do Tópico ou decisão sem apoio no mapa', () => {
  const [atividade] = ti71Activities();
  assert.equal(recommendTi71Practice({ ...atividade, topicId: 'ti-7-2' }).status, 'review');
  const semNo = { ...TI71.chaves, nos: { ...TI71.chaves.nos } };
  delete semNo.nos['0.7.3.2.1'];
  assert.equal(recommendTi71Practice(atividade, semNo).status, 'review');
  const semTrecho = { ...TI71.chaves, nos: { ...TI71.chaves.nos, '0.6.0.0': { t: 'Métrica', prime: '', chaves: [] } } };
  assert.equal(recommendTi71Practice(atividade, semTrecho).status, 'review');
});

test('TI 7.1: cada decisão tem opções completas, pistas e referência', () => {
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

test('TI 7.1: o conteúdo segue o material (protocolo nominal, dias_resposta discreta, mín–máx em 0,5)', () => {
  const certa = STEPS[1].opts.find(o => o.v === 'ok');
  assert.match(certa.t, /dias_resposta discreta/);
  assert.match(certa.fb, /qualitativa nominal/);
  assert.match(STEPS[2].opts.find(o => o.v === 'ok').fb, /\(30 − 10\) ÷ \(50 − 10\) = 0,5/);
  assert.match(STEPS[5].opts.find(o => o.v === 'ok').fb, /não o volume/);
});

test('TI 7.1: só avança com escolha; pistas param no fim; voltar não apaga decisões', () => {
  let s = initialState();
  assert.equal(canAdvance(s), false);
  s = choose(s, 'nao-existe');
  assert.equal(s.d1, null);
  s = choose(s, 'tipos');
  assert.equal(canAdvance(s), true);
  for (let i = 0; i < 5; i++) s = nextHint(s);
  assert.equal(s.hints[1], STEPS[1].hints.length);
  s = goTo(s, 2); s = goTo(s, 1);
  assert.equal(s.d1, 'tipos');
  assert.equal(s.max, 2);
});

test('TI 7.1: cada decisão muda a esteira (modelo, estação ativa e texto das estações)', () => {
  let s = choose(initialState(), 'numero');
  assert.equal(activePart(s), 'tabela');
  assert.match(partsText(model(s))[0].state, /média do protocolo/);
  s = goTo(choose(s, 'tipos'), 2);
  const certo = model(choose(s, 'minmax-left'));
  const interna = model(choose(s, 'minmax-inner'));
  const z = model(choose(s, 'z-left'));
  assert.equal(certo.join, 'left');
  assert.equal(interna.join, 'inner');
  assert.equal(z.scale, 'z');
  assert.match(partsText(interna)[2].state, /sai do painel/);
  assert.ok(changedParts(sigs(certo), sigs(interna)).juncao, 'a junção muda entre externa e interna');
  assert.ok(changedParts(sigs(certo), sigs(z)).escala, 'a escala muda entre mín–máx e escore z');
  assert.deepEqual(changedParts(null, sigs(certo)), {});
});

test('TI 7.1: a leitura final reconhece só o caminho coerente', () => {
  assert.equal(synthesis(caminho('tipos', 'minmax-left', 'hier')).all, true);
  assert.equal(synthesis(caminho('tipos', 'z-left', 'hier')).all, false);
  assert.equal(synthesis(caminho('continua', 'minmax-left', 'hier')).all, false);
  assert.equal(synthesis(caminho('tipos', 'minmax-left', 'sinon')).all, false);
});

test('TI 7.1: as decisões anteriores voltam nas seguintes', () => {
  const s = caminho('numero', 'minmax-inner', 'hier');
  assert.match(carry(s, 2), /protocolo/);
  assert.match(carry(s, 3), /junção interna/);
  assert.match(extra(s, 3, 'hier'), /junção interna/);
  assert.equal(extra(caminho('tipos', 'minmax-left', 'hier'), 3, 'hier'), '');
});

test('TI 7.1: a variação leva a transformação para dentro do destino (ELT)', () => {
  let s = goTo(caminho('tipos', 'minmax-left', 'hier'), 5);
  assert.equal(model(s).flow, 'elt');
  assert.equal(activePart(s), 'fluxo');
  s = choose(s, 'volume');
  assert.match(partsText(model(s))[4].state, /pelo volume/);
  assert.equal(model(goTo(s, 4)).flow, 'etl');
});

test('TI 7.1: a figura é acessível, mostra a cena do assunto e não traz cor solta', () => {
  assert.equal(kitProntoParaAluno('ti-7-1'), true);
  assert.equal(fidelityOf('ti-7-1').cena, TI71_CENA);
  const estados = [initialState(), caminho('tipos', 'minmax-left', 'hier'), caminho('satnom', 'disc-inner', 'kpitudo'),
    goTo(caminho('numero', 'z-left', 'inverte'), 5)];
  for (const s of estados) {
    const svg = figureSvg(model(s), {}, 'teste');
    assert.match(svg, /role="img"/);
    assert.match(svg, /<title id="teste-t">/);
    assert.match(svg, /<desc id="teste-d">1\. Tabela de manifestações/);
    assert.ok(svg.includes('data-cena="' + TI71_CENA + '"'));
    assert.doesNotMatch(svg, /#[0-9a-f]{3,8}\b|rgb\(|fill="(?!none)|stroke="/i, 'cores só por classe do DS');
  }
});

test('TI 7.1: o CSS da esteira usa só tokens do DS', () => {
  const css = readFileSync(new URL('../src/components/qb/architect/nexo-ti71-esteira.css', import.meta.url), 'utf8');
  assert.doesNotMatch(css, /#[0-9a-f]{3,8}\b/i, 'sem hexadecimal');
  assert.doesNotMatch(css, /rgba?\(|hsla?\(/i, 'sem rgb ou hsl');
  assert.match(css, /var\(--surface-paper\)/);
  assert.match(css, /var\(--text-on-paper\)/);
});
