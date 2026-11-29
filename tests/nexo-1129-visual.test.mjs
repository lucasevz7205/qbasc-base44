import test from 'node:test';
import assert from 'node:assert/strict';
import ap from '../src/data/kits/da/da-8-3/mapa.json' with { type: 'json' };
import ti from '../src/data/kits/ti/ti-6/mapa.json' with { type: 'json' };
import lg from '../src/data/kits/lg/lg-2/mapa.json' with { type: 'json' };
import { NOV29_VISUAL_ACTIVITIES, recommendCuratedRevision } from '../src/lib/nexo/revision-activities.js';
import { generationSources } from '../src/lib/nexo/generation.js';
import { NOV29_VISUAL_TOPICS } from '../src/lib/nexo/visual-revision-topics.js';
import { ALL_PILOT_ACTIVITIES } from '../src/lib/nexo/controlled-pilot.js';
import {
  availablePuzzleSlot, evaluatePuzzle, placePiece, removePuzzlePiece, validPuzzle,
} from '../src/lib/nexo/association-puzzle.js';

const allDescendants = node => (node.f ?? []).flatMap(child => [child, ...allDescendants(child)]);
const solve = board => board.slots.reduce((placements, slot) =>
  placePiece(board, placements, slot.id, slot.expected), {});

test('o NEXO de 29/11 segue os Tópicos diretos dos três mapas importados, sem novos itens', () => {
  const boardIds = new Set();
  assert.deepEqual(NOV29_VISUAL_TOPICS, new Set(NOV29_VISUAL_ACTIVITIES.map(row => row.topicId)));
  for (const map of [ap, ti, lg]) {
    const activities = NOV29_VISUAL_ACTIVITIES.filter(row => row.topicId === map.topico);
    assert.deepEqual(activities.map(row => row.nodeId), map.ramos.map(node => node.id));
    const path = '../../data/kits/' + map.materia + '/' + map.topico + '/mapa.json';
    const sources = generationSources({ [path]: map }, map.materia, map.topico)
      .map(source => ({ ...source, central: true, referenceLevel: 'node' }));
    for (const activity of activities) {
      assert.equal(activity.subjectId, map.materia);
      assert.deepEqual(ALL_PILOT_ACTIVITIES.find(row => row.modelId === activity.modelId).items, []);
      const node = map.ramos.find(node => node.id === activity.nodeId);
      const descendants = new Map(allDescendants(node).map(child => [child.id, child]));
      const { boards } = activity.revision.lesson;
      assert.equal(boards.length, 2, node.t);
      assert.notEqual(boards[0].label, boards[1].label, node.t);
      assert.notDeepEqual(boards[0].pieces.map(piece => piece.label), boards[1].pieces.map(piece => piece.label), node.t);
      for (const board of boards) {
        assert.ok(validPuzzle(board), board.id);
        assert.equal(board.reviewTogether, true, board.id);
        assert.ok(board.slots.some(slot => slot.dependsOn?.length >= 2), board.id);
        assert.ok(!boardIds.has(board.id), board.id);
        boardIds.add(board.id);
        assert.ok(board.pieces.length > board.slots.length, board.id);
        assert.ok(board.requiredNodes.length >= 2, board.id);
        for (const required of board.requiredNodes) {
          assert.deepEqual(required.x, descendants.get(required.id)?.x, board.id);
        }
      }
      assert.equal(recommendCuratedRevision(activity, sources).status, 'recommended', node.t);
      const stale = boards[0].requiredNodes[0].id;
      assert.equal(recommendCuratedRevision(activity,
        sources.map(source => source.nodeId === stale ? { ...source, lines: ['Mapa alterado.'] } : source)).status,
      'review', node.t);
      assert.equal(recommendCuratedRevision(activity, []).status, 'review', node.t);
    }
  }
  assert.equal(boardIds.size, 38);
});

test('montagem, correção e retirada de evidência funcionam nos 38 cenários', () => {
  for (const activity of NOV29_VISUAL_ACTIVITIES) {
    for (const board of activity.revision.lesson.boards) {
      const placements = solve(board);
      assert.equal(evaluatePuzzle(board, placements).status, 'correct', board.id);
      assert.ok(board.slots.every(slot => slot.explanation), board.id);
      const first = board.slots[0];
      const distractor = board.pieces.find(piece => !Object.values(placements).includes(piece.id));
      const wrong = { ...placements, [first.id]: distractor.id };
      assert.equal(evaluatePuzzle(board, wrong).status, 'incorrect', board.id);
      for (const part of board.slots.filter(slot => slot.dependsOn?.length)) {
        assert.equal(availablePuzzleSlot(board, {}, part.id), false, board.id);
        assert.equal(removePuzzlePiece(board, placements, part.dependsOn[0])[part.id], undefined, board.id);
      }
    }
  }
});
