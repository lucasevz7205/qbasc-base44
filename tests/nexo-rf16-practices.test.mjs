import { RF16, RF16_PRACTICES, rf16Activities, recommendRf16Practice } from '../src/lib/nexo/rf16-practices.js';
import { registrarVerificacoes } from './rf-practice-harness.mjs';
import { rf16Bench } from '../src/lib/nexo/anatomy/rf16-bench.mjs';

registrarVerificacoes({
  rotulo: 'RF 1.6', KIT: RF16, atividades: rf16Activities, recomendar: recommendRf16Practice, bench: rf16Bench,
});

import { test } from 'node:test';
import assert from 'node:assert/strict';

test('RF 1.6 tem seis práticas, uma por Tópico direto, com mecânicas variadas', () => {
  assert.equal(RF16_PRACTICES.length, 6);
  assert.ok(new Set(RF16_PRACTICES.map(p => p.mecanica)).size >= 4);
});
