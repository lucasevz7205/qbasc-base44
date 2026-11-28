import test from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { URL } from 'node:url';
import { effectiveGenerationSources } from '../src/lib/nexo/effective-sources.js';
import map from '../src/data/kits/lp/lp-2/mapa.json' with { type: 'json' };
import questions from '../src/data/kits/lp/lp-2/itens.json' with { type: 'json' };
import { evaluatePuzzle, placePiece, validPuzzle } from '../src/lib/nexo/association-puzzle.js';
import { generationSources } from '../src/lib/nexo/generation.js';
import { LP2_REVISION_ACTIVITIES, lp2BoardNode, lp2RevisionTargets, shuffleLp2Pieces } from '../src/lib/nexo/lp-2-revision.js';
import { REVISION_ACTIVITIES, recommendRevision } from '../src/lib/nexo/revision-activities.js';

const sourcePath = '../src/data/kits/lp/lp-2/mapa.json';
const hooks = registerHooks({
  resolve(specifier, context, nextResolve) {
    if (specifier.startsWith('@/lib/')) {
      return nextResolve(new URL('../src/lib/' + specifier.slice(6) + '.js', import.meta.url).href, context);
    }
    return nextResolve(specifier, context);
  },
});
const { adaptStudy } = await import('../src/lib/qb-real-model.js');
hooks.deregister();
const kitModules = { [sourcePath]: map, [sourcePath.replace('mapa.json', 'itens.json')]: questions };
const studyData = adaptStudy({
  edital: [{ id: 'lp-2', materia: 'lp', titulo: map.centro }],
}, { role: 'admin' }, new Date('2026-11-28T15:00:00Z'), { centralKitModules: kitModules }).QB_DATA;
const sources = effectiveGenerationSources(studyData, 'lp', 'lp-2', generationSources(kitModules, 'lp', 'lp-2'));
const descend = node => (node.f ?? []).flatMap(child => [child.id, ...descend(child)]);

test('LP-2 cobre os cinco Tópicos do Núcleo e exige suas fontes individuais', () => {
  assert.deepEqual(LP2_REVISION_ACTIVITIES.map(activity => activity.nodeId), map.ramos.map(branch => branch.id));
  const registered = REVISION_ACTIVITIES.filter(activity => activity.topicId === 'lp-2');
  assert.equal(registered.length, map.ramos.length);
  for (const activity of registered) {
    const branch = map.ramos.find(node => node.id === activity.nodeId);
    const { association, descendants } = activity.revision;
    assert.equal(activity.label, branch.t);
    assert.equal(activity.items.length, 0);
    assert.equal(activity.revision.lesson.referencia, branch.x.src);
    assert.ok(validPuzzle(association) && association.reviewTogether);
    assert.ok(new Set(descendants).size >= 2 && descendants.every(id => descend(branch).includes(id)));
    assert.equal(recommendRevision(activity, sources).status, 'recommended');
    for (const removed of [branch.id, ...descendants]) {
      assert.equal(recommendRevision(activity, sources.filter(source => source.nodeId !== removed)).status, 'review');
    }
  }
});

const placeInOrder = (board, pieces) => board.slots.reduce(
  (placed, slot, index) => placePiece(board, placed, slot.id, pieces[index].id), {},
);

test('o encaixe por posição falha para todas as 24 ordens possíveis do sorteio de cada tabuleiro', () => {
  for (const { revision: { association: board } } of LP2_REVISION_ACTIVITIES) {
    const orders = new Set();
    for (let first = 0; first < 4; first++) {
      for (let second = 0; second < 3; second++) {
        for (let third = 0; third < 2; third++) {
          const draws = [(first + 0.5) / 4, (second + 0.5) / 3, (third + 0.5) / 2];
          const shuffled = shuffleLp2Pieces(board, () => draws.shift());
          orders.add(shuffled.map(piece => piece.id).join(' '));
          assert.equal(evaluatePuzzle(board, placeInOrder(board, shuffled)).status, 'incorrect');
        }
      }
    }
    assert.equal(orders.size, 23);
    const correctOrder = board.slots.map(slot => board.pieces.find(piece => piece.id === slot.expected));
    assert.equal(evaluatePuzzle(board, placeInOrder(board, correctOrder)).status, 'correct');
  }
});

test('trocar a função ou a forma de apresentação mantendo um traço muda o encaixe', () => {
  const contrasts = [
    [0, 1, 'injunção', /imperativos/, /Receita/, /Manual/],
    [0, 1, 'Cheguei ao cais ao anoitecer. Lia me viu e disse', null, /discurso direto/, /discurso indireto/],
    [2, 3, 'mantenha a porta fechada', null, /coercitiva\/normativa/, /instrucional\/orientadora/],
    [0, 1, 'Em maio, 60% dos empréstimos da biblioteca ocorreram após as 17h.', null, /expositiva/, /argumentativa/],
    [0, 1, 'vinte luminárias e uma rampa de acesso.', null, /Notícia/, /Editorial/],
  ];
  for (const [index, [left, right, shared, evidence, leftResult, rightResult]] of contrasts.entries()) {
    const { association: board, lesson } = LP2_REVISION_ACTIVITIES[index].revision;
    const [firstSlot, secondSlot] = [board.slots[left], board.slots[right]];
    assert.match(firstSlot.label, leftResult);
    assert.match(secondSlot.label, rightResult);
    assert.match(lesson.explicacao, evidence ?? /./);
    for (const slot of [firstSlot, secondSlot]) {
      const label = evidence ? slot.label : board.pieces.find(piece => piece.id === slot.expected).label;
      assert.ok(label.toLowerCase().includes(shared.toLowerCase()));
    }
    const pieces = board.slots.map(slot => board.pieces.find(piece => piece.id === slot.expected));
    [pieces[left], pieces[right]] = [pieces[right], pieces[left]];
    const result = evaluatePuzzle(board, placeInOrder(board, pieces));
    assert.equal(result.status, 'incorrect');
    assert.deepEqual(result.checks.filter(check => !check.correct).map(check => check.slotId), [firstSlot.id, secondSlot.id]);
  }
});

test('navegação respeita os cinco Tópicos, filhos, mapa e C/E já cadastradas', () => {
  assert.equal(studyData.questionBank.length, 22);
  const across = [
    ...studyData.questionBank,
    {...studyData.questionBank[0], topicId: 'lp-1', id: 'lp1-fora'},
    {...studyData.questionBank[0], subjectId: 'lg', id: 'lg-fora'},
    studyData.questionBank[0],
  ];
  const counts = [];
  for (const branch of map.ramos) {
    const childIds = descend(branch);
    assert.equal(lp2BoardNode(branch.id), branch.id);
    for (const id of childIds) assert.equal(lp2BoardNode(id), branch.id);
    const effective = Object.values(studyData.mindMaps[0].nodes).find(
      n => studyData.concepts[n.id]?.nexo?.rawId === branch.id,
    );
    const lastChild = Object.values(studyData.mindMaps[0].nodes).find(
      n => studyData.concepts[n.id]?.nexo?.rawId === childIds.at(-1),
    );
    assert.equal(lp2BoardNode(lastChild.id, studyData), branch.id);
    const target = lp2RevisionTargets(lastChild.id, {...studyData, questionBank: across});
    assert.deepEqual(target.map, { topicId: 'lp-2', node: effective.id });
    assert.deepEqual(target.questions, {
      topicId: 'lp-2', subjectId: 'lp', filter: 'all',
      questionIds: questions.filter(q => [branch.id, ...childIds].includes(q.no)).map(q => q.id),
    });
    counts.push(target.questions.questionIds.length);
    assert.equal(lp2RevisionTargets(branch.id, {...studyData, questionBank: []}).questions, null);
  }
  assert.equal(counts.reduce((sum,x)=>sum+x, 0), questions.length);
  assert.equal(lp2BoardNode('lg-3-2'), null);
  assert.equal(lp2RevisionTargets('lp-2'), null);
});

test('estados preservam encaixe, retirada de peça duplicada e recomeço', () => {
  for (const { revision: { association: board } } of LP2_REVISION_ACTIVITIES) {
    const [a,b] = board.slots;
    const first = placePiece(board, {}, a.id, a.expected);
    assert.equal(evaluatePuzzle(board, first).status, 'incomplete');
    assert.equal(evaluatePuzzle(board, first).correctCount, 1);
    const moved = placePiece(board, first, b.id, a.expected);
    assert.equal(moved[a.id], undefined);
    assert.equal(evaluatePuzzle(board, moved).correctCount, 0);
    assert.equal(evaluatePuzzle(board, {}).status, 'incomplete');
    assert.equal(evaluatePuzzle(board, {}).correctCount, 0);
  }
});