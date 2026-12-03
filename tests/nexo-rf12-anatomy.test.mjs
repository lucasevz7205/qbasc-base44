import test from 'node:test';
import assert from 'node:assert/strict';
import { RF12_BENCH, gradeRf12 } from '../src/lib/nexo/rf12-anatomy.js';
import { RF_ASR_TOPICS } from '../src/lib/nexo/rf-asr-topics.js';

test('RF 1.2 Anatomy cobre cada tópico principal sem alterar o kit central', () => {
  assert.deepEqual(Object.keys(RF12_BENCH), RF_ASR_TOPICS.map(t => t.id));
  for (const panel of Object.values(RF12_BENCH)) {
    assert.ok(panel.skill && panel.task && panel.reason && panel.example.every(Boolean));
    assert.notEqual(panel.example[0], panel.task);
  }
});
test('RF 1.2 só avalia configurações completas e distingue erros de acertos', () => {
  for (const panel of Object.values(RF12_BENCH).filter(p => p.controls.length)) {
    const solution = panel.controls.map(([,, correct]) => correct);
    assert.equal(gradeRf12(panel, []), null);
    assert.equal(gradeRf12(panel, [99, ...solution.slice(1)]), null);
    assert.equal(gradeRf12(panel, solution).score, solution.length);
    assert.deepEqual(gradeRf12(panel, solution.map(v => 1 - v)).marks, solution.map(() => false));
  }
});

// Verossimilhança: a figura mostra objetos do assunto, sai do mesmo modelo e não entrega o gabarito.
const { rf12Figura, rf12ExemploFigura, rf12FitaCtc, contarNoSvg, CENA_MODELOS } = await import('../src/lib/nexo/anatomy/rf-modelos-figura.mjs');
const { fidelityOf } = await import('../src/lib/nexo/visual-fidelity.js');

test('RF 1.2: cada opção de cada controle tem a sua peça, e a peça muda com a escolha', () => {
  assert.equal(fidelityOf('rf-1-2').cena, CENA_MODELOS);
  for (const panel of Object.values(RF12_BENCH)) {
    assert.equal(panel.figura.length, panel.controls.length);
    assert.match(rf12ExemploFigura(panel), /data-cena="modelos"/);
    panel.controls.forEach(([, options], i) => {
      assert.equal(panel.figura[i].length, options.length);
      const figuras = options.map((_, j) => rf12Figura(panel, Object.assign([], { [i]: j })));
      assert.notEqual(figuras[0], figuras[1], 'as duas opções desenham objetos diferentes');
    });
  }
});

test('RF 1.2: bancada vazia no início; acerto e erro só aparecem depois de conferir', () => {
  for (const panel of Object.values(RF12_BENCH).filter(p => p.controls.length)) {
    const certa = panel.controls.map(([, , expected]) => expected);
    const errada = certa.map(v => 1 - v);
    const vazia = rf12Figura(panel, []);
    assert.equal(contarNoSvg(vazia, 'rfm-est--vazia'), panel.controls.length);
    for (const escolhas of [certa, errada]) {
      const antes = rf12Figura(panel, escolhas);
      assert.equal(contarNoSvg(antes, 'rfm-est--ok') + contarNoSvg(antes, 'rfm-est--erro'), 0, 'sem gabarito antes de conferir');
      assert.equal(contarNoSvg(antes, 'rfm-est--posta'), panel.controls.length);
    }
    assert.equal(contarNoSvg(rf12Figura(panel, certa, { corrigido: true }), 'rfm-est--ok'), gradeRf12(panel, certa).score);
    assert.equal(contarNoSvg(rf12Figura(panel, errada, { corrigido: true }), 'rfm-est--erro'), panel.controls.length);
    const mista = [errada[0], ...certa.slice(1)];
    assert.equal(contarNoSvg(rf12Figura(panel, mista, { corrigido: true }), 'rfm-est--erro'), 1);
  }
});

test('RF 1.2: o exemplo resolvido não usa as peças do caso de treino', () => {
  for (const panel of Object.values(RF12_BENCH).filter(p => p.controls.length)) {
    const certa = panel.controls.map(([, , expected]) => expected);
    assert.notEqual(rf12ExemploFigura(panel).replace(/aria-label="[^"]*"/, ''), rf12Figura(panel, certa).replace(/aria-label="[^"]*"/, ''));
  }
});

test('RF 1.2: a fita CTC acompanha junções e retiradas', () => {
  const quadros = ['M', 'M', '∅', 'M'];
  const inicio = rf12FitaCtc({ quadros });
  assert.equal(contarNoSvg(inicio, 'rfm-est--vazia'), 2);
  const unida = rf12FitaCtc({ quadros, grupos: [2, 1, 1] });
  assert.equal(contarNoSvg(unida, 'rfm-est--vazia'), 1);
  const pronta = rf12FitaCtc({ quadros, grupos: [2, 1, 1], retirados: [1], saida: 'MM' });
  assert.equal(contarNoSvg(pronta, 'rfm-est--vazia'), 0);
  assert.equal(contarNoSvg(pronta, 'rfm-risco'), 1);
  assert.match(pronta, />MM</);
});
