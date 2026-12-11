import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { URL } from 'node:url';
import {
  TI71, TI71_CENA, STEPS, STEP_NAMES, DECISIONS, READING, VARIATIONS, activePart, canAdvance, carry, changedParts,
  choose, extra, figureSvg, goTo, initialState, model, nextHint, partsText, recommendTi71Practice, ti71Activities,
  sigs, synthesis,
} from '../src/lib/nexo/ti71-esteira.js';
import { REVISION_ACTIVITIES, recommendCuratedRevision } from '../src/lib/nexo/revision-activities.js';
import { fidelityOf, kitProntoParaAluno } from '../src/lib/nexo/visual-fidelity.js';
import { nexoShortcutFor } from '../src/lib/nexo/visual-revision-topics.js';

const CERTO = ['dik', 'tipos', 'unic', 'ok', 'minmax-desp', 'hier'];

// Percorre as seis decisões como o aluno: escolhe e segue até a leitura.
function caminho(escolhas) {
  let s = initialState();
  escolhas.forEach((id, i) => { s = goTo(choose(s, id), i + 2); });
  return s;
}
const troca = (i, id) => CERTO.map((x, j) => (j === i ? id : x));
const estacao = (s, key) => partsText(model(s)).find(p => p.key === key).state;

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

test('TI 7.1: o validador recusa prática fora do Tópico ou etapa sem apoio no mapa', () => {
  const [atividade] = ti71Activities();
  assert.equal(recommendTi71Practice({ ...atividade, topicId: 'ti-7-2' }).status, 'review');
  const semNo = { ...TI71.chaves, nos: { ...TI71.chaves.nos } };
  delete semNo.nos['0.7.3.1'];
  assert.equal(recommendTi71Practice(atividade, semNo).status, 'review');
  const semTrecho = { ...TI71.chaves, nos: { ...TI71.chaves.nos, '0.6.0.0': { t: 'Métrica', prime: '', chaves: [] } } };
  assert.equal(recommendTi71Practice(atividade, semTrecho).status, 'review');
});

test('TI 7.1: seis decisões e duas variações, cada uma com opções completas, pistas e página da Etapa 16', () => {
  assert.deepEqual(DECISIONS, [1, 2, 3, 4, 5, 6]);
  assert.equal(READING, 7);
  assert.deepEqual(VARIATIONS, [8, 9]);
  assert.equal(STEP_NAMES.length, 9);
  assert.deepEqual(Object.keys(STEPS).map(Number), [...DECISIONS, ...VARIATIONS]);
  for (const [n, S] of Object.entries(STEPS)) {
    assert.ok(S.opts.length >= 3, 'etapa ' + n);
    assert.ok(S.hints.length >= 2, 'pistas da etapa ' + n);
    for (const o of S.opts) {
      for (const campo of ['id', 't', 'w', 'v', 'bench', 'fb', 'refs']) assert.ok(o[campo], n + '/' + o.id + ' sem ' + campo);
      assert.ok(['ok', 'part', 'no', 'cond'].includes(o.v));
      assert.match(o.refs, /Etapa 16 .*p\. \d/, n + '/' + o.id + ' cita a página');
    }
    assert.equal(S.opts.filter(o => o.v === 'ok').length, 1, 'uma resposta que sustenta na etapa ' + n);
  }
});

test('TI 7.1: nada de caso inventado; os números são os da apostila', () => {
  const fonte = readFileSync(new URL('../src/lib/nexo/ti71-esteira.js', import.meta.url), 'utf8');
  assert.doesNotMatch(fonte, /fictíc|Ouvidoria|R05/i);
  assert.doesNotMatch(TI71.caso + TI71.base, /fictíc/i);
  const ok = n => STEPS[n].opts.find(o => o.v === 'ok');
  assert.match(ok(1).fb, /40% pelo formulário/);
  assert.match(ok(2).t, /dias_resposta discreta/);
  assert.match(ok(2).fb, /não é quantitativo/);
  assert.match(ok(3).fb, /Protocolo 1003 importado duas vezes/);
  assert.match(ok(4).fb, /36 ÷ 4 = 9 dias²/);
  assert.match(ok(5).fb, /\(30 − 10\) ÷ \(50 − 10\) = 20 ÷ 40 = 0,5/);
  assert.match(ok(6).fb, /Número de acessos ao portal/);
  assert.match(ok(8).fb, /ordem e no local da transformação/);
  assert.match(ok(9).fb, /art\. 4º, IV/);
  assert.match(STEPS[9].opts.find(o => o.id === 'pdf').fb, /PDF digitalizado/);
});

test('TI 7.1: só avança com escolha; pistas param no fim; voltar não apaga decisões', () => {
  let s = initialState();
  assert.equal(canAdvance(s), false);
  s = choose(s, 'nao-existe');
  assert.equal(s.d1, null);
  s = choose(s, 'dik');
  assert.equal(canAdvance(s), true);
  for (let i = 0; i < 5; i++) s = nextHint(s);
  assert.equal(s.hints[1], STEPS[1].hints.length);
  s = goTo(s, 2); s = goTo(s, 1);
  assert.equal(s.d1, 'dik');
  assert.equal(s.max, 2);
  assert.equal(goTo(s, 99).step, 9);
});

test('TI 7.1: cada decisão muda a esteira (modelo, estação ativa e texto das estações)', () => {
  let s = choose(initialState(), 'troca');
  assert.equal(activePart(s), 'exportacao');
  assert.match(estacao(s, 'exportacao'), /degraus trocados/);
  s = goTo(choose(s, 'dik'), 2);
  assert.equal(activePart(s), 'tabela');
  assert.match(estacao(choose(s, 'numero'), 'tabela'), /média do protocolo/);
  const t = caminho(CERTO);
  const desp = model(t);
  const piv = model(choose(goTo(t, 5), 'minmax-piv'));
  const z = model(choose(goTo(t, 5), 'z-desp'));
  assert.equal(desp.formato, 'longo');
  assert.equal(piv.formato, 'largo');
  assert.equal(z.escala, 'z');
  assert.ok(changedParts(sigs(desp), sigs(piv)).transformacao, 'o formato muda entre despivotar e pivotar');
  assert.match(estacao(choose(goTo(t, 3), 'consist'), 'limpeza'), /continuam na base/);
  assert.match(estacao(choose(goTo(t, 4), 'unid'), 'medidas'), /sem o quadrado/);
  assert.deepEqual(changedParts(null, sigs(desp)), {});
});

test('TI 7.1: a leitura final reconhece só o caminho coerente', () => {
  assert.equal(caminho(CERTO).step, READING);
  assert.equal(synthesis(caminho(CERTO)).all, true);
  assert.equal(synthesis(caminho(troca(0, 'dikw'))).all, false);
  assert.equal(synthesis(caminho(troca(2, 'media'))).all, false);
  assert.equal(synthesis(caminho(troca(4, 'z-desp'))).all, false);
  assert.equal(synthesis(caminho(troca(5, 'sinon'))).all, false);
});

test('TI 7.1: as decisões anteriores voltam nas seguintes', () => {
  const s = caminho(['dik', 'numero', 'consist', 'minmax', 'minmax-desp', 'hier']);
  assert.match(carry(s, 4), /média do protocolo/);
  assert.match(carry(s, 4), /duplicata do 1003/);
  assert.match(carry(s, 6), /mínimo e máximo/);
  assert.match(extra(s, 6, 'hier'), /peça 4/);
  assert.equal(carry(caminho(CERTO), 4), '');
  assert.equal(extra(caminho(CERTO), 6, 'hier'), '');
});

test('TI 7.1: a variação 1 leva a transformação para dentro do destino (ELT)', () => {
  let s = goTo(caminho(CERTO), 8);
  assert.equal(model(s).fluxo, 'elt');
  assert.equal(activePart(s), 'fluxo');
  s = choose(s, 'volume');
  assert.match(estacao(s, 'fluxo'), /pelo volume/);
  assert.equal(model(goTo(s, READING)).fluxo, 'etl');
});

test('TI 7.1: a variação 2 confere os requisitos de dado aberto', () => {
  let s = goTo(caminho(CERTO), 9);
  assert.equal(activePart(s), 'publicacao');
  assert.match(estacao(s, 'publicacao'), /ainda não publicada/);
  s = choose(s, 'pdf');
  assert.match(estacao(s, 'publicacao'), /não é processável por máquina/);
  assert.match(estacao(choose(s, 'csv'), 'publicacao'), /sem cadastro e com licença aberta/);
});

test('TI 7.1: a figura é acessível, mostra a cena do assunto e não traz cor solta', () => {
  assert.equal(kitProntoParaAluno('ti-7-1'), true);
  assert.equal(fidelityOf('ti-7-1').cena, TI71_CENA);
  const estados = [initialState(), caminho(CERTO), caminho(['troca', 'satnom', 'agreg', 'mediana', 'disc-agreg', 'kpitudo']),
    choose(goTo(caminho(['info', 'numero', 'consist', 'minmax', 'z-desp', 'inverte']), 8), 'elt'),
    choose(goTo(caminho(CERTO), 9), 'licenca')];
  for (const s of estados) {
    const svg = figureSvg(model(s), {}, 'teste');
    assert.match(svg, /role="img"/);
    assert.match(svg, /<title id="teste-t">/);
    assert.match(svg, /<desc id="teste-d">1\. Exportação de manifestações/);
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
