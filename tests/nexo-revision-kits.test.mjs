import test from 'node:test';
import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import { URL } from 'node:url';
import { mechanismForKey } from '../src/lib/cebraspe-v1-taxonomy.js';
import { BRANCO, reduzirCtc } from '../kits-complemento/nexo-revisao-2026-11-28/modelo.js';
import { rccn } from '../kits-complemento/nexo-revisao-2026-11-28/pl-3-1.js';
import { fala } from '../kits-complemento/nexo-revisao-2026-11-28/rf-1-2.js';
import { ti } from '../kits-complemento/nexo-revisao-2026-11-28/ti-5-2.js';
import { ALL_PILOT_ACTIVITIES, pilotNavigator, submitPilotAttempt } from '../src/lib/nexo/controlled-pilot.js';
import { recommendRevision } from '../src/lib/nexo/revision-activities.js';
import { generationSources } from '../src/lib/nexo/generation.js';

const kits = [[rccn, 10, 10, 12], [fala, 19, 10, 11], [ti, 8, 8, 8]];
const enunciados = new Set();

for (const [kit, total, selecionados, praticas] of kits) {
  test(kit.topico + ' vincula a curadoria aos nós e às fontes do mapa original', () => {
    const path = new URL('../src/data/kits/' + kit.materia + '/' + kit.topico + '/mapa.json', import.meta.url);
    const mapa = JSON.parse(readFileSync(path, 'utf8'));
    assert.equal(mapa.topico, kit.topico);
    const oficiais = new Map(mapa.ramos.flatMap(ramo => ramo.f ?? []).map(no => [no.id, no]));
    assert.equal(oficiais.size, total);
    assert.equal(kit.nos.length, selecionados);
    assert.equal(new Set(kit.nos.map(no => no.id)).size, selecionados);
    assert.ok(kit.inicio.every(id => kit.nos.some(no => no.id === id)));
    assert.equal(kit.nos.reduce((soma, no) => soma + no.praticas.length, 0), praticas);
    for (const no of kit.nos) {
      assert.equal(no.referencia, oficiais.get(no.id).x.src);
      assert.equal(no.titulo, oficiais.get(no.id).t);
      assert.ok(no.explicacao.trim());
      if (no.instrumento !== 'ctc') assert.ok(no.visual.length >= 2);
      for (const [destino] of no.saidas ?? []) assert.ok(kit.nos.some(alvo => alvo.id === destino));
      for (const caso of no.praticas) {
        assert.equal(new Set(caso.opcoes).size, 3);
        assert.ok(caso.opcoes[caso.correta]);
        assert.ok(caso.explicacao.trim());
      }
      assert.deepEqual([no.d0.gabarito, no.d7.gabarito].sort(), ['C', 'E']);
      for (const item of [no.d0, no.d7]) {
        assert.ok(mechanismForKey(item.mecanismo, item.gabarito));
        assert.ok(item.explicacao.trim());
        assert.ok(!enunciados.has(item.enunciado));
        enunciados.add(item.enunciado);
      }
    }
  });
}

test('PL 3.1 liga as duas entradas a dez nós e mantém as solenidades em sobreposição com DC 8.2', () => {
  const visitados = new Set();
  function visitar(id) {
    if (visitados.has(id)) return;
    visitados.add(id);
    for (const [destino] of rccn.nos.find(no => no.id === id).saidas) visitar(destino);
  }
  rccn.inicio.forEach(visitar);
  assert.equal(visitados.size, 10);
  const artigos = rccn.nos.flatMap(({ artigos: [a, b] }) => Array.from({ length: b - a + 1 }, (_, i) => a + i));
  assert.deepEqual(artigos, Array.from({ length: 50 }, (_, i) => 22 + i));
  assert.deepEqual(rccn.sobreposicao.artigos, [53, 71]);
  assert.equal(rccn.sobreposicao.topico, 'dc-8-2');
  assert.ok(readFileSync(new URL('../' + rccn.sobreposicao.mapa, import.meta.url), 'utf8').length);
  assert.match(rccn.nos.find(no => no.id === 'r2.1').explicacao, /inauguração e a posse não têm esses oradores/);
});

test('CTC primeiro funde adjacentes, depois remove brancos e preserva repetições separadas', () => {
  const ctc = fala.nos.find(no => no.instrumento === 'ctc');
  assert.equal(reduzirCtc(ctc.exemplos[0]).texto, 'SESSÃO');
  assert.equal(reduzirCtc(ctc.exemplos[1]).texto, 'SESÃO');
  assert.deepEqual(reduzirCtc([BRANCO, BRANCO, 'M', BRANCO, 'M']),
    { fundidos: [BRANCO, 'M', BRANCO, 'M'], texto: 'MM' });
  assert.deepEqual(reduzirCtc([BRANCO, BRANCO]), { fundidos: [BRANCO], texto: '' });
  for (const pratica of ctc.praticas) assert.equal(reduzirCtc(pratica.quadros).texto, pratica.opcoes[pratica.correta]);
});

test('o piloto usa o nó efetivo exato e separa o progresso entre IDs de mapa iguais', () => {
  const revisions = ALL_PILOT_ACTIVITIES.filter(activity => activity.revision);
  assert.equal(revisions.length, 28);
  assert.equal(new Set(revisions.map(activity => activity.progressNodeId)).size, 28);
  for (const activity of revisions) {
    const { subjectId, topicId, nodeId } = activity;
    const path = '../src/data/kits/' + subjectId + '/' + topicId + '/mapa.json';
    const map = JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));
    const [original] = generationSources({ [path]: map }, subjectId, topicId, nodeId);
    const source = { ...original, referenceLevel: 'node', central: true };
    assert.equal(recommendRevision(activity, [source]).status, 'recommended');
    assert.equal(recommendRevision(activity, [{ ...source, topicId: 'outro' }]).status, 'review');
    assert.equal(recommendRevision(activity, [{ ...source, central: false }]).status, 'review');
    assert.equal(recommendRevision(activity, [source, source]).status, 'review');
  }
  const repeated = revisions.filter(activity => activity.nodeId === 'r1.1');
  assert.equal(repeated.length, 2);
  const now = new Date('2026-11-28T15:00:00Z');
  let attempts = {};
  for (const { items: [first, later] } of repeated) {
    attempts = submitPilotAttempt(attempts, later.id, later.gabarito, now);
    attempts = submitPilotAttempt(attempts, first.id, first.gabarito, now);
  }
  const progress = pilotNavigator(attempts, 'conta-teste');
  assert.deepEqual(progress.nodes.map(node => node.nodeId).sort(), repeated.map(activity => activity.progressNodeId).sort());
});

test('os tabuleiros dos dois Tópicos mudam de desfecho com o segundo dado do caso', async () => {
  const { PL31_TOPICS, pl31SequencePuzzle } = await import('../src/lib/nexo/pl31-topic-practices.js');
  const { evaluatePuzzle, validPuzzle } = await import('../src/lib/nexo/association-puzzle.js');
  const [general, solemn] = PL31_TOPICS;
  assert.deepEqual(PL31_TOPICS.map(topic => topic.nodeId), ['r1', 'r2']);

  for (const [first, second] of [
    [pl31SequencePuzzle(general, general.initial), pl31SequencePuzzle(general, { camara: 'sim', senado: 'nao' })],
    ...['inauguracao', 'posse', 'recepcao'].map(tipo => [
      pl31SequencePuzzle(solemn, { tipo, variante: 'sim' }),
      pl31SequencePuzzle(solemn, { tipo, variante: 'nao' }),
    ]),
  ]) {
    assert.ok(validPuzzle(first) && validPuzzle(second));
    assert.equal(first.slots.length, second.slots.length);
    assert.deepEqual(first.pieces, second.pieces);
    const placement = Object.fromEntries(first.slots.map(slot => [slot.id, slot.expected]));
    assert.equal(evaluatePuzzle(first, placement).status, 'correct');
    assert.equal(evaluatePuzzle(second, placement).status, 'incorrect');
    assert.equal(evaluatePuzzle(second, placement).correctCount, second.slots.length - 1);
  }
  assert.equal(pl31SequencePuzzle(general, { camara: 'nao', senado: 'sim' }).slots.at(-1).expected, 'rejeitar');
  assert.equal(pl31SequencePuzzle(general, { camara: 'nao', senado: 'nao' }).slots.at(-1).expected, 'rejeitar');
  for (const topic of PL31_TOPICS) {
    assert.deepEqual(new Set(Object.values(topic.pieces).map(([id]) => id)), new Set(topic.lessons.map(lesson => lesson.id)));
  }
});
