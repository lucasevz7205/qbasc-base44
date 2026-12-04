import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { URL } from 'node:url';
import {
  INSTRUMENTOS, PL21_CASOS, PL21_EXEMPLO, PL21_NODE_ID, PL21_PRACTICE, PL21_TOPIC_ID, ajustar, cartoesCitados, corrigir,
  estadoDaSala, nosCobertos, pl21Activities, problemasDaPratica, recommendPl21Practice, respostaInicial,
} from '../src/lib/nexo/pl21-comissoes-practice.js';
import { cadeirasDa, pl21ComissaoFigura } from '../src/lib/nexo/anatomy/pl21-comissao-figura.mjs';
import { REVISION_ACTIVITIES, recommendCuratedRevision } from '../src/lib/nexo/revision-activities.js';
import { nexoShortcutFor } from '../src/lib/nexo/visual-revision-topics.js';
import { fidelityOf, kitProntoParaAluno } from '../src/lib/nexo/visual-fidelity.js';

const ler = caminho => readFileSync(new URL(caminho, import.meta.url), 'utf8');
const json = caminho => JSON.parse(ler(caminho));
const mapa = json('../src/data/nexo/pl-2-1-comissoes/mapa.json');
const cartoes = json('../src/data/nexo/pl-2-1-comissoes/cartoes.json');
const gabarito = caso => Object.fromEntries(caso.controles.map(id => [id, INSTRUMENTOS[id].esperado(caso)]));

test('PL 2.1: a prática é sustentada pelo mapa e pelos cartões revisados do kit', () => {
  assert.deepEqual(problemasDaPratica(), []);
  assert.equal(mapa.topico, PL21_TOPIC_ID);
  assert.equal(mapa.capitulo_codigo, PL21_NODE_ID);
  const ids = new Set();
  (function coletar(lista) { for (const no of lista) { ids.add(no.id); coletar(no.f ?? []); } })(mapa.ramos);
  for (const no of nosCobertos()) assert.ok(ids.has(no), no);
  const porId = new Map(cartoes.map(cartao => [cartao.id, cartao]));
  for (const id of cartoesCitados()) assert.match(porId.get(id).fonte, /^RICD, art\. \d+/, id);
  assert.equal(cartoes.length, 251);
});

test('PL 2.1: gabarito de cada caso confere com o texto dos cartões', () => {
  const [conclusiva, urgencia, esgotado] = PL21_CASOS;
  assert.deepEqual(gabarito(conclusiva), { abertura: 21, deliberacao: 22, comissao: 40, relator: 20, vista: 2, recurso: 5 });
  assert.deepEqual(gabarito(urgencia), { abertura: 18, deliberacao: 18, comissao: 5, vista: 0 });
  assert.deepEqual(gabarito(esgotado), { abertura: 14, deliberacao: 15, comissao: 40, relator: 20, avocacao: 5, vista: 2 });
  const resposta = c => cartoes.find(cartao => cartao.id.endsWith('-c' + c)).resposta.join(' ');
  assert.match(resposta('138'), /Metade dos membros/);
  assert.match(resposta('199'), /Maioria absoluta/);
  assert.match(resposta('139'), /Cinco sessões/);
  assert.match(resposta('172'), /Dez sessões/);
  assert.match(resposta('173'), /Quarenta sessões/);
  assert.match(resposta('171'), /Metade/);
  assert.match(resposta('217'), /Duas sessões/);
  assert.match(resposta('218'), /Urgência/);
  assert.match(resposta('178'), /Duas sessões/);
  assert.match(resposta('179'), /Cinco sessões/);
  assert.match(resposta('226'), /Cinco sessões/);
});

test('PL 2.1: correção por decisão, com trajetória correta, incorreta e incompleta', () => {
  for (const caso of PL21_CASOS) {
    const vazia = corrigir(caso, respostaInicial());
    assert.equal(vazia.complete, false);
    assert.equal(vazia.correct, 0);
    const certa = corrigir(caso, gabarito(caso));
    assert.ok(certa.complete && certa.allCorrect, caso.id);
    const errada = corrigir(caso, { ...gabarito(caso), deliberacao: Math.ceil(caso.membros / 2) - 1, comissao: 10 });
    assert.equal(errada.correct, errada.total - 2, caso.id);
    for (const item of errada.items.filter(i => !i.ok)) {
      assert.ok(item.consequencia.length > 20 && item.expectedWhy.length > 20 && item.fonte.startsWith('RICD, art.'), item.id);
    }
    for (const item of certa.items) assert.equal(item.consequencia, null);
  }
  const [conclusiva] = PL21_CASOS;
  const troca = corrigir(conclusiva, { ...gabarito(conclusiva), deliberacao: 21, vista: 5, recurso: 2, relator: 40 });
  const por = id => troca.items.find(item => item.id === id).consequencia;
  assert.match(por('deliberacao'), /só a metade/);
  assert.match(por('vista'), /recurso/);
  assert.match(por('recurso'), /vista/);
  assert.match(por('relator'), /prazo inteiro/);
});

test('PL 2.1: ajustar aceita só inteiros na faixa e volta a "não ajustado" com vazio', () => {
  const [caso] = PL21_CASOS;
  assert.deepEqual(ajustar(caso, {}, 'abertura', 99), { abertura: 42 });
  assert.deepEqual(ajustar(caso, {}, 'abertura', -3), { abertura: 0 });
  assert.deepEqual(ajustar(caso, {}, 'comissao', '12'), { comissao: 12 });
  assert.deepEqual(ajustar(caso, { vista: 2 }, 'vista', ''), {});
});

test('PL 2.1: o exemplo resolvido não responde ao treino e o caso não entrega o critério', () => {
  assert.ok(corrigir(PL21_EXEMPLO.caso, PL21_EXEMPLO.passos.at(-1).resposta).allCorrect);
  const doExemplo = gabarito(PL21_EXEMPLO.caso);
  for (const caso of PL21_CASOS) {
    assert.notEqual(caso.regime, PL21_EXEMPLO.caso.regime);
    const doCaso = gabarito(caso);
    for (const id of Object.keys(doExemplo)) if (id in doCaso) assert.notEqual(doCaso[id], doExemplo[id], caso.id + '/' + id);
    assert.doesNotMatch(caso.texto, /metade|maioria absoluta|\b(cinco|dez|quarenta|duas)\b/i);
  }
  assert.ok(PL21_CASOS.length >= 3, 'variantes para as retomadas');
});

test('PL 2.1: a figura desenha o mesmo estado que a correção usa, sem gabarito antes de verificar', () => {
  for (const caso of PL21_CASOS) {
    assert.equal(cadeirasDa(caso.membros).length, caso.membros);
    const vazio = pl21ComissaoFigura(estadoDaSala(caso, respostaInicial()));
    assert.match(vazio, /data-cena="comissao"/);
    assert.equal((vazio.match(/class="pl21-f-cadeira"/g) ?? []).length, caso.membros);
    assert.doesNotMatch(vazio, /data-ok|is-ok|is-erro|is-ocupada|pl21-f-sessao [nd]/);
    const resposta = { ...gabarito(caso), deliberacao: 3 };
    const antes = pl21ComissaoFigura(estadoDaSala(caso, resposta));
    assert.doesNotMatch(antes, /data-ok|is-ok|is-erro/);
    assert.equal((antes.match(/is-ocupada/g) ?? []).length, 3);
    assert.equal((antes.match(/class="pl21-f-sessao no-prazo/g) ?? []).length, resposta.comissao);
    if ('relator' in resposta) assert.equal((antes.match(/pl21-f-sessao[^"]* do-relator"/g) ?? []).length, resposta.relator);
    const depois = pl21ComissaoFigura(estadoDaSala(caso, resposta, { corrigido: true }));
    assert.equal((depois.match(/data-ok="true"/g) ?? []).length, caso.controles.length - 1);
    assert.equal((depois.match(/data-ok="false"/g) ?? []).length, 1);
    assert.match(depois, /data-instrumento="deliberacao" data-valor="3" data-ok="false"/);
    for (const id of ['vista', 'avocacao', 'recurso']) assert.equal(depois.includes(`data-instrumento="${id}"`), caso.controles.includes(id), id);
  }
  const svg = pl21ComissaoFigura(estadoDaSala(PL21_CASOS[1], {}));
  assert.match(svg, />URGÊNCIA</);
  assert.match(svg, /viewBox="0 0 480 300"/);
});

test('PL 2.1: registrada no app, com atalho, validador e figura temática', () => {
  const [atividade] = pl21Activities();
  assert.ok(REVISION_ACTIVITIES.some(a => a.modelId === atividade.modelId));
  assert.equal(atividade.modelId, 'revisao:pl-2-1:' + PL21_NODE_ID);
  assert.equal(recommendPl21Practice(atividade).status, 'recommended');
  assert.equal(recommendCuratedRevision(atividade, [], null).status, 'recommended');
  assert.equal(recommendPl21Practice({ ...atividade, topicId: 'pl-3-1' }).status, 'review');
  assert.equal(recommendPl21Practice({ ...atividade, nodeId: 'r1' }).status, 'review');
  assert.equal(nexoShortcutFor('pl-2-1', false).visualLabEntry, true);
  assert.equal(fidelityOf('pl-2-1').cena, 'comissao');
  assert.equal(kitProntoParaAluno('pl-2-1'), true);
  assert.equal(PL21_PRACTICE.mecanica, 'ajustar quantidades');
});

test('PL 2.1: folha de estilo própria repete o bloco da figura condensada e não há múltipla escolha', () => {
  const css = ler('../src/components/qb/architect/nexo-pl21-practice.css');
  assert.match(css, /\.pl21-practice \{ container-type: inline-size; \}/);
  assert.match(css, /\.pl21-sala svg \{ max-height: 44vh/);
  assert.match(css, /@container \(max-width: 719\.98px\)[\s\S]*position: sticky[\s\S]*max-height: 30vh/);
  assert.match(css, /@container \(min-width: 720px\)[\s\S]*grid-template-columns[\s\S]*position: sticky/);
  const jsx = ler('../src/components/qb/architect/NexoPl21Practice.jsx');
  assert.doesNotMatch(jsx, /type="radio"|type="checkbox"|<select|localStorage|submitPilotAttempt|buildAnswerRecord/);
  assert.match(jsx, /type="number"/);
});
