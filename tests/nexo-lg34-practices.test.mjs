import { URL } from 'node:url';
import { test } from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import {
  LG34_PRACTICES, LG34_SOURCES, casosDoTreino, gradeLg34, lg34Activities, recommendLg34Practice,
} from '../src/lib/nexo/lg34-practices.js';
import { FORA, descricaoDaFolha, direcaoDoFio, folhaLg34, parseTexto } from '../src/lib/nexo/anatomy/lg34-folha.mjs';
import { recommendCuratedRevision } from '../src/lib/nexo/revision-activities.js';
import { nexoShortcutFor } from '../src/lib/nexo/visual-revision-topics.js';
import { fidelityOf, kitProntoParaAluno } from '../src/lib/nexo/visual-fidelity.js';

// Dados de teste: respostas montadas aqui, nunca lidas de uma conta.
const gabarito = caso => Object.fromEntries(caso.decisoes.map(d => [d.id, d.tipo === 'ligar' ? [...d.expected] : d.expected]));
const errada = caso => Object.fromEntries(caso.decisoes.map(d => {
  if (d.tipo === 'forma') return [d.id, d.options.find(o => o.value !== d.expected).value];
  const outro = parseTexto(caso.texto).find(s => s.tipo === 'alvo' && !d.expected.includes(s.id));
  return [d.id, [outro.id]];
}));
const todosOsCasos = LG34_PRACTICES.flatMap(p => casosDoTreino(p).map(caso => ({ pratica: p, caso })));

test('LG 3.4 tem uma prática por Tópico direto do Núcleo (r1 a r6)', () => {
  assert.deepEqual(LG34_PRACTICES.map(p => p.nodeId), ['r1', 'r2', 'r3', 'r4', 'r5', 'r6']);
  for (const activity of lg34Activities()) {
    assert.equal(activity.topicId, 'lg-3-4');
    assert.equal(activity.subjectId, 'lg');
    assert.equal(activity.modelId, 'revisao:lg-3-4:' + activity.nodeId);
    assert.ok(activity.revision.anatomyPractice);
  }
});

test('cada prática só é recomendada quando o kit revisado a sustenta', () => {
  for (const activity of lg34Activities()) {
    const decisao = recommendLg34Practice(activity);
    assert.equal(decisao.status, 'recommended', activity.label + ': ' + decisao.reason);
    assert.ok(decisao.reference.startsWith(LG34_SOURCES[0]));
    assert.equal(decisao.orientation.topic, activity.label);
    assert.equal(recommendCuratedRevision(activity, [], activity.revision.anatomyPractice).sourceOrigin, 'curated-kit');
  }
});

test('citação de cartão de outro Tópico, cartão inexistente, nó alheio e nó trocado são recusados', () => {
  const [primeira] = lg34Activities();
  for (const mudar of [
    a => a.revision.anatomyPractice.cartoes.push('lg-3-4-c71'),
    a => a.revision.anatomyPractice.cartoes.push('lg-3-4-c99'),
    a => a.revision.anatomyPractice.nos.push('r6.1'),
    a => { a.nodeId = 'r9'; },
    a => { a.topicId = 'lg-3-2'; },
  ]) {
    const adulterada = JSON.parse(JSON.stringify(primeira));
    mudar(adulterada);
    assert.equal(recommendLg34Practice(adulterada).status, 'review');
  }
});

test('o atalho do NEXO abre o LG 3.4 e a figura é declarada temática', () => {
  assert.equal(nexoShortcutFor('lg-3-4', false).requiresMap, false);
  assert.equal(kitProntoParaAluno('lg-3-4'), true);
  assert.equal(fidelityOf('lg-3-4').cena, 'folha');
});

test('a marcação do texto vira segmentos e a direção do fio sai da posição no texto', () => {
  const segs = parseTexto('{a1|O relator} leu. <m1|Ele> disse <m2|isto>: {a2|sim}. A mesa,<m3|> não. [s1] fim.');
  assert.deepEqual(segs.filter(s => s.tipo !== 'texto').map(s => s.tipo + ':' + s.id), ['alvo:a1', 'marca:m1', 'marca:m2', 'alvo:a2', 'lacuna:m3', 'slot:s1']);
  assert.equal(direcaoDoFio(segs, 'm1', 'a1'), 'tras');
  assert.equal(direcaoDoFio(segs, 'm2', 'a2'), 'frente');
  assert.equal(direcaoDoFio(segs, 'm1', FORA), 'fora');
});

test('todo caso é bem formado: gabarito existe no texto e toda decisão tem lugar na folha', () => {
  for (const { pratica, caso } of [...todosOsCasos, ...LG34_PRACTICES.map(p => ({ pratica: p, caso: p.exemplo }))]) {
    const segs = parseTexto(caso.texto);
    const ids = new Set(segs.map(s => s.id).filter(Boolean));
    assert.equal(ids.size, segs.filter(s => s.id).length, pratica.nodeId + ': id repetido no texto');
    for (const d of caso.decisoes) {
      const seg = segs.find(s => s.id === d.id);
      assert.ok(seg, pratica.nodeId + ': ' + d.id + ' sem lugar no texto');
      assert.equal(seg.tipo === 'slot', d.tipo === 'forma');
      if (d.tipo === 'ligar' && d.expected) for (const alvo of d.expected) assert.ok(alvo === FORA ? caso.fora : segs.some(s => s.tipo === 'alvo' && s.id === alvo), pratica.nodeId + ': ' + alvo);
      for (const chave of Object.keys(d.erros ?? {})) for (const alvo of chave.split('+')) assert.ok(alvo === FORA || ids.has(alvo), pratica.nodeId + ': erro sem alvo ' + alvo);
      if (d.tipo === 'forma' && d.options) assert.equal(d.options.filter(o => o.value === d.expected).length, 1);
    }
  }
});

test('o gabarito acerta tudo; a resposta errada erra tudo e explica o motivo e o gabarito', () => {
  for (const { pratica, caso } of todosOsCasos) {
    const certo = gradeLg34(caso, gabarito(caso));
    assert.ok(certo.complete && certo.allCorrect, pratica.nodeId);
    const errado = gradeLg34(caso, errada(caso));
    assert.equal(errado.correct, 0, pratica.nodeId);
    for (const item of errado.items) {
      assert.ok(item.chosenWhy && item.expectedWhy && item.expectedLabel, pratica.nodeId + ' ' + item.id);
      assert.notEqual(item.chosenWhy, item.expectedWhy);
    }
    assert.equal(gradeLg34(caso, {}).complete, false);
  }
});

test('a forma vicária exige o predicado inteiro: só o substantivo é erro com explicação própria', () => {
  const caso = LG34_PRACTICES[2].treino;
  const parcial = gradeLg34(caso, { ...gabarito(caso), m3: ['a3'] });
  const item = parcial.items.find(i => i.id === 'm3');
  assert.equal(item.ok, false);
  assert.match(item.chosenWhy, /Faltou o verbo/);
  assert.equal(gradeLg34(caso, { ...gabarito(caso), m3: ['a3', 'a2'] }).allCorrect, true);
});

test('a folha desenha o que o modelo corrige: neutra antes de conferir, ✓ e ✕ só depois', () => {
  const caso = LG34_PRACTICES[0].treino;
  const respostas = { ...gabarito(caso), m1: ['a2'] };
  const antes = folhaLg34(caso, respostas, { ativa: 'm2' });
  assert.equal(antes.cena, 'folha');
  assert.ok(antes.fios.every(f => f.estado === 'neutro'));
  assert.deepEqual(antes.fios.map(f => f.direcao), ['tras', 'frente', 'fora']);
  assert.equal(antes.segmentos.find(s => s.id === 'm2').estado, 'ativa');
  assert.equal(antes.segmentos.find(s => s.id === 's1').t, 'Esse');
  assert.equal(antes.fora.ligacoes.length, 1);
  assert.match(descricaoDaFolha(antes), /Forma 3 ligada a fora do texto/);
  const depois = folhaLg34(caso, respostas, { resultado: gradeLg34(caso, respostas) });
  assert.deepEqual(depois.fios.map(f => f.estado), ['erro', 'ok', 'ok']);
  assert.equal(depois.segmentos.find(s => s.id === 'm1').estado, 'erro');
  assert.equal(folhaLg34(caso).fios.length, 0);
  assert.equal(folhaLg34(caso).segmentos.find(s => s.id === 's1').vazio, true);
});

test('o exemplo não responde ao treino, e as variantes são casos distintos', () => {
  for (const pratica of LG34_PRACTICES) {
    const textos = [pratica.exemplo, ...casosDoTreino(pratica)].map(c => c.texto);
    assert.equal(new Set(textos).size, textos.length, pratica.nodeId);
    assert.ok(casosDoTreino(pratica).length >= 2, pratica.nodeId + ' sem variante');
    const frases = pratica.exemplo.texto.replace(/[{}<>[\]]|[ams]\d+\|/g, '').split(/[.;:] /);
    for (const caso of casosDoTreino(pratica)) {
      const limpo = caso.texto.replace(/[{}<>[\]]|[ams]\d+\|/g, '');
      for (const frase of frases.filter(f => f.length > 25)) assert.ok(!limpo.includes(frase), pratica.nodeId + ': frase do exemplo repetida no treino');
    }
    assert.ok(pratica.exemplo.passos.length >= 2);
    for (const passo of pratica.exemplo.passos) assert.ok(passo.acao && passo.efeito && passo.porque);
  }
});

test('o enunciado do treino não entrega o gabarito nem o nome do mecanismo de cada forma', () => {
  for (const { pratica, caso } of todosOsCasos) {
    for (const d of caso.decisoes) assert.doesNotMatch(d.label, /anáfora|catáfora|exófora|vicária|hiperônimo|encapsul|indireta/i, pratica.nodeId + ' ' + d.id);
  }
});

test('a folha de estilo própria repete o bloco da figura condensada', () => {
  const css = readFileSync(new URL('../src/components/qb/architect/nexo-lg34-practice.css', import.meta.url), 'utf8');
  for (const trecho of ['container-type: inline-size', '@container (max-width: 719.98px)', '@container (min-width: 720px)', 'position: sticky', 'max-height: 44vh', 'max-height: 30vh']) {
    assert.ok(css.includes(trecho), trecho);
  }
});
