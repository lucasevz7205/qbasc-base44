import assert from 'node:assert/strict';
import test from 'node:test';
import { posicaoAtalhoNavegador, posicaoInicialNavegador } from '../src/lib/navegador-launcher-position.js';

const phone = { width: 390, height: 844 };
const expanded = { width: 211, height: 52 };
const architect = { left: 16, top: 630, right: 205, bottom: 682, width: 189, height: 52 };

test('o atalho inicia separado do Arquiteto, acima dos controles no rodapé', () => {
  assert.deepEqual(posicaoInicialNavegador(phone, expanded), { x: 16, y: 704 });
});

test('arrastar e expandir preservam a acessibilidade do outro atalho', () => {
  const position = posicaoAtalhoNavegador({ x: 16, y: 645 }, phone, expanded, architect);
  assert.deepEqual(position, { x: 16, y: 690 });
  assert.deepEqual(posicaoAtalhoNavegador({ x: -5, y: 1000 }, phone, expanded, architect), { x: 12, y: 780 });
});

test('Arquiteto oculto não altera a posição do Navegador', () => {
  assert.deepEqual(posicaoAtalhoNavegador({ x: 16, y: 645 }, phone, expanded, { width: 0, height: 0 }), { x: 16, y: 645 });
});
