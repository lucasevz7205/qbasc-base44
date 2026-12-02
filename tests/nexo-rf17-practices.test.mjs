import { RF17, RF17_PRACTICES, rf17Activities, recommendRf17Practice } from '../src/lib/nexo/rf17-practices.js';
import { registrarVerificacoes } from './rf-practice-harness.mjs';
import { rf17Bench } from '../src/lib/nexo/anatomy/rf17-bench.mjs';

registrarVerificacoes({
  rotulo: 'RF 1.7', KIT: RF17, atividades: rf17Activities, recomendar: recommendRf17Practice, bench: rf17Bench,
});

import { test } from 'node:test';
import assert from 'node:assert/strict';

test('RF 1.7 tem seis práticas, uma por Tópico direto, com mecânicas variadas', () => {
  assert.equal(RF17_PRACTICES.length, 6);
  assert.ok(new Set(RF17_PRACTICES.map(p => p.mecanica)).size >= 4);
});
