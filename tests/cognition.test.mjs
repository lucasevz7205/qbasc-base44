import test from 'node:test';
import assert from 'node:assert/strict';
import { randomUUID } from 'node:crypto';
import { createCognitionHandlers } from '../src/lib/server/cognition-api.js';
import { cognitionLedger, verifyCognitionSource } from '../src/lib/server/cognition-flow.js';
import { recomendarCognicao } from '../src/lib/navegador-prioridades.js';
import { propostaCognitivaNavegador } from '../src/lib/navegador-planner.js';
import { examples, fakeStore, fixtureModel, testTopics, scenario } from './fixtures/cognition.mjs';

function make(model = fixtureModel) {
  const { rows, entity } = fakeStore();
  let enabled = true;
  let date = new Date('2026-12-12T15:00:00Z');
  let modelCalls = 0;
  const catalog = {
    topics: new Map(testTopics.map(t=>[t.id,t])),
    async sources(t) { const ex = examples[t.id]; return ex ? [{ id: 'acervo', titulo: 'Texto da fixture', texto: ex.text }] : []; },
  };
  const handlers = createCognitionHandlers({ enabled: () => enabled,
    loadCatalog: async () => catalog, invoke: async (_context, prompt) => { modelCalls++; return model(prompt); },
    clock: () => date,
  });
  const contextFor = id => ({ user: { id, role: 'user' }, getBase44: () => ({ asServiceRole: { entities: { CognitionEvidence: entity } } }) });
  const context = contextFor('aluno-a');
  return { handlers, context, contextFor, rows, catalog, run: scenario(handlers, context), calls: () => modelCalls, tick: days => {
    date = new Date(+date + days * 86400000);
  }, disable: () => { enabled = false; } };
}

for (const topicId of ['lg-2', 'ti-5-1', 'cp-99']) {
  test(topicId + ': exposição → evocação sem pista → transferência → revisão → retenção em 7+ dias', async () => {
    const t = make();
    const answer = examples[topicId].answers.join('; ');
    assert.equal((await t.run(topicId,'next',{feynman:true})).stage,'visto');
    assert.equal((await t.run(topicId,'next')).next,'evocar');
    assert.equal((await t.run(topicId,'respond',{answer})).stage,'evocado');
    const transfer = await t.run(topicId,'next');
    assert.equal(transfer.next, 'transferir');
    assert.match(transfer.question, /associação/);
    const result = await t.run(topicId,'respond',{answer});
    assert.equal(result.stage, 'transferido');
    assert.ok(result.waitUntil);
    await assert.rejects(t.run(topicId,'next'), /intervalo/);
    t.tick(1);
    assert.equal((await t.run(topicId,'next',{feynman:true})).next,'revisar');
    assert.equal((await t.run(topicId,'respond',{answer})).stage,'transferido');
    t.tick(6);
    assert.equal((await t.run(topicId,'next')).next,'revisar');
    assert.equal((await t.run(topicId,'respond',{answer})).stage,'dominado');
  });
}

test('parcial registra acertos e lacuna; retomada aceita só o complemento, sem promovê-lo a independente', async () => {
  const t = make(), topicId = 'lg-2';
  const [first, second] = examples[topicId].answers;
  await t.run(topicId,'next');
  const opened = await t.run(topicId,'next');
  const partial = await t.run(topicId,'respond',{ answer:first });
  assert.equal(partial.stage,'parcial');
  assert.deepEqual(partial.gaps,['organização linguística']);
  assert.match(partial.feedback.message,/finalidade social.*Pista:/);
  assert.equal(partial.feedback.source,null);
  const resumed = await t.handlers.readCognitionImpl({ data:{topicId}, context:t.context });
  assert.equal(resumed.question,opened.question);
  assert.equal(resumed.cursor,partial.cursor);
  const result = await t.run(topicId,'respond',{ answer:second });
  assert.equal(result.stage,'assistido');
  assert.equal(result.independent,false);
  const independent = await t.run(topicId,'next');
  assert.notEqual(independent.question,opened.question);
  assert.equal((await t.run(topicId,'respond',{ answer:first + '; ' + second })).independent,true);
});

test('erro explícito orienta correção; uma pista solicitada não conta como domínio', async () => {
  const t = make(), topicId = 'ti-5-1';
  await t.run(topicId,'next');
  await t.run(topicId,'next');
  assert.equal((await t.run(topicId,'hint')).next,'pista');
  const error = await t.run(topicId,'respond',{answer:'Não são critérios distintos.'});
  assert.equal(error.next,'corrigir');
  assert.equal(error.stage,'revisar');
  assert.ok(error.feedback.source);
  assert.equal((await t.run(topicId,'next')).next,'corrigir');
});

test('fonte ausente, citação inventada ou ID incorreto jamais contam como acerto', async () => {
  const t = make();
  const failed = await t.run('da-99','next');
  assert.equal(failed.next,'fonte');
  assert.match(failed.feedback.message,/Não encontrei/);
  assert.equal(t.calls(),0);
  const badSource = make(prompt => ({...fixtureModel(prompt), source:{id:'inventado', quote:examples['cp-99'].text}}));
  assert.equal((await badSource.run('cp-99','next')).stage,'novo');
  assert.equal(verifyCognitionSource({id:'a',quote:'Trecho que não existe aqui.'},[{id:'a',text:'Trecho existente no acervo.'}]),null);
});

test('alteração de fonte durante pergunta impede a avaliação do conteúdo antigo', async () => {
  const t = make();
  const topicId = 'cp-99';
  await t.run(topicId,'next');
  await t.run(topicId,'next');
  t.catalog.sources = async () => [];
  const result = await t.run(topicId,'respond',{ answer:examples[topicId].answers.join('; ') });
  assert.equal(result.next, 'fonte');
  assert.equal(result.question, null);
  assert.equal(result.stage, 'novo');
  assert.equal(t.calls(),2);
});

test('flag fechada, usuário isolado, recorte inexistente e repetição idempotente', async () => {
  const t = make(), topicId = 'lg-2';
  await assert.rejects(t.handlers.readCognitionImpl({data:{topicId},context:{}}), /Acesso/);
  await assert.rejects(t.run('tópico-forjado','next'), /não pertence/);
  const request = { data:{topicId,cursor:'',requestId:randomUUID(),command:'next'}, context:t.context };
  const initial = await t.handlers.cognitionTurnImpl(request);
  const duplicate = await t.handlers.cognitionTurnImpl(request);
  assert.equal(initial.cursor,duplicate.cursor);
  assert.equal(duplicate.resumed,true);
  assert.equal(t.rows.length,1);
  const other = t.contextFor('aluno-b');
  assert.equal((await t.handlers.readCognitionImpl({data:{topicId},context:other})).stage,'novo');
  assert.deepEqual((await t.handlers.listCognitionImpl({context:other})).evidence,[]);
  t.disable();
  assert.deepEqual(await t.handlers.readCognitionImpl({data:{topicId},context:t.context}),{enabled:false});
  await assert.rejects(t.handlers.cognitionTurnImpl(request),/desativada/);
});

test('conflito do mesmo cursor não duplica evidência', async () => {
  const original = { id:'000001',recorded_at:'a',turn_id:'first',previous_turn:'',state_json:'{"v":1}' };
  const loser = { ...original,id:'000002',recorded_at:'b',turn_id:'other',state_json:'{"v":2}' };
  assert.deepEqual(cognitionLedger([loser,original]).history,[{v:1}]);
});

test('Navegador une gap e ranking sem editar agenda, com bloco isolado de 45 min', async () => {
  const t = make(), topicId='cp-99';
  await t.run(topicId,'next');
  await t.run(topicId,'next');
  await t.run(topicId,'respond',{answer:examples[topicId].answers[0]});
  const records = JSON.parse(JSON.stringify(t.rows));
  const { evidence } = await t.handlers.listCognitionImpl({context:t.context});
  const subjects = testTopics.map(t=>({ id:t.subjectId, topics:[t] }));
  const priorities = [{topicId,motivo:'Ocorrência no ranking atual'}];
  const result = propostaCognitivaNavegador(recomendarCognicao({prioridades:priorities,evidence,subjects}));
  assert.equal(result.topicId,topicId);
  assert.match(result.reason,/conformidade normativa/);
  assert.equal(result.rankingReason,priorities[0].motivo);
  assert.deepEqual(result.block,{minutes:45,topics:1,separateBreak:true});
  assert.equal(Object.hasOwn(result,'date')||Object.hasOwn(result,'tasks'),false);
  assert.deepEqual(t.rows,records);
});
