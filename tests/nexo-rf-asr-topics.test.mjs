import test from 'node:test';
import assert from 'node:assert/strict';
import map from '../src/data/kits/rf/rf-1-2/mapa.json' with { type: 'json' };
import { evaluatePuzzle, validPuzzle } from '../src/lib/nexo/association-puzzle.js';
import { gradeCtcPath, groupCtcFrames, RF_ASR_TOPICS, shuffleAsrPieces } from '../src/lib/nexo/rf-asr-topics.js';
import { REVISION_ACTIVITIES, REVISION_TASKS, recommendRevision, revisionTaskId } from '../src/lib/nexo/revision-activities.js';
import { generationSources } from '../src/lib/nexo/generation.js';
import { effectiveGenerationSources, nodeSourceDetail } from '../src/lib/nexo/effective-sources.js';
import { BRANCO } from '../kits-complemento/nexo-revisao-2026-11-28/modelo.js';

test('RF 1.2 vincula cada um dos seis Tópicos aos Ramos e aos respectivos materiais de revisão', () => {
  assert.deepEqual(RF_ASR_TOPICS.map(board => board.id), map.ramos.map(topic => topic.id));
  assert.equal(RF_ASR_TOPICS.length, 6);
  for (const board of RF_ASR_TOPICS) {
    const topic = map.ramos.find(entry => entry.id === board.id);
    assert.equal(board.title, topic.t);
    assert.equal(board.reference, topic.x.src);
    assert.deepEqual(board.sources.map(source => source.id), topic.f.map(node => node.id));
    assert.deepEqual(board.cards.map(card => card.no), topic.f.map(node => node.id));
    assert.equal(board.items.length, 2);
    assert.ok(board.items.every(item => item.no === topic.id && ['C', 'E'].includes(item.gabarito) && item.contexto && item.comando && item.fonte));
    const task = REVISION_TASKS.find(entry => entry.id === revisionTaskId('rf-1-2', board.id));
    assert.equal(REVISION_ACTIVITIES.find(entry => entry.modelId === task.modelId).revision.board, board);
    if (board.puzzle) {
      assert.ok(validPuzzle(board.puzzle));
      assert.equal(board.puzzle.reviewTogether, true);
      assert.deepEqual(new Set(board.puzzle.pieces.filter(piece => piece.nodeId).map(piece => piece.nodeId)), new Set(board.sources.map(source => source.id)));
    }
  }
  const support = REVISION_ACTIVITIES.filter(entry => entry.topicId === 'rf-1-2' && !entry.revision.board && !entry.revision.kitPractice);
  assert.equal(support.length, 10);
  assert.ok(support.every(entry => !Object.hasOwn(entry.revision.lesson, "praticas") && entry.revision.practiceNodeId === entry.nodeId.split('.')[0]));
});

test('o embaralhamento conserva todas as peças, e girar a bandeja não resolve sempre a associação', () => {
  for (const { puzzle } of RF_ASR_TOPICS.filter(board => board.puzzle)) {
    const orders = [0, .2, .4, .65, .95].map(choice => shuffleAsrPieces(puzzle.pieces, () => choice));
    assert.ok(new Set(orders.map(order => order.map(piece => piece.id).join())).size >= 3);
    assert.ok(orders.every(order => order !== puzzle.pieces && new Set(order).size === puzzle.pieces.length));
    const oldShortcut = order => Object.fromEntries(puzzle.slots.map((slot, index) =>
      [slot.id, order[(index + order.length - 1) % order.length].id]));
    assert.ok(orders.some(order => evaluatePuzzle(puzzle, oldShortcut(order)).status !== 'correct'));
    const solution = Object.fromEntries(puzzle.slots.map(slot => [slot.id, slot.expected]));
    assert.equal(evaluatePuzzle(puzzle, solution).status, 'correct');
    assert.equal(evaluatePuzzle(puzzle, {}).status, 'incomplete');
  }
});

test('CTC exige tanto as junções quanto a retirada dos brancos para concluir', () => {
  const { path } = RF_ASR_TOPICS.find(board => board.id === 'r2');
  const joins = [1, 5, 7];
  const remove = [2, 6];
  assert.deepEqual(groupCtcFrames(path, joins).map(group => group.labels), [
    ['M', 'M'], [BRANCO], ['M'], ['A', 'A'], [BRANCO, BRANCO],
  ]);
  assert.deepEqual(gradeCtcPath(path, joins, remove), {
    correct: true, assembled: 'MMA', fundidos: ['M', BRANCO, 'M', 'A', BRANCO], texto: 'MMA',
  });
  assert.equal(gradeCtcPath(path, joins, []).correct, false);
  assert.equal(gradeCtcPath(path, [1, 2, 5, 7], remove).correct, false);
});

test('a resolução de fontes usada no app libera as seis práticas com o mapa canônico', () => {
  const id = 'rf-1-2';
  const topicNodes = map.ramos.flatMap(topic => [topic, ...topic.f]);
  const data = {
    studySubjects: [{ id: 'rf', topics: [{ id }] }],
    mindMaps: [{ id: 'rf-1-2-canonical', subjectId: 'rf', topicId: id, title: map.centro,
      nodes: map.ramos.flatMap(topic => [
        { id: topic.id, label: topic.t },
        ...topic.f.map(branch => ({ id: branch.id, label: branch.t, parent: topic.id })),
      ]),
    }],
    concepts: Object.fromEntries(topicNodes.map(node => [node.id, { nexo: nodeSourceDetail(node, map.fontes) }])),
  };
  const central = generationSources({ '../../data/kits/rf/rf-1-2/mapa.json': map }, 'rf', id);
  const sources = effectiveGenerationSources(data, 'rf', id, central);
  const activities = REVISION_ACTIVITIES.filter(activity => activity.topicId === id && activity.revision.board);
  assert.equal(activities.length, 6);
  for (const activity of activities) assert.equal(recommendRevision(activity, sources).status, 'recommended');
});

test('cada tabuleiro RF fora do CTC integra os Ramos numa conclusão do próprio quadro', () => {
  const anchors = {
    r1: [/espectrograma/i, /treino conjunto/i, /alinha.*quadros/i],
    r3: [/legenda parcial/i, /quadro acústico seguinte/i, /mesmo histórico/i],
    r4: [/trecho já conferido/i, /continuação incerta/i, /cotejo com o áudio/i],
    r5: [/conformer.*codificador/i, /wav2vec 2\.0.*gravações sem texto/i, /pares imperfeitos.*whisper/i],
    r6: [/não publicar.*sem apoio acústico/i, /voz antes da decodificação/i, /revisão do áudio depois/i],
  };
  const associate = RF_ASR_TOPICS.filter(board => board.puzzle);
  assert.deepEqual(associate.map(board => board.id), Object.keys(anchors));
  assert.equal(RF_ASR_TOPICS.find(board => board.id === 'r2').puzzle, undefined);
  for (const { id, puzzle, sources } of associate) {
    const [terminal] = puzzle.slots.filter(slot => slot.dependsOn);
    assert.equal(puzzle.slots.filter(slot => slot.dependsOn).length, 1);
    assert.equal(puzzle.slots.at(-1), terminal);
    assert.ok(terminal.dependsOn.length >= 2);
    const predecessors = puzzle.slots.slice(0, -1);
    assert.deepEqual(terminal.dependsOn, predecessors.map(slot => slot.id));
    const synthesized = puzzle.pieces.find(piece => piece.id === terminal.expected);
    assert.deepEqual(new Set(synthesized.sourceIds), new Set(sources.map(source => source.id)));
    for (const anchor of anchors[id]) assert.match(synthesized.label, anchor, id);

    const evidence = Object.fromEntries(predecessors.map(slot => [slot.id, slot.expected]));
    assert.equal(evaluatePuzzle(puzzle, evidence).status, 'incomplete');
    assert.equal(evaluatePuzzle(puzzle, { [terminal.id]: terminal.expected }).status, 'incomplete');
    const distractors = puzzle.pieces.filter(piece => piece.kind === 'conclusion' && piece !== synthesized);
    assert.equal(distractors.length, 2);
    for (const distractor of distractors) {
      assert.equal(evaluatePuzzle(puzzle, { ...evidence, [terminal.id]: distractor.id }).status, 'incorrect');
    }
    assert.equal(evaluatePuzzle(puzzle, { ...evidence, [terminal.id]: terminal.expected }).status, 'correct');
    const [first, second] = terminal.dependsOn;
    assert.equal(evaluatePuzzle(puzzle, {
      ...evidence, [first]: evidence[second], [second]: evidence[first], [terminal.id]: terminal.expected,
    }).status, 'incorrect');
  }
});
