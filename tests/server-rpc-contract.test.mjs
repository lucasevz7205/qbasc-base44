
import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import process from 'node:process';
import test from 'node:test';
import { build } from 'esbuild';

// Execute a fachada real, mas substitua roteador, segredos e serviços por fixtures.
const runtime = {
  '@tanstack/react-start': [
    'export const createServerFn = ({ method }) => {',
    '  let middleware = [], schema;',
    '  return {',
    '    middleware(value) { middleware = value; return this; },',
    '    validator(value) { schema = value; return this; },',
    '    handler(run) {',
    '      return Object.assign(async ({ data, context }) => {',
    '        if (middleware.length && !context.user) throw new Error("Sessão obrigatória");',
    '        return run({ data: schema ? schema.parse(data) : data, context });',
    '      }, { method, guarded: middleware.map(item => item.name), checksInput: Boolean(schema) });',
    '    },',
    '  };',
    '};',
  ].join('\n'),
  '@/lib/auth-middleware': 'export function requireUser() {}',
  '@/lib/study-accounts': [
    'export const requireArchitectAccess = () => { throw new Error("Acesso inesperado"); };',
    'export const preparePersonalMapGan = requireArchitectAccess;',
    'export const prepareGanSourcePassages = requireArchitectAccess;',
    'export const preparePersonalQuestionEditorial = requireArchitectAccess;',
    'export const saveAutoApprovedMapGan = requireArchitectAccess;',
  ].join('\n'),
  'base44:runtime': 'export const secrets = { get() { throw new Error("Segredo inesperado"); } };',
};
const { outputFiles } = await build({
  bundle: true, write: false, platform: 'node', format: 'esm', absWorkingDir: process.cwd(),
  entryPoints: ['src/lib/server-fns.js'],
  plugins: [{ name: 'server-contract-fixtures', setup(plugin) {
    plugin.onResolve({ filter: /.*/ }, ({ path }) => Object.hasOwn(runtime, path) ? { path, namespace: 'fixture' } : undefined);
    plugin.onLoad({ filter: /.*/, namespace: 'fixture' }, ({ path }) => ({ contents: runtime[path], loader: 'js' }));
  } }],
});
const rpc = await import('data:text/javascript;base64,' + Buffer.from(outputFiles[0].contents).toString('base64'));

test('fachada conserva todas as declarações, verbos, autenticação explícita e validação', async () => {
  const expected = {
    advanceCognition: ['POST', ['requireUser'], true],
    readCognition: ['GET', ['requireUser'], true],
    listCognition: ['GET', ['requireUser'], false],
    assessCornellNotebook: ['POST', ['requireUser'], true],
    askArchitectTutor: ['POST', ['requireUser'], true],
    askNavegadorPlanner: ['POST', ['requireUser'], true],
    correctFlashcardWithArchitect: ['POST', ['requireUser'], true],
    evaluateFeynmanExplanation: ['POST', ['requireUser'], true],
    evaluateMapEvocation: ['POST', ['requireUser'], true],
    explainMapKeyword: ['POST', ['requireUser'], true],
    listFeynmanDue: ['GET', ['requireUser'], false],
    extractMaterialText: ['POST', [], true],
    generateCornellCues: ['POST', ['requireUser'], true],
    generateFlashcardsFromMaterial: ['POST', ['requireUser'], true],
    generateMindMapFlashcards: ['POST', ['requireUser'], true],
    generateMindMapGanQuestions: ['POST', ['requireUser'], true],
    getArchitectModelTelemetry: ['GET', ['requireUser'], false],
    getArchitectProviderStatus: ['GET', ['requireUser'], false],
    getServerTime: ['GET', [], false],
    proposeEditorialRevision: ['POST', ['requireUser'], true],
  };
  const actual = Object.fromEntries(Object.entries(rpc).map(([name, fn]) => [name, [fn.method, fn.guarded, fn.checksInput]]));
  assert.deepEqual(actual, expected);
  const result = await rpc.getServerTime({ data: null, context: {} });
  assert.deepEqual(Object.keys(result), ['now']);
  assert.equal(new Date(result.now).toISOString(), result.now);
});

const admin = { user: { id: 'fixture-admin', role: 'admin' } };
const planInput = { resumo: { prioridadesCalculadas: [] }, userMessage: '  Explique as prioridades  ' };

test('Navegador bloqueia falta de sessão, conta não admin e resumo excedente antes do provedor', async () => {
  const getBase44 = () => assert.fail('não deve acessar o provedor');
  await assert.rejects(rpc.askNavegadorPlanner({ data: planInput, context: { getBase44 } }), /Sessão obrigatória/);
  await assert.rejects(rpc.askNavegadorPlanner({ data: planInput, context: { user: { role: 'user' }, getBase44 } }), /não está liberado/);
  await assert.rejects(rpc.askNavegadorPlanner({ data: { ...planInput, resumo: { filler: 'a'.repeat(24000) } }, context: { ...admin, getBase44 } }), /Resumo grande demais/);
});

test('Navegador entrega explicação no formato público sem gravar propostas', async () => {
  const calls = [];
  const output = {
    resposta: 'Não há recomendações acionáveis.',
    propostas: [{ topicId: 'fixture', data: '2026-12-10', minutos: 20, motivo: 'fictício' }],
  };
  const context = { ...admin, getBase44: () => ({ asServiceRole: { integrations: { Core: {
    InvokeLLM: async request => { calls.push(request); return output; },
  } } } }) };
  const explained = await rpc.askNavegadorPlanner({ data: planInput, context });
  assert.deepEqual(explained, { resposta: output.resposta, propostas: [], provider: 'base44', usouBackup: false });
  const legacy = await rpc.askNavegadorPlanner({ data: { ...planInput, resumo: {} }, context });
  assert.deepEqual(legacy, { ...output, provider: 'base44', usouBackup: false });
  assert.equal(calls.length, 2);
  assert.match(calls[0].prompt, /prioridadesCalculadas/);
  assert.deepEqual(calls[0].response_json_schema.required, ['resposta', 'propostas']);
});
