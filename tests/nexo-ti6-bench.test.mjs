import assert from 'node:assert/strict';
import { readFileSync } from 'node:fs';
import test from 'node:test';
import { URL } from 'node:url';
import { getTi6Topic, inspectTi6, TI6_BENCH } from '../src/lib/nexo/ti6-bench.js';

const map = JSON.parse(readFileSync(new URL('../src/data/kits/ti/ti-6/mapa.json', import.meta.url), 'utf8'));
test('TI 6 follows the actual map order and no unrelated kit ID can open this bench', () => {
  assert.deepEqual(TI6_BENCH.map(({ id, title }) => ({ id, title })), map.ramos.map(({ id, t }) => ({ id, title: t })));
  assert.equal(getTi6Topic('da-8-3'), undefined);
  assert.equal(map.topico, 'ti-6');
  for (const topic of TI6_BENCH) assert.equal(getTi6Topic(topic.id), topic);
});
test('Ten different scenarios have at least three settings, valid outputs and precisely one solution each', () => {
  const all = TI6_BENCH.flatMap(topic => topic.cases);
  assert.equal(all.length, 10);
  assert.equal(new Set(all.map(scenario => scenario.id)).size, 10);
  for (const scenario of all) {
    assert.ok(scenario.options.length >= 3);
    assert.equal(inspectTi6(scenario, null), null);
    assert.equal(inspectTi6(scenario, 'not-a-position'), null);
    assert.equal(scenario.options.map(setting => inspectTi6(scenario, setting.id)).filter(result => result.fulfills).length, 1);
    for (const setting of scenario.options) {
      assert.ok(['release','review','protect'].includes(setting.destination));
      assert.ok(setting.explanation.length > 40);
      assert.ok(setting.visible.length + setting.covered.length > 0);
      assert.equal(setting.visible.filter(field => setting.covered.includes(field)).length, 0);
    }
    assert.ok(scenario.sources.every(([,href]) => /^https:\/\/(?:planalto\.gov\.br|www\.planalto\.gov\.br|www2\.camara\.leg\.br|portal\.stf\.jus\.br)\//.test(href)));
  }
});
test('Partial disclosure, distinct clocks and common data/IA pitfalls change physical state', () => {
  const cases = Object.fromEntries(TI6_BENCH.flatMap(topic => topic.cases.map(item => [item.id, item])));
  const at = (id, position) => inspectTi6(cases[id], 'position-' + position);
  assert.deepEqual(at('folha', 1).visible, ['Nome', 'Remuneração']);
  assert.deepEqual(at('folha', 1).covered, ['Diagnóstico']);
  assert.equal(at('folha', 3).destination, 'review');
  assert.ok(at('relogios', 1).covered.includes('Documento secreto'));
  assert.equal(at('relogios', 2).fulfills, true);
  assert.equal(at('relogios', 3).fulfills, false);
  assert.ok(at('relogios', 3).visible.includes('Documento sem a classificação vencida'));
  assert.deepEqual(at('relogios', 3).covered, ['Prontuário']);
  assert.equal(at('atendimentos', 1).destination, 'protect');
  assert.equal(at('atendimentos', 3).destination, 'release');
  assert.equal(at('ia-nuvem', 1).destination, 'protect');
  assert.equal(at('ia-nuvem', 3).destination, 'review');
  assert.equal(at('assinatura', 2).visible[0], 'Integridade');
  assert.equal(at('assinatura', 3).visible[0], 'Autenticidade');
  assert.equal(at('assinatura', 4).visible[0], 'Confidencialidade');
  assert.deepEqual(at('relogios', 2).clock, { years: 15, classificationLimit: 15, privateLimit: 100 });
});
