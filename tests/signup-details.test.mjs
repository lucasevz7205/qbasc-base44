import test from 'node:test';
import assert from 'node:assert/strict';
import { EXAM_MAX, NAME_MAX, SIGNUP_KEY, cleanSignupDetails, clearSignupDetails, stashSignupDetails, takeSignupDetails } from '../src/lib/signup-details.js';

const memory = () => {
  const data = new Map();
  return { getItem: key => data.get(key) ?? null, setItem: (key, value) => data.set(key, String(value)), removeItem: key => data.delete(key) };
};

test('nome e concurso são normalizados e limitados', () => {
  assert.deepEqual(cleanSignupDetails({ name: '  Ana   Souza ', exam: ' Câmara  dos Deputados ' }), { name: 'Ana Souza', exam: 'Câmara dos Deputados' });
  const long = cleanSignupDetails({ name: 'a'.repeat(500), exam: 'b'.repeat(500) });
  assert.equal(long.name.length, NAME_MAX);
  assert.equal(long.exam.length, EXAM_MAX);
  assert.deepEqual(cleanSignupDetails(null), { name: '', exam: '' });
});

test('os dados esperam na aba até o primeiro acesso e saem uma vez', () => {
  const storage = memory();
  assert.equal(stashSignupDetails(storage, { name: '', exam: '  ' }), false);
  assert.equal(takeSignupDetails(storage), null);
  assert.equal(stashSignupDetails(storage, { name: 'Ana', exam: '' }), true);
  assert.deepEqual(takeSignupDetails(storage), { name: 'Ana', exam: '' });
  clearSignupDetails(storage);
  assert.equal(takeSignupDetails(storage), null);
});

test('conteúdo corrompido na aba é ignorado', () => {
  const storage = memory();
  storage.setItem(SIGNUP_KEY, '{não é json');
  assert.equal(takeSignupDetails(storage), null);
  storage.setItem(SIGNUP_KEY, JSON.stringify({ name: 7, exam: ['x'] }));
  assert.deepEqual(takeSignupDetails(storage), { name: '7', exam: 'x' });
});
