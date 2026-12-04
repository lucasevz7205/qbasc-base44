import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { URL } from 'node:url';
import {
  INSTRUMENTOS, PL21P_CASOS, PL21P_EXEMPLO, PL21P_KIT, PL21P_NODE_ID, PL21P_PRACTICE, PL21P_TOPIC_ID, REGIMES, ajustar, cartoesCitados,
  corrigir, estadoDoPlenario, nosCobertos, pl21PlenarioActivities, problemasDaPratica, recommendPl21PlenarioPractice, respostaInicial,
} from '../src/lib/nexo/pl21-plenario-practice.js';
import { assentosDoPlenario, assentosOcupados, pl21PlenarioFigura } from '../src/lib/nexo/anatomy/pl21-plenario-figura.mjs';
import { PL21_NODE_ID, pl21Activities } from '../src/lib/nexo/pl21-comissoes-practice.js';
import { REVISION_ACTIVITIES, recommendCuratedRevision } from '../src/lib/nexo/revision-activities.js';
import { fidelityOf, kitProntoParaAluno } from '../src/lib/nexo/visual-fidelity.js';

const ler = caminho => readFileSync(new URL(caminho, import.meta.url), 'utf8');
const json = caminho => JSON.parse(ler(caminho));
const mapa = json('../src/data/nexo/pl-2-1-plenario/mapa.json');
const cartoes = json('../src/data/nexo/pl-2-1-plenario/cartoes.json');
const gabarito = caso => Object.fromEntries(caso.controles.map(id => [id, INSTRUMENTOS[id].esperado(caso)]));

test('PL 2.1 Plenário: a prática é sustentada pelo mapa e pelos cartões revisados do kit de 2026-12-04', () => {
  assert.deepEqual(problemasDaPratica(), []);
  assert.equal(mapa.topico, PL21P_TOPIC_ID);
  assert.equal(mapa.capitulo_codigo, PL21P_NODE_ID);
  assert.equal(PL21P_NODE_ID, 'ricd-pl-2-1-arts-95-200');
  assert.equal(PL21P_KIT, 'KIT-ARR-PL-2.1-resolucao-n-17-1989-da-camara-dos-deputa-2026-12-04');
  const ids = new Set();
  (function coletar(lista) { for (const no of lista) { ids.add(no.id); coletar(no.f ?? []); } })(mapa.ramos);
  assert.equal(ids.size, 149);
  for (const no of nosCobertos()) assert.ok(ids.has(no), no);
  assert.deepEqual(nosCobertos(), ['r10.3.1', 'r10.4.1', 'r10.5.2', 'r10.5.3', 'r12.3.1', 'r12.4.1', 'r13.2', 'r14.3.1', 'r9.3.1']);
  const porId = new Map(cartoes.map(cartao => [cartao.id, cartao]));
  for (const id of cartoesCitados()) assert.match(porId.get(id).fonte, /^RICD, art\. \d+/, id);
});

test('PL 2.1 Plenário: gabarito de cada caso confere com o texto dos cartões', () => {
  const [ordinaria, nacional, prioridade, pec] = PL21P_CASOS;
  assert.deepEqual(gabarito(ordinaria), { intersticio: 2, adiamento: 5, fala: 5, quorum: 257, redacao: 10 });
  assert.deepEqual(gabarito(nacional), { apoioNacional: 257, quorum: 257, parecerEmendas: 1, redacao: 1 });
  assert.deepEqual(gabarito(prioridade), { intersticio: 2, adiamento: 3, quorum: 257, redacao: 5 });
  assert.deepEqual(gabarito(pec), { adiamento: 5, redacao: 1 });
  assert.deepEqual(gabarito(PL21P_EXEMPLO.caso), { apoio: 171, intersticio: 0, fala: 3, adiamento: 1 });
  const resposta = n => cartoes.find(cartao => cartao.id.endsWith('-c' + n)).resposta.join(' ');
  assert.match(resposta('213'), /Um terço/);
  assert.match(resposta('222'), /Maioria absoluta/);
  assert.match(resposta('330'), /Maioria absoluta/);
  assert.match(resposta('186'), /urgência/);
  assert.match(resposta('187'), /Duas sessões/);
  assert.match(resposta('230'), /Três minutos/);
  assert.match(resposta('301'), /Cinco/);
  assert.match(resposta('310'), /Uma/);
  assert.match(resposta('311'), /Três/);
  assert.match(resposta('312'), /Cinco/);
  assert.match(resposta('235'), /Uma sessão/);
  assert.match(resposta('372'), /Dez/);
  assert.match(resposta('373'), /Uma/);
  assert.match(resposta('374'), /Uma/);
  // Prazos sem cartão próprio (prioridade na redação, ordinária no adiamento) vêm do nó do mapa.
  const no = id => { let achado; (function busca(lista) { for (const n of lista) { if (n.id === id) achado = n; busca(n.f ?? []); } })(mapa.ramos); return achado; };
  assert.match(no('r14.3.1').n, /10 sessões, 5 sessões, 1 sessão/);
  assert.match(no('r12.4.1').n, /Urgente 1 sessão; prioridade 3; ordinária e PEC 5/);
  assert.deepEqual(Object.values(REGIMES).map(regime => [regime.adia, regime.redacao]), [[1, 1], [3, 5], [5, 10], [5, 1]]);
});

test('PL 2.1 Plenário: correção por decisão, com trajetória correta, incorreta e incompleta', () => {
  for (const caso of PL21P_CASOS) {
    const vazia = corrigir(caso, respostaInicial());
    assert.equal(vazia.complete, false);
    assert.equal(vazia.correct, 0);
    const certa = corrigir(caso, gabarito(caso));
    assert.ok(certa.complete && certa.allCorrect, caso.id);
    for (const item of certa.items) assert.equal(item.consequencia, null);
    for (const id of caso.controles) {
      for (const errado of [0, 1, 2, 3, 5, 7, 10, 171, 257].filter(v => v !== gabarito(caso)[id] && v <= INSTRUMENTOS[id].max(caso))) {
        const errada = corrigir(caso, { ...gabarito(caso), [id]: errado });
        assert.equal(errada.correct, errada.total - 1, caso.id + '/' + id);
        const item = errada.items.find(i => i.id === id);
        assert.ok(item.consequencia.length > 20 && item.expectedWhy.length > 20 && item.fonte.startsWith('RICD, art.'), caso.id + '/' + id + '/' + errado);
        assert.doesNotMatch(item.consequencia + item.expectedWhy, /undefined|NaN/);
      }
    }
  }
  const [ordinaria, nacional, , pec] = PL21P_CASOS;
  const por = (caso, troca, id) => corrigir(caso, { ...gabarito(caso), ...troca }).items.find(item => item.id === id).consequencia;
  assert.match(por(ordinaria, { fala: 3 }, 'fala'), /matéria urgente/);
  assert.match(por(ordinaria, { intersticio: 0 }, 'intersticio'), /não é urgente/);
  assert.match(por(ordinaria, { adiamento: 3 }, 'adiamento'), /adiamento da prioridade/);
  assert.match(por(ordinaria, { quorum: 171 }, 'quorum'), /um terço/);
  assert.match(por(nacional, { apoioNacional: 171 }, 'apoioNacional'), /urgência comum/);
  assert.match(por(nacional, { parecerEmendas: 2 }, 'parecerEmendas'), /sem parecer/);
  assert.match(por(pec, { redacao: 5 }, 'redacao'), /entre os urgentes/);
  assert.match(por(pec, { adiamento: 1 }, 'adiamento'), /cinco sessões/);
  // A fonte acompanha o regime: três minutos na urgência (art. 157), cinco na regra geral (art. 174).
  assert.equal(corrigir(PL21P_EXEMPLO.caso, {}).items.find(i => i.id === 'fala').fonte, 'RICD, art. 157, § 3º');
  assert.equal(corrigir(ordinaria, {}).items.find(i => i.id === 'fala').fonte, 'RICD, art. 174, caput');
});

test('PL 2.1 Plenário: ajustar aceita só inteiros na faixa e volta a "não ajustado" com vazio', () => {
  const [caso] = PL21P_CASOS;
  assert.deepEqual(ajustar(caso, {}, 'quorum', 999), { quorum: 513 });
  assert.deepEqual(ajustar(caso, {}, 'quorum', -3), { quorum: 0 });
  assert.deepEqual(ajustar(caso, {}, 'redacao', '12'), { redacao: 12 });
  assert.deepEqual(ajustar(caso, { fala: 2 }, 'fala', ''), {});
});

test('PL 2.1 Plenário: o exemplo resolvido não responde ao treino e o caso não entrega o critério', () => {
  assert.ok(corrigir(PL21P_EXEMPLO.caso, PL21P_EXEMPLO.passos.at(-1).resposta).allCorrect);
  const doExemplo = gabarito(PL21P_EXEMPLO.caso);
  for (const caso of PL21P_CASOS) {
    const doCaso = gabarito(caso);
    for (const id of Object.keys(doExemplo)) if (id in doCaso) assert.notEqual(doCaso[id], doExemplo[id], caso.id + '/' + id);
    assert.doesNotMatch(caso.texto, /terço|décimo|maioria absoluta|metade|\b(uma|duas|três|cinco|dez) (sessão|sessões|minutos)\b|\b(171|257)\b/i);
    assert.notEqual(caso.texto, PL21P_EXEMPLO.caso.texto);
    // Nenhum gabarito é o limite do regulador (o máximo não denuncia a resposta).
    for (const id of caso.controles) assert.ok(doCaso[id] < INSTRUMENTOS[id].max(caso), caso.id + '/' + id);
  }
  assert.ok(PL21P_CASOS.length >= 3, 'variantes para as retomadas');
  assert.equal(new Set(PL21P_CASOS.map(caso => caso.regime)).size, 4, 'os quatro regimes aparecem no treino');
});

test('PL 2.1 Plenário: a figura desenha o mesmo estado que a correção usa, sem gabarito antes de verificar', () => {
  assert.equal(assentosDoPlenario().length, 57);
  assert.equal(assentosOcupados(513, 513), 57);
  assert.equal(assentosOcupados(0, 513), 0);
  for (const caso of [PL21P_EXEMPLO.caso, ...PL21P_CASOS]) {
    const vazio = pl21PlenarioFigura(estadoDoPlenario(caso, respostaInicial()));
    assert.match(vazio, /data-cena="plenario"/);
    assert.equal((vazio.match(/class="pl21-f-cadeira"/g) ?? []).length, 57);
    assert.doesNotMatch(vazio, /data-ok|is-ok|is-erro|is-ocupada|is-cheio|pl21-f-setor/);
    const primeiro = caso.controles[0];
    const resposta = { ...gabarito(caso), [primeiro]: gabarito(caso)[primeiro] + 1 };
    const antes = pl21PlenarioFigura(estadoDoPlenario(caso, resposta));
    assert.doesNotMatch(antes, /data-ok|is-ok|is-erro/);
    for (const id of caso.controles) assert.match(antes, new RegExp(`data-instrumento="${id}" data-valor="${resposta[id]}"`), caso.id + '/' + id);
    const cheios = ['intersticio', 'adiamento', 'parecerEmendas', 'redacao'].filter(id => id in resposta).reduce((soma, id) => soma + resposta[id], 0);
    assert.equal((antes.match(/is-cheio/g) ?? []).length, cheios, caso.id);
    if ('quorum' in resposta) assert.equal((antes.match(/is-ocupada/g) ?? []).length, assentosOcupados(resposta.quorum, 513));
    assert.equal(antes.includes('pl21-f-setor'), 'fala' in resposta);
    const depois = pl21PlenarioFigura(estadoDoPlenario(caso, resposta, { corrigido: true }));
    assert.equal((depois.match(/data-ok="true"/g) ?? []).length, caso.controles.length - 1);
    assert.equal((depois.match(/data-ok="false"/g) ?? []).length, 1);
    assert.match(depois, new RegExp(`data-instrumento="${primeiro}" data-valor="${resposta[primeiro]}" data-ok="false"`));
    assert.match(depois, new RegExp('>' + REGIMES[caso.regime].carimbo + '<'));
    // Requerimento só quando o caso pede assinaturas; senão, a Ordem do Dia.
    assert.equal(depois.includes('REQUERIMENTO'), caso.controles.some(id => id.startsWith('apoio')));
    assert.equal(depois.includes('ORDEM DO DIA'), !caso.controles.some(id => id.startsWith('apoio')));
  }
  assert.match(pl21PlenarioFigura(estadoDoPlenario(PL21P_CASOS[0], {})), /viewBox="0 0 480 300"/);
});

test('PL 2.1 Plenário: registrada no app ao lado da prática das Comissões, cada uma com seu validador', () => {
  const [atividade] = pl21PlenarioActivities();
  const [comissoes] = pl21Activities();
  assert.equal(atividade.modelId, 'revisao:pl-2-1:ricd-pl-2-1-arts-95-200');
  assert.notEqual(PL21P_NODE_ID, PL21_NODE_ID);
  assert.equal(REVISION_ACTIVITIES.filter(a => a.modelId === atividade.modelId).length, 1);
  assert.equal(REVISION_ACTIVITIES.filter(a => a.modelId === comissoes.modelId).length, 1);
  assert.equal(recommendPl21PlenarioPractice(atividade).status, 'recommended');
  assert.equal(recommendCuratedRevision(atividade, [], null).status, 'recommended');
  assert.equal(recommendCuratedRevision(comissoes, [], null).status, 'recommended');
  assert.match(recommendCuratedRevision(atividade, [], null).reference, /art\. 196/);
  assert.equal(recommendPl21PlenarioPractice({ ...atividade, topicId: 'pl-3-1' }).status, 'review');
  assert.equal(recommendPl21PlenarioPractice({ ...atividade, nodeId: PL21_NODE_ID }).status, 'review');
  assert.equal(recommendPl21PlenarioPractice(comissoes).status, 'review');
  assert.ok(fidelityOf('pl-2-1').cenas.includes(PL21P_PRACTICE.cena));
  assert.ok(fidelityOf('pl-2-1').objetosDoPlenario.length >= 6);
  assert.equal(kitProntoParaAluno('pl-2-1'), true);
  assert.equal(PL21P_PRACTICE.mecanica, 'ajustar quantidades');
});

test('PL 2.1 Plenário: mesma interface e folha de estilo da prática do Tópico, sem múltipla escolha nem gravação', () => {
  const css = ler('../src/components/qb/architect/nexo-pl21-practice.css');
  assert.match(css, /\.pl21-practice \{ container-type: inline-size; \}/);
  assert.match(css, /\.pl21-sala svg \{ max-height: 44vh/);
  assert.match(css, /@container \(max-width: 719\.98px\)[\s\S]*position: sticky[\s\S]*max-height: 30vh/);
  assert.match(css, /@container \(min-width: 720px\)[\s\S]*grid-template-columns[\s\S]*position: sticky/);
  for (const classe of ['pl21-f-tique', 'pl21-f-setor', 'pl21-f-relogio', 'pl21-f-tribuna', 'pl21-f-pauta-linhas']) assert.ok(css.includes('.' + classe), classe);
  const jsx = ler('../src/components/qb/architect/NexoPl21Practice.jsx');
  assert.doesNotMatch(jsx, /type="radio"|type="checkbox"|<select|localStorage|submitPilotAttempt|buildAnswerRecord/);
  assert.match(jsx, /type="number"/);
  assert.match(jsx, /plenario: \{[\s\S]*estadoDoPlenario[\s\S]*pl21PlenarioFigura/);
});
