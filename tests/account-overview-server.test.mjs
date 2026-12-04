import test from "node:test";
import assert from "node:assert/strict";
import process from "node:process";
import { Buffer } from "node:buffer";
import { build } from "esbuild";

const stubs = {
  "@tanstack/react-start": `export const createServerFn = () => {
    let schema, guarded;
    return {
      middleware(value) { guarded = Boolean(value.length); return this; },
      validator(value) { schema = value; return this; },
      handler(fn) { return async ({ context, data }) => {
        if (guarded && !context.user) throw new Error('Sessão obrigatória');
        return fn({ context, data: schema ? schema.parse(data) : data });
      }; },
    };
  };`,
  "@/lib/auth-middleware": "export const requireUser = Symbol('requireUser');",
};

const { outputFiles } = await build({
  bundle: true, write: false, platform: "node", format: "esm",
  stdin: { contents: "export { viewStudyAccount, previewStudentScreen } from './src/lib/study-accounts.js';", resolveDir: process.cwd() },
  plugins: [{ name: "router-test-runtime", setup(builder) {
    builder.onResolve({ filter: /.*/ }, ({ path }) => Object.hasOwn(stubs, path) ? { path, namespace: "stub" } : undefined);
    builder.onLoad({ filter: /.*/, namespace: "stub" }, ({ path }) => ({ contents: stubs[path], loader: "js" }));
  } }],
});
const { viewStudyAccount, previewStudentScreen } = await import('data:text/javascript;base64,' + Buffer.from(outputFiles[0].contents).toString('base64'));

test('entrada do servidor exige sessão, função administrativa e somente o ID', async () => {
  const context = { getBase44() { assert.fail('SDK consultado antes da autorização'); } };
  await assert.rejects(viewStudyAccount({ context, data: { id: 'a' } }), /Sessão obrigatória/);
  context.user = { role: 'user' };
  await assert.rejects(viewStudyAccount({ context, data: { id: 'a' } }), /administrativo restrito/);
  context.user.role = 'admin';
  for (const data of [{ id: '../a' }, { id: 'a', role: 'admin' }])
    await assert.rejects(viewStudyAccount({ context, data }), { name: 'ZodError' });
});

test('leitura real de documentos filtra conta, coleção e campos, sem operações de escrita', async () => {
  const records = ['a', 'b'].flatMap(id => [
    { collection: 'qbasc-contas', legacy_id: id, payload_json: JSON.stringify({ name: id, status: 'active', email: 'privado' }) },
    { collection: 'qbasc-conta:' + id + ':edital', legacy_id: 'dc-1', payload_json: JSON.stringify({ titulo: 'Tema de ' + id, materia: 'Direito' }) },
  ]);
  const snapshot = JSON.stringify(records);
  const entities = {
    ClaudeDocument: { filter: async query => records.filter(row => Object.entries(query).every(([k,v]) => row[k] === v)) },
    User: { filter: async ({ id }) => [{ id, role: 'user' }] },
  };
  const context = { user: { role: 'admin' }, getBase44: () => ({ asServiceRole: { entities } }) };
  const result = await viewStudyAccount({ context, data: { id: 'a' } });
  assert.deepEqual(result.topics.map(t => t.title), ['Tema de a']);
  assert.deepEqual(result.kits.map(k => k.id), ['dc-1']);
  assert.doesNotMatch(JSON.stringify(result), /privado|Tema de b/);
  assert.equal(JSON.stringify(records), snapshot);
});

test('prévia valida sessão, papel, conta e assunto em cada leitura sem alterar dados', async () => {
  const records = [
    ...['cargo1','outro','suspensa'].map(id => ({ collection: 'qbasc-contas', legacy_id: id,
      payload_json: JSON.stringify({ status: id === 'suspensa' ? 'suspended' : 'active', exam: 'Concurso fictício' }) })),
    ...['cargo1','outro'].flatMap(id => [
      { collection: 'qbasc-conta:' + id + ':edital', legacy_id: id + '-1',
        payload_json: JSON.stringify({ titulo: 'Tema ' + id, prova: 'P1', materia: 'Matéria' }) },
      { collection: 'qbasc-conta:' + id + ':questoes', legacy_id: 'q',
        payload_json: JSON.stringify({ topico: id + '-1', enunciado: 'Item ' + id, gabarito: 'C', comentario: 'PRIVADO' }) },
    ]),
    { collection: 'qbasc-conta:cargo1:revisao', legacy_id: 'cargo1-1.cartoes',
      payload_json: JSON.stringify({ topico: 'cargo1-1', cartoes: [{ q: 'PRIVADO', a: 'PRIVADO' }] }) },
  ];
  const snapshot = JSON.stringify(records);
  const reads = [];
  const entities = {
    ClaudeDocument: { filter: async query => {
      reads.push(query.collection);
      return records.filter(row => Object.entries(query).every(([k,v]) => row[k] === v));
    } },
    User: { filter: async ({ id }) => [{ id, role: 'user' }] },
  };
  const context = { user: { role: 'admin' }, getBase44: () => ({ asServiceRole: { entities } }) };
  const request = { id: 'cargo1', screen: 'questions', topic: 'cargo1-1', index: 0 };
  const read = data => previewStudentScreen({ data, context });
  const page = await read(request);
  assert.equal(page.content.statement, 'Item cargo1');
  assert.deepEqual(page, await read(request));
  assert.doesNotMatch(JSON.stringify(page), /PRIVADO|outro|gabarito/);
  assert.equal((await read({ ...request, screen: 'flashcards' })).content, null);
  assert.equal((await read({ id: 'cargo1', screen: 'edital' })).edital.subjects[0].topics.length, 1);
  await assert.rejects(read({ ...request, topic: 'outro-1' }));
  await assert.rejects(read({ ...request, index: 1 }));
  assert.ok(reads.every(key => key === 'qbasc-contas' || /^qbasc-conta:cargo1:(edital|questoes|revisao|curadoria)$/.test(key)));
  const count = reads.length;
  assert.deepEqual(await read({ ...request, id: 'suspensa' }), { screen: 'blocked', suspended: true });
  assert.deepEqual(reads.slice(count), ['qbasc-contas']);
  context.user.role = 'user';
  await assert.rejects(read(request), /administrativo restrito/);
  context.user = null;
  await assert.rejects(read(request), /Sessão obrigatória/);
  context.user = { role: 'admin' };
  await assert.rejects(read({ ...request, id: '../outro' }), { name: 'ZodError' });
  await assert.rejects(read({ ...request, screen: 'save' }), { name: 'ZodError' });
  assert.equal(JSON.stringify(records), snapshot);
});

test('inventário cobre as rotas de aluno; todas exigem admin e preservam contas e sessões', async () => {
  const { readdirSync } = await import('node:fs');
  const { previewRoutes, previewResources } = await import('../src/lib/student-preview-routes.js');
  const outside = ['__root','administracao','boas-vindas','login','register','forgot-password','reset-password','mfa'];
  const files = readdirSync('src/routes').filter(f => f.endsWith('.jsx')).map(f => f.slice(0,-4));
  assert.deepEqual(files.filter(f => !outside.includes(f)).map(f => f === 'index' ? '/' : '/' + f).sort(), Object.values(previewRoutes).sort());
  const rows = Object.freeze([
    { collection: 'qbasc-contas', legacy_id: 'fixture', payload_json: '{"status":"active","architectEnabled":true}' },
    { collection: 'qbasc-conta:fixture:edital', legacy_id: 'da-1', payload_json: '{"materia":"Direito","prova":"P1","titulo":"Tema"}' },
    { collection: 'qbasc-conta:fixture:revisao', legacy_id: 'da-1.mapa', payload_json: '{"topico":"da-1","mapa":{"centro":"PRIVADO"}}' },
  ].map(Object.freeze));
  const reads = [];
  const entities = { ClaudeDocument: { filter: async q => {
    reads.push(q.collection);
    return rows.filter(r => Object.entries(q).every(([k,v]) => r[k] === v));
  } }, User: { filter: async ({id}) => [{id,role:'user'}] } };
  for (const screen of [...Object.keys(previewRoutes),'clock']) {
    const data = { id:'fixture', screen, ...(previewResources.includes(screen) ? { topic:'da-1',index:0 } : {}) };
    await assert.rejects(previewStudentScreen({ context:{user:{role:'user'}}, data }), /administrativo restrito/);
    const context = { user:{role:'admin'}, getBase44:()=>({asServiceRole:{entities}}) };
    const value = await previewStudentScreen({ context, data });
    assert.deepEqual(value, await previewStudentScreen({ context, data }));
    assert.doesNotMatch(JSON.stringify(value), /PRIVADO/);
    if(screen === 'map') assert.deepEqual(value.nodes, []);
  }
  assert.ok(reads.every(c => ['qbasc-contas', ...['edital','questoes','curadoria','revisao'].map(k => 'qbasc-conta:fixture:'+k)].includes(c)));
});
