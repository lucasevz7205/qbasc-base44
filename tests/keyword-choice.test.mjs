import test from 'node:test';
import assert from 'node:assert/strict';
import { nodeKey, effectiveKeywords, pinKeyword, unpinKeyword, checkPin, isDefaultChoice, MAX_KEYWORDS } from '../src/lib/keyword-choice-logic.js';

const summary = 'O mandado de segurança protege direito líquido e certo contra ato de autoridade pública.';
const ai = ['direito líquido e certo', 'ato de autoridade'];

test('nodeKey usa o caminho estável do nó', () => {
  assert.equal(nodeKey('lg-4::rev123::0.2.1', 'Tabela-verdade'), '0.2.1:tabela-verdade');
  assert.equal(nodeKey('lg-4::rev999::0.2.1', 'Tabela-verdade'), '0.2.1:tabela-verdade');
  assert.equal(nodeKey('lg-4::rev123'), '0');
  assert.equal(nodeKey('mapa-x', 'Lógica'), '0:logica');
});

test('sem escolha, vale a sugestão da IA', () => {
  assert.deepEqual(effectiveKeywords(ai, undefined, summary, ''), ai);
  assert.ok(isDefaultChoice({ added: [], removed: [] }));
});

test('tirar uma chave da IA e fixar um trecho próprio', () => {
  let c = unpinKeyword(undefined, 'ato de autoridade', ai);
  assert.deepEqual(c.removed, ['ato de autoridade']);
  c = pinKeyword(c, 'mandado de segurança', ai);
  assert.deepEqual(effectiveKeywords(ai, c, summary, ''), ['direito líquido e certo', 'mandado de segurança']);
  c = pinKeyword(c, 'ato de autoridade', ai);
  assert.deepEqual(c.removed, []);
  assert.deepEqual(c.added, ['mandado de segurança']);
  c = unpinKeyword(c, 'mandado de segurança', ai);
  assert.deepEqual(c.added, []);
  assert.ok(isDefaultChoice(c));
});

test('trecho fora da síntese ou igual à ideia-chave não entra', () => {
  const c = { added: ['habeas corpus', 'protege'], removed: [] };
  assert.deepEqual(effectiveKeywords(ai, c, summary, 'protege'), ai);
  assert.equal(checkPin('habeas corpus', { summary }).ok, false);
  assert.equal(checkPin('protege', { summary, prime: 'protege' }).ok, false);
  assert.deepEqual(checkPin('  mandado de segurança, ', { summary, current: ai }), { ok: true, text: 'mandado de segurança' });
  assert.equal(checkPin('direito líquido e certo', { summary, current: ai }).ok, false);
});

test('limite de rótulos por nó', () => {
  const many = Array.from({ length: MAX_KEYWORDS }, (_, i) => 'k' + i);
  const text = many.join(' ') + ' extra';
  assert.equal(effectiveKeywords(many, { added: ['extra'] }, text, '').length, MAX_KEYWORDS);
  assert.equal(checkPin('extra', { summary: text, current: many }).ok, false);
});
