import { RF15, RF15_PRACTICES, rf15Activities, recommendRf15Practice } from '../src/lib/nexo/rf15-practices.js';
import { registrarVerificacoes } from './rf-practice-harness.mjs';
import { rf15Bench } from '../src/lib/nexo/anatomy/rf15-bench.mjs';

registrarVerificacoes({
  rotulo: 'RF 1.5', KIT: RF15, atividades: rf15Activities, recomendar: recommendRf15Practice, bench: rf15Bench,
});

import { test } from 'node:test';
import assert from 'node:assert/strict';

test('RF 1.5 tem seis práticas, uma por Tópico direto, com mecânicas variadas', () => {
  assert.equal(RF15_PRACTICES.length, 6);
  assert.ok(new Set(RF15_PRACTICES.map(p => p.mecanica)).size >= 4);
});
