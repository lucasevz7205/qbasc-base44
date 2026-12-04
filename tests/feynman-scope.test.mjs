import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import test from 'node:test';
import { build } from 'esbuild';
import { FEYNMAN_SCOPE_LIMITS, FEYNMAN_SUBJECT_GUIDES, feynmanMapGroups } from '../src/lib/feynman-scope.js';

test('lista os nós de todos os mapas do assunto com seus caminhos', () => {
  const maps = [
    { id: 'm1', topicId: 'cp-4', title: 'Poderes', nodes: [
      { id: 'm1', label: 'Poderes' },
      { id: 'r1', label: 'Executivo', parent: 'm1' },
      { id: 'n1', label: 'Controle', parent: 'r1' },
      { id: 'r2', label: 'Judiciário', parent: 'm1' },
      { id: 'n2', label: 'Controle', parent: 'r2' },
    ] },
    { id: 'm2', topicId: 'cp-4', title: 'Instituições', nodes: [{ id: 'm2', label: 'Instituições' }] },
    { id: 'm3', topicId: 'cp-9', title: 'Estado', nodes: [{ id: 'm3', label: 'Estado' }] },
  ];
  const groups = feynmanMapGroups(maps, 'cp-4');
  assert.deepEqual(groups.map(group => group.id), ['m1', 'm2']);
  assert.deepEqual(groups[0].nodes.filter(node => node.label === 'Controle').map(node => node.path), [
    ['Poderes', 'Executivo', 'Controle'], ['Poderes', 'Judiciário', 'Controle'],
  ]);
  assert.deepEqual(feynmanMapGroups(maps, 'sem-mapa'), []);
});

const mocks = {
  '@tanstack/react-start': `export const createServerFn = () => {
    let schema = { parse: input => input };
    let guarded = false;
    return {
      middleware(list) { guarded = Boolean(list.length); return this; },
      validator(input) { schema = input; return this; },
      handler(run) { return async ({ context, data }) => {
        if (guarded && !context.user) throw new Error('Sessão obrigatória');
        return run({ context, data: schema.parse(data) });
      }; },
    };
  };`,
  '@/lib/auth-middleware': 'export const requireUser = Symbol();',
  '@/lib/study-accounts': `export const requireArchitectAccess = async () => null;
    export const preparePersonalMapGan = () => {}; export const prepareGanSourcePassages = () => {};
    export const preparePersonalQuestionEditorial = () => {}; export const saveAutoApprovedMapGan = () => {};`,
  'base44:runtime': 'export const secrets = {};',
};

test('avaliações por nó recebem o recorte e a referência sem excluir o formato por assunto', async () => {
  const bundle = await build({
    bundle: true, write: false, platform: 'node', format: 'esm',
    entryPoints: ['src/lib/server-fns.js'],
    plugins: [{ name: 'mock-feynman', setup(plugin) {
      plugin.onResolve({ filter: /.*/ }, ({ path }) => Object.hasOwn(mocks, path) ? { path, namespace: 'mocks' } : undefined);
      plugin.onLoad({ filter: /.*/, namespace: 'mocks' }, ({ path }) => ({ contents: mocks[path] }));
    } }],
  });
  const { evaluateFeynmanExplanation } = await import('data:text/javascript;base64,' + Buffer.from(bundle.outputFiles[0].contents).toString('base64'));
  const prompts = [];
  const rows = [];
  const entities = { FeynmanAttempt: {
    filter: async (query, _sort, limit = 50) => rows.filter(row => Object.entries(query).every(([key, value]) => row[key] === value)).slice(0, limit),
    create: async row => { rows.push(row); return row; },
  } };
  const context = { user: { id: 'u1', role: 'admin' }, getBase44: () => ({
    asServiceRole: { entities, integrations: { Core: { InvokeLLM: async ({ prompt }) => {
      prompts.push(prompt);
      return {
        clarityScore: 85, modelAnswer: "Imagine duas regras para o mesmo jogo.",
        isAdequateLength: true, lengthFeedback: 'Adequado.', jargonDetected: [],
        jargonFeedback: '', sentenceClarityOk: true, sentenceFeedback: '',
        hasConcreteExample: false, exampleFeedback: 'Inclua um exemplo.',
        gaps: [], nextStep: 'Inclua um exemplo.',
      };
    } } } },
  }) };
  const data = { topicId: 'cp-4', topicLabel: 'Poderes e relações entre poderes', explanation: 'O controle compara a lei com o parâmetro constitucional.' };
  const node = { id: 'n1', label: 'Controle de constitucionalidade', path: ['Poderes', 'Judiciário', 'Controle de constitucionalidade'], summary: 'Exame de compatibilidade com a Constituição.' };

  // 1ª avaliação do recorte: sem resposta-modelo, e o prompt não a pede.
  const first = await evaluateFeynmanExplanation({ context, data: { ...data, subjectLabel: 'Ciência política', node } });
  assert.equal(first.clarityScore, 85);
  assert.equal(first.modelAnswer, null);
  assert.equal(first.modelAnswerLocked, true);
  assert.equal(first.attemptNo, 1);
  assert.deepEqual(first.quota, { used: 1, limit: 20 });
  assert.doesNotMatch(prompts[0], /- modelAnswer:/);
  assert.ok(prompts[0].includes(JSON.stringify({ materia: 'Ciência política', assunto: data.topicLabel, no: node })));
  assert.match(prompts[0], /Avalie o nó escolhido, sem exigir cobertura de outros ramos/);
  assert.equal(rows.length, 1);
  assert.equal(rows[0].attempt_no, 1);
  assert.equal(rows[0].node_id, 'n1');
  assert.equal(rows[0].model_answer_revealed, false);

  // 2ª avaliação do mesmo recorte: libera a resposta-modelo.
  const second = await evaluateFeynmanExplanation({ context, data: { ...data, subjectLabel: 'Ciência política', node } });
  assert.equal(second.modelAnswer, "Imagine duas regras para o mesmo jogo.");
  assert.equal(second.modelAnswerLocked, false);
  assert.equal(second.attemptNo, 2);
  assert.match(prompts[1], /- modelAnswer:/);
  assert.equal(rows[1].model_answer_revealed, true);

  // Outro recorte (sem nó) volta a ser a 1ª tentativa.
  const other = await evaluateFeynmanExplanation({ context, data });
  assert.equal(other.attemptNo, 1);
  assert.ok(prompts[2].includes(JSON.stringify({ assunto: data.topicLabel })));
  await assert.rejects(evaluateFeynmanExplanation({ context, data: { ...data, node: { ...node, summary: 'x'.repeat(FEYNMAN_SCOPE_LIMITS.summary + 1) } } }));
  await assert.rejects(evaluateFeynmanExplanation({ context: {}, data }), /Sessão obrigatória/);
  assert.match(prompts[2], /colega de estudo iniciante/);
  for (const [audience, expected] of [['child', 'criança curiosa de 10 anos'], ['exam', 'banca avaliadora Cebraspe']]) {
    await evaluateFeynmanExplanation({ context, data: { ...data, audience } });
    assert.ok(prompts.at(-1).includes(expected));
  }
  await assert.rejects(evaluateFeynmanExplanation({ context, data: { ...data, audience: 'outro' } }));
  assert.equal(prompts.length, 5);

  // Cota diária: a 21ª avaliação do dia é recusada antes de chamar a IA.
  const day = rows[0].day;
  while (rows.filter(row => row.day === day).length < 20) rows.push({ owner_id: 'u1', day, scope_key: 'x' });
  await assert.rejects(evaluateFeynmanExplanation({ context, data }), /avaliações de hoje/);
  assert.equal(prompts.length, 5);
});

test('orientação por matéria só vale para ids conhecidos', () => {
  assert.ok(Object.hasOwn(FEYNMAN_SUBJECT_GUIDES, 'da'));
  assert.equal(Object.hasOwn(FEYNMAN_SUBJECT_GUIDES, 'constructor'), false);
});

test('reexplicação de memória volta em 1, 3 e 7 dias a partir da última tentativa do recorte', async () => {
  const { feynmanDueScopes, FEYNMAN_REVIEW_LIMIT } = await import('../src/lib/feynman-scope.js');
  const row = (scope, day, extra = {}) => ({ scope_key: scope, topic_id: 'cp-4', node_id: 'n1', subject_id: 'cp', audience: 'exam', day, ...extra });
  const rows = [
    row('a', '2026-12-01'),                                   // 1 tentativa, 3 dias atrás: vencida (intervalo 1)
    row('b', '2026-12-01'), row('b', '2026-12-02'),           // 2 tentativas, última há 2 dias: ainda não (intervalo 3)
    row('c', '2026-11-20'), row('c', '2026-11-21'), row('c', '2026-11-22'), // 3 tentativas, há 12 dias: vencida (intervalo 7)
    row('d', '2026-12-04'),                                   // feita hoje: não volta hoje
    row('e', 'ontem'), { scope_key: 'f', day: '2026-12-01' }, // linhas inválidas são ignoradas
  ];
  const due = feynmanDueScopes(rows, '2026-12-04');
  assert.deepEqual(due.map(item => item.scopeKey), ['c', 'a']);
  assert.equal(due[0].overdueDays, 5);
  assert.equal(due[0].attempts, 3);
  assert.equal(due[1].topicId, 'cp-4');
  assert.deepEqual(feynmanDueScopes(rows, 'hoje'), []);
  assert.deepEqual(feynmanDueScopes(null, '2026-12-04'), []);
  const many = Array.from({ length: 20 }, (_, i) => row('s' + i, '2026-11-01'));
  assert.equal(feynmanDueScopes(many, '2026-12-04').length, FEYNMAN_REVIEW_LIMIT);
});

test('referências do nó entram no prompt só como títulos e a lista de reexplicação usa só as tentativas da própria conta', async () => {
  const bundle = await build({
    bundle: true, write: false, platform: 'node', format: 'esm',
    entryPoints: ['src/lib/server-fns.js'],
    plugins: [{ name: 'mock-feynman', setup(plugin) {
      plugin.onResolve({ filter: /.*/ }, ({ path }) => Object.hasOwn(mocks, path) ? { path, namespace: 'mocks' } : undefined);
      plugin.onLoad({ filter: /.*/, namespace: 'mocks' }, ({ path }) => ({ contents: mocks[path] }));
    } }],
  });
  const { evaluateFeynmanExplanation, listFeynmanDue } = await import('data:text/javascript;base64,' + Buffer.from(bundle.outputFiles[0].contents).toString('base64'));
  const prompts = [];
  const today = new Date().toLocaleDateString('en-CA', { timeZone: 'America/Sao_Paulo' });
  const old = new Date(Date.now() - 9 * 86400000).toLocaleDateString('en-CA', { timeZone: 'America/Sao_Paulo' });
  const rows = [
    { owner_id: 'u1', scope_key: 'mine', topic_id: 'cp-4', node_id: 'n1', subject_id: 'cp', audience: 'exam', day: old },
    { owner_id: 'u2', scope_key: 'other', topic_id: 'cp-9', node_id: '', subject_id: 'cp', audience: 'exam', day: old },
  ];
  const entities = { FeynmanAttempt: {
    filter: async query => rows.filter(row => Object.entries(query).every(([key, value]) => row[key] === value)),
    create: async row => { rows.push(row); return row; },
  } };
  const context = { user: { id: 'u1', role: 'admin' }, getBase44: () => ({
    asServiceRole: { entities, integrations: { Core: { InvokeLLM: async ({ prompt }) => {
      prompts.push(prompt);
      return { clarityScore: 50, isAdequateLength: true, lengthFeedback: '', jargonDetected: [], jargonFeedback: '', sentenceClarityOk: true, sentenceFeedback: '', hasConcreteExample: true, exampleFeedback: '', gaps: [], nextStep: 'Reescreva.' };
    } } } },
  }) };
  const node = { id: 'n1', label: 'Controle', path: ['Poderes', 'Controle'] };
  const data = { topicId: 'cp-4', topicLabel: 'Poderes', node, explanation: 'O controle compara a lei com a Constituição.' };

  const withSources = await evaluateFeynmanExplanation({ context, data: { ...data, sources: ['Aula 05 - Ciência Política', 'Constituição Federal'] } });
  assert.equal(withSources.sourceChecked, false);
  assert.match(prompts[0], /texto das fontes NÃO foi enviado/);
  assert.ok(prompts[0].includes('Aula 05 - Ciência Política'));
  await evaluateFeynmanExplanation({ context, data: { ...data, node: undefined } });
  assert.match(prompts[1], /Nenhuma fonte foi enviada/);
  await assert.rejects(evaluateFeynmanExplanation({ context, data: { ...data, sources: Array(6).fill('fonte') } }));

  const { due } = await listFeynmanDue({ context });
  assert.deepEqual(due.map(item => item.scopeKey), ['mine']);
  assert.ok(rows.some(row => row.day === today));
  await assert.rejects(listFeynmanDue({ context: {} }), /Sessão obrigatória/);
});
