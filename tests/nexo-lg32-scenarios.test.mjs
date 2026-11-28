import test from 'node:test';
import assert from 'node:assert/strict';
import mapa from '../src/data/kits/lg/lg-3-2/mapa.json' with { type: 'json' };
import { generationSources } from '../src/lib/nexo/generation.js';
import { placePiece, validPuzzle } from '../src/lib/nexo/association-puzzle.js';
import { LG32_PRACTICES } from '../src/lib/nexo/lg32-practices.js';
import { buildScenarioBoard, evaluateTopicDecision } from '../src/lib/nexo/topic-decisions.js';
import { TOPIC_ASSEMBLIES, verifiedTopicAssembly } from '../src/lib/nexo/topic-assemblies.js';

const path = 'src/data/kits/lg/lg-3-2/mapa.json';
const sources = generationSources({ [path]: mapa }, mapa.materia, mapa.topico)
  .map(source => ({ ...source, central: true, referenceLevel: 'node' }));

test('LG 3.2 oferece os sete Tópicos canônicos e mantém o identificador do treino da biblioteca', () => {
  assert.equal(TOPIC_ASSEMBLIES.length, 7);
  assert.deepEqual(TOPIC_ASSEMBLIES.map(entry => entry.topic.id), mapa.ramos.map(topic => topic.id));
  assert.deepEqual(LG32_PRACTICES.map(entry => entry.nodeId), mapa.ramos.map(topic => topic.id));
  assert.equal(LG32_PRACTICES[0].id, 'identificar-ideia-central');
});

for (const { topic, puzzle, decision } of TOPIC_ASSEMBLIES) {
  test(`${topic.t}: trocar a condição de outro Ramo invalida a conclusão com o dado fixo`, () => {
    const assembly = verifiedTopicAssembly(mapa.topico, topic.id, sources);
    assert.equal(assembly?.decision, decision);
    assert.notEqual(decision.conditionNode, decision.inputNode);
    assert.equal(verifiedTopicAssembly(mapa.topico, topic.id, sources.filter(row => row.nodeId !== decision.sources[0].id)), null);
    const board = buildScenarioBoard(puzzle, decision);
    assert.ok(validPuzzle(board));
    const [condition, input] = board.connection.inputs;
    const { output } = board.connection;
    assert.notEqual(decision.routes.base.a.target, decision.routes.base.b.target);
    const fixed = ['a', 'b'].find(key => decision.routes.base[key].target !== decision.routes.changed[key].target);
    assert.ok(fixed);
    const oldDestination = `${output}-${decision.routes.base[fixed].target}`;
    const newDestination = `${output}-${decision.routes.changed[fixed].target}`;
    let state = placePiece(board, {}, condition, `${condition}-base`);
    state = placePiece(board, state, input, `${input}-${fixed}`);
    state = placePiece(board, state, output, oldDestination);
    assert.equal(evaluateTopicDecision(decision, state)?.correct, true);
    state = placePiece(board, state, condition, `${condition}-changed`);
    assert.equal(state[input], `${input}-${fixed}`);
    assert.equal(state[output], undefined);
    assert.equal(evaluateTopicDecision(decision, state), null);
    assert.equal(evaluateTopicDecision(decision, placePiece(board, state, output, oldDestination))?.correct, false);
    assert.equal(evaluateTopicDecision(decision, placePiece(board, state, output, newDestination))?.correct, true);
  });
}
