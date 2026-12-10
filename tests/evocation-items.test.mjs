import assert from 'node:assert/strict';
import test from 'node:test';
import { evocationItems, wasTrained, suggestEvocation, configToEvoke } from '../src/lib/evocation-items.js';

const on = { enabled: true, hideLabels: true, hideSummary: true, showWriter: true, hidePrime: true };

test('a prime entra como primeiro item só com "Ocultar ideia-chave" ligado', () => {
  assert.deepEqual(evocationItems('disputa eleições', ['ocupar cargos', 'governar'], on), ['disputa eleições', 'ocupar cargos', 'governar']);
  assert.deepEqual(evocationItems('disputa eleições', ['ocupar cargos'], { ...on, hidePrime: false }), ['ocupar cargos']);
  assert.deepEqual(evocationItems('disputa eleições', ['ocupar cargos'], { ...on, enabled: false }), ['ocupar cargos']);
  assert.deepEqual(evocationItems('', ['a'], on), ['a']);
  assert.deepEqual(evocationItems('a', ['a', 'b'], on), ['a', 'b']);
  assert.deepEqual(evocationItems('só prime', [], on), ['só prime']);
});

test('treinado = item ou cartão avaliado no nó', () => {
  assert.equal(wasTrained({ performance: { questions: { evaluated: 2 }, flashcards: { evaluated: 0 } } }), true);
  assert.equal(wasTrained({ performance: { questions: { evaluated: 0 }, flashcards: { evaluated: 1 } } }), true);
  assert.equal(wasTrained({ performance: { questions: { evaluated: 0 }, flashcards: { evaluated: 0 } } }), false);
  assert.equal(wasTrained({}), false);
});

test('sugere evocar o nó treinado só com a escrita desligada e algo a evocar', () => {
  const node = { performance: { questions: { evaluated: 3 } } };
  assert.equal(suggestEvocation(node, { prime: 'p', keywords: ['k'], config: { enabled: false } }), true);
  assert.equal(suggestEvocation(node, { prime: 'p', keywords: [], config: { enabled: true, showWriter: false, hideLabels: true } }), true);
  assert.equal(suggestEvocation(node, { prime: 'p', keywords: ['k'], config: on }), false);
  assert.equal(suggestEvocation(node, { prime: '', keywords: [], config: { enabled: false } }), false);
  assert.equal(suggestEvocation({}, { prime: 'p', keywords: ['k'], config: { enabled: false } }), false);
});

test('a sugestão liga o campo de escrita e, sem chaves, evoca a prime', () => {
  assert.deepEqual(configToEvoke({ enabled: false }, ['k']), { enabled: true, hideLabels: false, hideSummary: false, showWriter: true, hidePrime: false });
  assert.deepEqual(configToEvoke({ enabled: false }, []), { enabled: true, hideLabels: false, hideSummary: false, showWriter: true, hidePrime: true });
  assert.deepEqual(configToEvoke({ enabled: true, hideLabels: true, hideSummary: false, showWriter: false, hidePrime: false }, ['k']),
    { enabled: true, hideLabels: true, hideSummary: false, showWriter: true, hidePrime: false });
});
