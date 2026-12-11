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

test('ideia-chave própria: troca, guarda junto dos rótulos e volta à da IA', async () => {
  const { effectivePrime, checkPrime, setPrime, choiceSignature } = await import('../src/lib/keyword-choice-logic.js');
  const aiPrime = 'direito líquido e certo';
  assert.equal(effectivePrime(aiPrime, undefined, summary), aiPrime);
  assert.equal(checkPrime('habeas corpus', { summary }).ok, false);
  assert.equal(checkPrime(aiPrime, { summary, prime: aiPrime }).ok, false);
  const ok = checkPrime(' mandado de segurança. ', { summary, prime: aiPrime });
  assert.deepEqual(ok, { ok: true, text: 'mandado de segurança' });
  let c = setPrime(undefined, ok.text, aiPrime);
  assert.equal(effectivePrime(aiPrime, c, summary), 'mandado de segurança');
  assert.equal(isDefaultChoice(c), false);
  c = pinKeyword(c, 'ato de autoridade pública', ai);
  c = unpinKeyword(c, 'ato de autoridade', ai);
  assert.equal(c.prime, 'mandado de segurança', 'mexer nos rótulos não apaga a ideia-chave');
  assert.notEqual(choiceSignature(c), choiceSignature({ ...c, prime: '' }));
  // a prime própria some da lista de rótulos; a antiga da IA não vira rótulo sozinha
  const withKey = pinKeyword(c, 'mandado de segurança', ai);
  assert.ok(!effectiveKeywords(ai, withKey, summary, 'mandado de segurança').includes('mandado de segurança'));
  // trecho que saiu da síntese: volta a valer a da IA
  assert.equal(effectivePrime(aiPrime, c, 'outra síntese com direito líquido e certo'), aiPrime);
  c = setPrime(c, '', aiPrime);
  assert.equal(c.prime, '');
  assert.equal(setPrime(undefined, aiPrime, aiPrime).prime, '');
});
