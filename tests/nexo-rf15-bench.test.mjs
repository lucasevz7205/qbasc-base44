import { test } from 'node:test';
import assert from 'node:assert/strict';
import { RF15 } from '../src/lib/nexo/rf15-practices.js';
import { rf15Bench } from '../src/lib/nexo/anatomy/rf15-bench.mjs';

// A bancada do RF 1.5 usa a mesma cena da correção. Testes de cena e de rótulo estão em
// nexo-rf15-practices.test.mjs; aqui, a conferência de cada prática do kit.
test('RF 1.5: cada prática tem bancada isométrica com figura acessível', () => {
  for (const practice of RF15.practices) {
    const svg = rf15Bench(practice, { modo: 'exemplo', ajustes: practice.exemplo.passos[0].ajustes, ativas: practice.exemplo.passos[0].ativas });
    assert.match(svg, /class="iso-svg/);
    assert.match(svg, /role="img"/);
  }
});
