import fs from 'node:fs';
import assert from 'node:assert/strict';
import test from 'node:test';
import { URL } from 'node:url';
import { explainCacheKey, readExplain, writeExplain, pruneExplains, textPrint } from '../src/lib/keyword-explain-cache.js';

const read = p => fs.readFileSync(new URL('../' + p, import.meta.url), 'utf8');

function memoryStorage() {
  const m = new Map();
  return {
    get length() { return m.size; },
    key: i => [...m.keys()][i] ?? null,
    getItem: k => (m.has(k) ? m.get(k) : null),
    setItem: (k, v) => m.set(k, String(v)),
    removeItem: k => m.delete(k),
  };
}

test('chave do cache muda com conta, nó, rótulo e síntese', () => {
  const base = { accountId: 'u1', nodeId: 'lp-5-6::r::0.1', keyword: 'assiste razão ao réu', summary: 'Assistir: ...' };
  const k = explainCacheKey(base);
  assert.equal(k, explainCacheKey({ ...base }));
  assert.notEqual(k, explainCacheKey({ ...base, accountId: 'u2' }));
  assert.notEqual(k, explainCacheKey({ ...base, nodeId: 'outro' }));
  assert.notEqual(k, explainCacheKey({ ...base, keyword: 'Ajudar: VTD' }));
  assert.notEqual(k, explainCacheKey({ ...base, summary: 'Assistir: mudou' }));
  assert.equal(textPrint('a'), textPrint('a'));
});

test('guarda e lê a explicação; ignora entrada vazia ou quebrada', () => {
  const s = memoryStorage();
  writeExplain('qb-key-explain:v1:x', { explicacao: 'Cabe ao réu.', naProva: 'Troca por VTD.', suficiente: true }, s);
  assert.deepEqual(
    { ...readExplain('qb-key-explain:v1:x', s), at: 0 },
    { explicacao: 'Cabe ao réu.', naProva: 'Troca por VTD.', suficiente: true, at: 0 },
  );
  writeExplain('qb-key-explain:v1:y', { explicacao: '' }, s);
  assert.equal(readExplain('qb-key-explain:v1:y', s), null);
  s.setItem('qb-key-explain:v1:z', '{quebrado');
  assert.equal(readExplain('qb-key-explain:v1:z', s), null);
});

test('mantém só as explicações mais recentes', () => {
  const s = memoryStorage();
  for (let i = 0; i < 5; i++) s.setItem(`qb-key-explain:v1:${i}`, JSON.stringify({ explicacao: 'x', at: i }));
  s.setItem('outra-coisa', '1');
  pruneExplains(s, 3);
  assert.equal(s.getItem('qb-key-explain:v1:0'), null);
  assert.equal(s.getItem('qb-key-explain:v1:1'), null);
  assert.ok(s.getItem('qb-key-explain:v1:4'));
  assert.equal(s.getItem('outra-coisa'), '1');
});

test('quadro do rótulo tocado não tem mais "Tirar do mapa"; o painel Editar rótulos mantém', () => {
  const editor = read('src/components/qb/mindmap/KeywordEditor.jsx');
  const bar = editor.slice(editor.indexOf('export function SummaryPinBar'), editor.indexOf('export function KeywordEditorPanel'));
  assert.doesNotMatch(bar, />Tirar do mapa</);
  assert.match(bar, /ArchitectExplain/);
  const panel = editor.slice(editor.indexOf('export function KeywordEditorPanel'));
  assert.match(panel, /editor\.onUnpin\(k\)/);
});

test('servidor do Arquiteto exige acesso e só usa o material do nó', () => {
  const srv = read('src/lib/server/keyword-explain.server.js');
  assert.match(srv, /await requireArchitectAccess\(context\)/);
  assert.match(srv, /Use SÓ o material do nó/);
  const fns = read('src/lib/server-fns.js');
  assert.match(fns, /export const explainMapKeyword = createServerFn/);
  assert.match(fns, /\.middleware\(\[requireUser\]\)\s*\n\s*\.validator\(MapKeywordExplainInputSchema\)/);
});
