import { URL } from 'node:url';
import test from 'node:test';
import assert from 'node:assert/strict';
import { registerHooks } from 'node:module';
import { readAccountOverview } from '../src/lib/account-overview.js';

const hooks = registerHooks({ resolve(name, context, next) {
  return next(name.startsWith('@/lib/') ? new URL('../src/lib/' + name.slice(6) + '.js', import.meta.url).href : name, context);
} });
const { adaptStudy } = await import('../src/lib/qb-real-model.js');
hooks.deregister();

function fixture({ role = 'admin', status = 'active', fail, mismatch = false } = {}) {
  const calls = [];
  const rows = { a: { id: 'a', name: 'Ana', email: 'privado', status, architectEnabled: true },
    b: { id: 'b', name: 'Outro aluno' } };
  const before = JSON.parse(JSON.stringify(rows));
  const context = { user: { role }, getBase44() {
    calls.push('sdk');
    return { asServiceRole: { entities: { User: { filter: async ({ id }) => [{ id: mismatch ? 'b' : id, role: 'user' }] } } } };
  } };
  const deps = {
    account: async (_, id) => rows[id],
    loadDocuments: async (_, collection) => {
      calls.push(collection);
      assert.match(collection, /^qbasc-conta:a:(edital|questoes|revisao)$/);
      const key = collection.split(':').pop();
      if (key === fail) throw Error('erro privado');
      if (key === 'edital') return [{ id: 'dc-1', materia: 'Direito', titulo: 'Tema' }];
      if (key === 'questoes') return [{ id: 'q', topico: 'dc-1', enunciado: 'texto privado', gabarito: 'C' }];
      return [];
    }, adaptStudy,
  };
  return { read: id => readAccountOverview(context, id, deps), calls, rows, before };
}

test('admin consulta apenas a conta escolhida sem escrita ou exposição de conteúdo', async () => {
  const f = fixture();
  const value = await f.read('a');
  assert.equal(value.name, 'Ana');
  assert.equal(value.architect, true);
  assert.equal(value.kits[0].questions, 1);
  assert.doesNotMatch(JSON.stringify(value), /privado|Outro aluno/);
  assert.deepEqual(f.rows, f.before);
});

test('usuário comum e IDs inválidos são rejeitados antes do SDK', async () => {
  for (const [role, id] of [['user', 'a'], ['admin', '../b'], ['admin', null]]) {
    const f = fixture({ role });
    await assert.rejects(f.read(id));
    assert.deepEqual(f.calls, []);
  }
  await assert.rejects(fixture().read('inexistente'));
  await assert.rejects(fixture({ mismatch: true }).read('a'));
});

test('suspensão mantém atribuição e bloqueia permissões', async () => {
  const result = await fixture({ status: 'suspended' }).read('a');
  assert.ok(result.architectAssigned);
  assert.equal(result.active, false);
  assert.equal(result.architect, false);
  assert.equal(result.reformulate, false);
});

test('falha em kits preserva edital e falha em edital mantém estado desconhecido', async () => {
  const a = await fixture({ fail: 'revisao' }).read('a');
  assert.equal(a.topics.length, 1);
  assert.equal(a.kits, null);
  const b = await fixture({ fail: 'edital' }).read('a');
  assert.equal(b.topics, null);
  assert.equal(b.kits, null);
});

test('kit central disponível, substituído ou ausente conforme o conteúdo do assunto', async () => {
  const edital = [{ id: 'dc-1', materia: 'Direito' }, { id: 'dc-2', materia: 'Direito' }];
  const centralKitModules = { '../../data/kits/dc/dc-1/mapa.json': { centro: 'Mapa central' } };
  for (const stored of [false, true]) {
    const kitAccess = new Map();
    const revisao = stored ? [{ id: 'dc-1.mapa', topico: 'dc-1', mapa: { centro: 'Mapa da conta' } }] : [];
    adaptStudy({ edital, revisao }, { role: 'user' }, undefined, { centralKitModules, kitAccess });
    assert.equal(kitAccess.get('dc-1'), !stored);
    assert.equal(kitAccess.has('dc-2'), false);
  }
});
