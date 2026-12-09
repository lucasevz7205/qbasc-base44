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
import { ti53 } from '../kits-complemento/nexo-revisao-2026-11-28/ti-5-3.js';
import { evaluatePuzzle, placePiece, shufflePuzzlePieces } from '../src/lib/nexo/association-puzzle.js';
import { KIT_PUZZLES, getKitPuzzleSource } from '../src/lib/nexo/kit-visuals.js';
import { generationSources } from '../src/lib/nexo/generation.js';

// (auditoria 09/12) o mapa do ti-5-2 passou de 8 para 19 nós de 2º nível; a curadoria NEXO segue com os 8 antigos.
const kits = [[rccn, 19, 10], [fala, 19, 10], [ti, 19, 8]];
// (auditoria 09/12) Tópicos novos ainda sem prática NEXO (pendência): r6 e r7 do ti-5-2; r7 do ti-5-3.
const TI52_SEM_PRATICA = ['r6', 'r7'];
const TI53_SEM_PRATICA = ['-r7'];
const enunciados = new Set();

for (const [kit, total, selecionados] of kits) {
  test(kit.topico + ' vincula a curadoria aos nós e às fontes do mapa original', () => {
    const path = new URL('../src/data/kits/' + kit.materia + '/' + kit.topico + '/mapa.json', import.meta.url);
    const mapa = JSON.parse(readFileSync(path, 'utf8'));
    assert.equal(mapa.topico, kit.topico);
    const oficiais = new Map(mapa.ramos.flatMap(ramo => ramo.f ?? []).map(no => [no.id, no]));
    assert.equal(oficiais.size, total);
    assert.equal(kit.nos.filter(no=>oficiais.has(no.id)).length, selecionados);
    assert.equal(new Set(kit.nos.map(no => no.id)).size, kit.nos.length);
    assert.ok(kit.inicio.every(id => kit.nos.some(no => no.id === id)));
    for (const no of kit.nos.filter(no=>oficiais.has(no.id))) {
      assert.equal(no.referencia, oficiais.get(no.id).x.src);
      assert.equal(no.titulo, oficiais.get(no.id).t);
      assert.ok(no.explicacao.trim());
      if (no.instrumento !== 'ctc' && !no.boards) assert.ok(no.visual.length >= 2);
      for (const [destino] of no.saidas ?? []) assert.ok(kit.nos.some(alvo => alvo.id === destino));
      assert.ok(!Object.hasOwn(no, "praticas"));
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
});

test('o piloto usa o nó efetivo exato e separa o progresso entre IDs de mapa iguais', () => {
  const revisions = ALL_PILOT_ACTIVITIES.filter(activity => activity.revision && activity.items.length);
  assert.equal(new Set(revisions.map(activity => activity.progressNodeId)).size, revisions.length);
  const repeated = revisions.filter(activity => activity.nodeId === 'r1.1' && ['pl', 'ti'].includes(activity.subjectId) && activity.topicId !== 'ti-5-3').slice(0,2);
  assert.equal(repeated.length, 2);
  for (const activity of repeated) {
    const { subjectId, topicId, nodeId } = activity;
    const path = '../src/data/kits/' + subjectId + '/' + topicId + '/mapa.json';
    const map = JSON.parse(readFileSync(new URL(path, import.meta.url), 'utf8'));
    const sources = generationSources({ [path]: map }, subjectId, topicId).map(source => ({ ...source, referenceLevel: 'node', central: true }));
    const source = sources.find(row=>row.nodeId===nodeId);
    assert.equal(recommendRevision(activity, sources).status, 'recommended');
    assert.equal(recommendRevision(activity, [{ ...source, topicId: 'outro' }]).status, 'review');
    assert.equal(recommendRevision(activity, [source, source]).status, 'review');
  }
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

test('as seis seções de Sessões em Geral têm dois tabuleiros independentes e correção por caso', async () => {
  const { PL31_SECTION_PRACTICES, pl31SequencePuzzle } = await import('../src/lib/nexo/pl31-topic-practices.js');
  const { evaluatePuzzle, validPuzzle } = await import('../src/lib/nexo/association-puzzle.js');
  assert.deepEqual(PL31_SECTION_PRACTICES.map(section => section.nodeId), ['r1.1', 'r1.2', 'r1.3', 'r1.4', 'r1.5', 'r1.6']);
  for (const section of PL31_SECTION_PRACTICES) {
    assert.equal(section.topicNodeId, 'r1');
    assert.equal(section.controls[0].options.length, 2);
    const boards = section.controls[0].options.map(([recorte]) => pl31SequencePuzzle(section, { recorte }));
    assert.notDeepEqual(boards[0].slots, boards[1].slots);
    for (const board of boards) {
      assert.equal(board.reviewTogether, true);
      assert.ok(validPuzzle(board));
      assert.ok(board.slots.length >= 4);
      assert.ok(board.slots.every(slot => /^Arts?\. /.test(slot.explanation)));
      assert.notDeepEqual(board.pieces.map(piece => piece.id), board.slots.map(slot => slot.expected));
      const correct = Object.fromEntries(board.slots.map(slot => [slot.id, slot.expected]));
      const [first, second] = board.slots;
      assert.equal(evaluatePuzzle(board, {}).status, 'incomplete');
      assert.equal(evaluatePuzzle(board, correct).status, 'correct');
      const incorrect = { ...correct, [first.id]: second.expected, [second.id]: first.expected };
      assert.equal(evaluatePuzzle(board, incorrect).correctCount, board.slots.length - 2);
    }
  }
});

test('TI usa os onze Tópicos como origem das peças e corrige o tabuleiro completo', () => {
  for (const kit of [ti, ti53]) {
    const path = '../src/data/kits/' + kit.materia + '/' + kit.topico + '/';
    const read = name => JSON.parse(readFileSync(new URL(path + name + '.json', import.meta.url), 'utf8'));
    const map = read('mapa');
    const flashcards = new Map(read('cartoes').map(card => [card.id, card]));
    const items = read('itens');
    const descendants = nodes => nodes.flatMap(node => [node.id, ...descendants(node.f ?? [])]);
    assert.equal(map.ramos.length, 7); // (auditoria 09/12) ti-5-2 era 5 e ti-5-3 era 6
    for (const root of map.ramos) {
      const allowedNodes = new Set(descendants(root.f));
      const lessons = kit.nos.filter(lesson => allowedNodes.has(lesson.id));
      if (kit === ti ? TI52_SEM_PRATICA.includes(root.id) : TI53_SEM_PRATICA.some(fim => root.id.endsWith(fim))) {
        assert.equal(lessons.length, 0, root.t + ' ganhou prática: tire-o da lista TI52_SEM_PRATICA ou TI53_SEM_PRATICA');
        continue;
      }
      const legacy = kit === ti53 && root.id.endsWith('-r2')
        ? getKitPuzzleSource(map, KIT_PUZZLES.find(model => model.id === 'ti53-gendisc')) : null;
      assert.ok(lessons.length || legacy, root.t);
      for (const lesson of lessons) {
        assert.ok(lesson.boards.every(board => board.topicNodeId === root.id), root.t);
        const registered = ALL_PILOT_ACTIVITIES.find(entry => entry.revision?.lesson === lesson);
        assert.equal(registered.topicNodeId, root.id);
      }
      const boards = lessons.flatMap(lesson => lesson.boards);
      if (legacy) {
        assert.ok(legacy.nodeIds.filter(id => allowedNodes.has(id)).length >= 2);
        boards.push(...legacy.model.stages);
      }
      for (const lesson of lessons) {
        assert.equal(Object.hasOwn(lesson, 'praticas'), false);
        if (kit === ti53) for (const transfer of [lesson.d0, lesson.d7]) {
          const item = items.find(entry => entry.id === transfer.id);
          assert.ok(allowedNodes.has(item.no));
          assert.equal(transfer.gabarito, item.gabarito);
          assert.ok(transfer.enunciado.includes(item.enunciado));
        }
      }
      for (const board of boards) {
        assert.ok(board.slots.length >= 2 && board.reviewTogether, board.id);
        assert.ok(board.requiredNodes?.every(node => allowedNodes.has(node.id)) ?? Boolean(legacy));
        assert.notDeepEqual(board.pieces.map(piece => piece.id), board.slots.map(slot => slot.expected));
        for (const piece of board.pieces) {
          if (piece.nodeId) assert.ok(allowedNodes.has(piece.nodeId));
          if (piece.cardId) assert.equal(flashcards.get(piece.cardId).no, piece.nodeId);
        }
        const solved = Object.fromEntries(board.slots.map(slot => [slot.id, slot.expected]));
        assert.equal(evaluatePuzzle(board, {}).status, 'incomplete');
        assert.equal(evaluatePuzzle(board, solved).status, 'correct');
        const [left, right] = board.slots;
        assert.equal(evaluatePuzzle(board, placePiece(board, solved, left.id, right.expected)).status, 'incomplete');
        const swapped = { ...solved, [left.id]: right.expected, [right.id]: left.expected };
        assert.equal(evaluatePuzzle(board, swapped).status, 'incorrect');
      }
    }
  }
  const routes = ti.nos.find(node => node.id === 'r4.1').boards[0];
  assert.deepEqual(routes.columns, ['Atalho', 'Rampa']);
  assert.deepEqual(routes.slots.slice(-4).map(slot => slot.expected), ['saldo-atalho', 'saldo-rampa', 'imediato', 'politica']);
  assert.deepEqual(ti53.nos[0].boards.slice(1).map(board => board.id), ['ti53-ciclo-ordem', 'ti53-ciclo-definicao']);
});

test('TI embaralha apenas a bandeja, sem alterar as regras ou as associações', () => {
  const board = ti.nos.find(node => node.id === 'r4.1').boards[0];
  const bank = board.pieces.map(piece => piece.id);
  const slotOrder = board.slots.map(slot => slot.expected);
  const first = shufflePuzzlePieces(board.pieces, () => 0);
  const second = shufflePuzzlePieces(board.pieces, () => 0.999);
  assert.notDeepEqual(first.map(piece => piece.id), second.map(piece => piece.id));
  assert.deepEqual(board.pieces.map(piece => piece.id), bank);
  assert.deepEqual(board.slots.map(slot => slot.expected), slotOrder);
  for (const tray of [first, second]) {
    assert.deepEqual(tray.map(piece => piece.id).sort(), bank.toSorted());
    const solved = Object.fromEntries(board.slots.map(slot => [slot.id, slot.expected]));
    assert.equal(evaluatePuzzle({ ...board, pieces: tray }, solved).status, 'correct');
  }
});
