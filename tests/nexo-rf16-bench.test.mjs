import { test } from 'node:test';
import assert from 'node:assert/strict';
import { RF16 } from '../src/lib/nexo/rf16-practices.js';
import { rf16Bench } from '../src/lib/nexo/anatomy/rf16-bench.mjs';

// A bancada do RF 1.6 usa a mesma cena da correção. Testes de cena e de rótulo estão em
// nexo-rf16-practices.test.mjs; aqui, a conferência de cada prática do kit.
test('RF 1.6: cada prática tem bancada isométrica com figura acessível', () => {
  for (const practice of RF16.practices) {
    const svg = rf16Bench(practice, { modo: 'exemplo', ajustes: practice.exemplo.passos[0].ajustes, ativas: practice.exemplo.passos[0].ativas });
    assert.match(svg, /class="iso-svg/);
    assert.match(svg, /role="img"/);
  }
});
