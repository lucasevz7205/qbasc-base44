import { test } from 'node:test';
import assert from 'node:assert/strict';
import { RF17 } from '../src/lib/nexo/rf17-practices.js';
import { rf17Bench } from '../src/lib/nexo/anatomy/rf17-bench.mjs';

// A bancada do RF 1.7 usa a mesma cena da correção. Testes de cena e de rótulo estão em
// nexo-rf17-practices.test.mjs; aqui, a conferência de cada prática do kit.
test('RF 1.7: cada prática tem bancada isométrica com figura acessível', () => {
  for (const practice of RF17.practices) {
    const svg = rf17Bench(practice, { modo: 'exemplo', ajustes: practice.exemplo.passos[0].ajustes, ativas: practice.exemplo.passos[0].ativas });
    assert.match(svg, /class="iso-svg/);
    assert.match(svg, /role="img"/);
  }
});
