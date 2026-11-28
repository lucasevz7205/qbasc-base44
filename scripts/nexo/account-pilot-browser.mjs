import { Buffer } from 'node:buffer';
/* global window, document */
import { URL } from 'node:url';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import process from 'node:process';
import { LG32_PRACTICES } from '../../src/lib/nexo/lg32-practices.js';
import { TOPIC_ASSEMBLIES } from '../../src/lib/nexo/topic-assemblies.js';

import { REVISION_ACTIVITIES } from '../../src/lib/nexo/revision-activities.js';
import { PILOT_TASKS } from '../../src/lib/nexo/pilot-recommendation.js';
import { RF_ASR_TOPICS } from '../../src/lib/nexo/rf-asr-topics.js';
import { KIT_PUZZLES } from '../../src/lib/nexo/kit-visuals.js';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.NEXO_PLAYWRIGHT || 'playwright');
const origin = 'http://127.0.0.1:' + (process.env.NEXO_TEST_PORT || '4179');
const manual = process.argv.includes('--manual');
const executablePath = process.env.NEXO_CHROMIUM;
const browser = await chromium.launch({
  ...(executablePath ? { executablePath } : { channel: 'msedge' }),
  headless: !manual,
  args: ['--disable-background-networking'],
});
const viewport = manual || process.argv.includes('--wide') ? { width: 1360, height: 980 } : { width: 360, height: 800 };
const context = await browser.newContext({ viewport, serviceWorkers: 'block', hasTouch: process.argv.includes('--orientation') });
const admin = { id: 'nexo-ficticio', full_name: 'Pessoa Fictícia', email: 'piloto@example.invalid', role: 'admin' };
const syllabus = [
  { id: 'lg-3-2', materia: 'lg', titulo: 'Ideia principal e detalhes de apoio' },
  { id: 'cp-8', materia: 'cp', titulo: 'Política internacional e brasileira' },
  { id: 'rf-1-1', materia: 'rf', titulo: 'ASR' },
  { id: 'rf-1', materia: 'rf', titulo: 'Amostragem' },
  { id: 'cp-7', materia: 'cp', titulo: 'Consultas populares' },
  { id: 'ti-5-3', materia: 'ti', titulo: 'Tipos de modelo' },
  { id: 'pl-3-1', materia: 'pl', titulo: 'Sessões conjuntas' },
  { id: 'rf-1-2', materia: 'rf', titulo: 'Modelos de fala end-to-end' },
  { id: 'ti-5-2', materia: 'ti', titulo: 'Paradigmas de aprendizado' },
  { id: 'da-10-1', materia: 'da', titulo: 'Licitações e contratos' },
  { id: 'lp-2', materia: 'lp', titulo: 'Tipos e gêneros textuais' },
];
const personal = { ...admin, id: 'nexo-ficticio-pessoal', role: 'user' };
let fixtureUser = admin;
const rows = {
  edital: syllabus,
  questoes: [{ id: 'fixture-item', cap: 'rf-1', enunciado: 'Item fictício de inicialização.', gabarito: 'C' }],
};
const response = (route, json) => route.fulfill({ status: 200, json });
const unexpectedWrites = [];
const blockedBackground = new Set();
await context.route('**/*', async route => {
  const request = route.request();
  const url = new URL(request.url());
  if (url.origin !== origin) return route.abort();
  if (request.method()!=='GET') {
    const handler = url.pathname.startsWith('/_serverFn/')
      ? Buffer.from(url.pathname.slice('/_serverFn/'.length), 'base64url').toString('utf8') : '';
    if (fixtureUser === personal && handler.includes('"export":"loadPersonalStudy_')) {
      return response(route, { result: { profile: {
        id: personal.id, status: 'active', architectEnabled: true,
      }, records: rows } });
    }
    if (url.pathname.endsWith('/analytics/track/batch')) blockedBackground.add('analytics');
    else if (handler.includes('"export":"saveStudyClockRecords_')) blockedBackground.add('study-clock');
    else unexpectedWrites.push(url.pathname);
    return route.abort();
  }
  if (/\/api\/(apps|app-logs)\/|\/_serverFn\//.test(url.pathname)) {
    if (url.pathname.startsWith('/_serverFn/') && Buffer.from(url.pathname.slice('/_serverFn/'.length), 'base64url').toString('utf8').includes('canOpenAccountPilot_')) return response(route, { result: fixtureUser === admin });
    if (url.pathname.endsWith('/entities/User/me') || url.pathname.endsWith('/auth/me')) return response(route, fixtureUser);
    if (url.pathname.endsWith('/entities/ClaudeDocument')) {
      const query = JSON.parse(url.searchParams.get('q') || '{}');
      return response(route, (rows[query.collection] || []).map(data => ({
        legacy_id: data.id, payload_json: JSON.stringify(data),
      })));
    }
    return route.abort();
  }
  return route.continue();
});
await context.addInitScript(() => window.localStorage.setItem('base44_access_token', 'nexo-e2e-fixture'));
const page = await context.newPage();
page.setDefaultTimeout(15000);
page.setDefaultNavigationTimeout(60000);
const errors = [];
page.on('pageerror', error => errors.push(error.message));
const button = name => page.getByRole('button', { name, exact: true });
const text = (value, options) => page.getByText(value, options);
const press = async locator => { await locator.focus(); await page.keyboard.press('Enter'); };
const select = async value => {
  const control = page.getByRole('combobox', { name: 'Tarefa de estudo', exact: true });
  await control.focus();
  await page.keyboard.press('Home');
  const values = await control.locator('option').evaluateAll(options => options.map(option => option.value));
  assert.ok(values.includes(value));
  for (let i=0; i<values.indexOf(value); i++) await page.keyboard.press('ArrowDown');
  assert.equal(await control.inputValue(), value);
};
const isVisible = async locator => locator.waitFor({ state: 'visible' });
const fit = async () => assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true);
async function place(piece, slot) {
  await press(page.getByRole('group', { name: 'Peças disponíveis' }).getByRole('button', { name: piece, exact: true }));
  await press(page.getByRole('group', { name: 'Tabuleiro de associações' }).getByRole('button', { name: slot }));
}
async function openPilot() {
  await isVisible(page.getByRole('tab', { name: 'Laboratório Visual' }));
  await press(page.getByRole('tab', { name: 'Laboratório Visual' }));
  await isVisible(page.getByRole('heading', { name: 'Piloto curado do NEXO' }));
}

async function checkSevenRevisions(scope=page) {
  const button = name=>scope.getByRole('button',{name,exact:true});
  const tasks=scope.getByLabel('Tarefa de estudo',{exact:true});
  const rows = [
    ...LG32_PRACTICES.map(p=>[p.id ?? p.modelId, 'lg']),
    ...['r1','r2'].map(n=>['revisao:pl-3-1:'+n, 'pl']),
    ...['r1','r2','r3','r4','r5','r6'].map(n=>['revisao:rf-1-2:'+n,'rf']),
    ...REVISION_ACTIVITIES.filter(a=>a.revision?.association).map(a=>[a.modelId,'lp']),
    ...REVISION_ACTIVITIES.filter(a=>a.revision?.lesson?.boards?.length).map(a=>[a.modelId,'ti']),
  ];
  const present=await tasks.locator('option').evaluateAll(ns=>ns.map(n=>n.value));
  for(const [id,kind] of rows){
    const taskId=kind==='lg' ? PILOT_TASKS.find(p=>p.modelId===id || p.id===id)?.id : id;
    assert.ok(present.includes(taskId), 'Missing in screen: '+kind+' '+taskId);
    await tasks.selectOption(taskId);
    if (kind==='ti') await button('Modo guiado').click();
    if (kind==='rf') await isVisible(scope.getByRole('heading',{name:'Montagem do Tópico',exact:true}));
    else await isVisible(scope.locator('[data-nexo-puzzle]').first());
    assert.equal(await scope.getByRole('group',{name:'Alternativas',exact:true}).count(),0);
    assert.equal(await scope.getByRole('radio').count(),0);
    if(id==='revisao:rf-1-2:r1') {
      const board=RF_ASR_TOPICS.find(board=>board.id==='r1').puzzle;
      const pieces=scope.getByRole('group',{name:'Peças disponíveis'});
      const puzzle=scope.getByRole('group',{name:'Tabuleiro de associações'});
      for(const slot of board.slots){
        await pieces.getByRole('button',{name:board.pieces.find(piece=>piece.id===slot.expected).label,exact:true}).click();
        await puzzle.getByRole('button',{name:slot.label}).click();
      }
      const source=scope.getByText('Fontes no mapa',{exact:true});
      assert.equal(await source.count(),0);
      await button('Conferir respostas').click();
      await isVisible(source);
      await button('Recomeçar').click();
      assert.equal(await source.count(),0);
    }
  }
  await tasks.selectOption('visual:da-10-1:contratacao-direta');
  await button('Treino livre').click();
  const topics=scope.getByRole('group',{name:'Tópicos de treino'});
  const names=await topics.getByRole('button').allTextContents();
  assert.equal(names.length,2);
  for(const name of names){await topics.getByRole('button',{name,exact:true}).click();
    await button('Conclusão do tópico').click();
    await isVisible(scope.getByRole('group',{name:'Quadro de conclusão do tópico'}));}
  await tasks.selectOption('prever-amostragem');
  process.stdout.write('Sete revisões visíveis em '+viewport.width+' px.\n');
}

async function testLinguistics() {
  await page.goto(origin + '/tutor', { waitUntil: 'domcontentloaded' });
  await openPilot();
  const taskSelect = page.getByRole('combobox', { name: 'Tarefa de estudo' });
  const study = () => page.evaluate(() => window.localStorage.getItem('qbasc:nexo-transfer-1:nexo-ficticio'));
  const initial = await study();
  for (const [index, assembly] of TOPIC_ASSEMBLIES.entries()) {
    const { topic, decision } = assembly;
    await taskSelect.selectOption(LG32_PRACTICES[index].id);
    await isVisible(page.getByRole('heading', { name: topic.t, exact: true }));
    const board = page.getByRole('group', { name: 'Tabuleiro de associações' });
    const slot = prefix => board.getByRole('button').filter({ has: page.getByText(prefix) });
    const move = async (label, slotLabel) => {
      await press(page.getByRole('group', { name: 'Peças disponíveis' }).getByRole('button', {name:label, exact:true}));
      await press(slot(slotLabel));
    };
    const conditionSlot = '1. Condição do cenário', inputSlot = '2. Dado que varia';
    const resultSlot = `3. Resultado · ${decision.question}`;
    const confirm = button('Conferir conclusão');
    await isVisible(confirm);
    assert.equal(await confirm.isDisabled(), true);
    assert.equal(await slot(resultSlot).isDisabled(), true);
    assert.equal(await button('Julgar item inicial (D0)').isEnabled(), true);
    assert.equal(await button('Julgar item D+7').isEnabled(), true);
    const input = ['a', 'b'].find(key => decision.routes.base[key].target !== decision.routes.changed[key].target);
    await move('Condição: '+decision.conditions.base, conditionSlot);
    await move('Dado: '+decision.inputs[input], inputSlot);
    const first = decision.destinations[decision.routes.base[input].target];
    const second = decision.destinations[decision.routes.changed[input].target];
    await move('Resultado: '+first, resultSlot);
    assert.equal(await page.getByRole('list', { name: 'Fontes da decisão' }).count(), 0);
    await press(confirm);
    await isVisible(text('Conclusão correta.', { exact: true }));
    await move('Condição: '+decision.conditions.changed, conditionSlot);
    await isVisible(slot(inputSlot).getByText('Dado: '+decision.inputs[input], { exact: true }));
    await isVisible(slot(resultSlot).getByText('Encaixar peça', { exact: true }));
    assert.equal(await confirm.isDisabled(), true);
    assert.equal(await page.getByRole('list', { name: 'Fontes da decisão' }).count(), 0);
    await move('Resultado: '+first, resultSlot);
    await press(confirm);
    await isVisible(text('Revise a conclusão.', { exact: true }));
    await move('Resultado: '+second, resultSlot);
    await press(confirm);
    await isVisible(text('Conclusão correta.', { exact: true }));
    await fit();
    assert.equal(await study(), initial);
  }

  await press(button('Explorar e praticar'));
  await press(button('Treino de encaixe'));
  assert.equal(await page.getByRole('group', { name: 'Tabuleiro de associações' }).count(), 1);
  await press(button('Fechar'));
  await press(button('Expandir atalho do Arquiteto'));
  await press(page.locator('.qb-architect-launcher').getByRole('button', { name: 'O Arquiteto', exact: true }));
  const dialog = page.getByRole('dialog', { name: /^O Arquiteto$/ });
  await press(dialog.getByRole('tab', { name: 'Laboratório Visual' }));
  await dialog.getByRole('combobox', { name: 'Tarefa de estudo' }).selectOption('identificar-ideia-central');
  await isVisible(dialog.getByRole('heading', { name: TOPIC_ASSEMBLIES[0].topic.t, exact: true }));
  await press(dialog.getByRole('button', { name: 'Explorar e praticar' }));
  await isVisible(dialog.getByText('A biblioteca decidiu facilitar', { exact: false }).first());
  assert.equal(await study(), initial);
  assert.deepEqual(unexpectedWrites, []);
  assert.deepEqual(errors, []);
  process.stdout.write('LG 3.2: 7 Tópicos, dois encaixes por decisão, transferência livre, Tutor e Arquiteto.\n');
}
if (manual) {
  await page.goto(origin + '/tutor');
  process.stdout.write('Prévia fictícia aberta em uma janela isolada. Feche a janela para encerrar.\n');
  await new Promise(resolve => {
    page.once('close', resolve);
    browser.once('disconnected', resolve);
  });
  await browser.close();
  process.exit(0);
}
if (process.argv.includes('--lg-integrated')) {
  try { await testLinguistics(); }
  finally { await browser.close(); }
  process.exit(0);
}
try {
  if (process.argv.includes('--orientation') || process.argv.includes('--orientation-baseline')) {
    const baseline = process.argv.includes('--orientation-baseline');
    await page.goto(origin + '/tutor');
    await openPilot();
    const task = PILOT_TASKS.find(entry => entry.topicTitle);
    await page.getByLabel('Tarefa de estudo', { exact: true }).selectOption(task.id);
    const board = page.getByRole('group', { name: 'Peças disponíveis', exact: true });
    await isVisible(board);
    const guide = page.getByText('Como o mapa vira treino', { exact: true });
    const details = page.locator('.nexo-orientation');
    const artifactDir = process.env.QBASC_QA_ARTIFACTS;
    for (const width of [360, 390, 1360, 680]) {
      await page.setViewportSize({ width, height: 900 });
      await fit();
      if (baseline) assert.equal(await guide.count(), 0);
      if (artifactDir && width !== 680) {
        const heading = page.getByRole('heading', { name: 'Piloto curado do NEXO', exact: true });
        await heading.scrollIntoViewIfNeeded();
        await page.screenshot({ path: artifactDir + '/' + (baseline ? 'antes-' : 'depois-') + width + '.png' });
      }
      if (baseline) continue;
      assert.equal(await details.getAttribute('open'), null);
      await guide.locator('..').press('Enter');
      const diagram = page.getByRole('figure', { name: 'Núcleo e Tópico no mapa deste exercício' });
      await isVisible(diagram);
      const levels = await diagram.locator('li strong').allTextContents();
      assert.deepEqual(levels, ['Núcleo', 'Tópico', 'Ramo', 'Sub-ramo']);
      assert.equal(await diagram.locator('.nexo-orientation__arrow:visible').count(), 3);
      assert.match(await diagram.innerText(), /não mostra os encaixes corretos/);
      assert.match(await diagram.innerText(), /Ideia principal/iu);
      assert.doesNotMatch(await diagram.innerText(), /Atendeu até as oito|Afirmação sustentada|Evidência que sustenta/iu);
      assert.equal(await diagram.locator('[data-topic="true"] strong').innerText(), 'Tópico');
      assert.ok((await guide.locator('..').boundingBox()).height >= 44);
      assert.equal(await guide.locator('..').evaluate(el => el === document.activeElement), true);
      await fit();
      if (artifactDir && width !== 680) await details.screenshot({ path: artifactDir + '/diagrama-' + width + '.png' });
      await guide.locator('..').press('Space');
      assert.equal(await details.getAttribute('open'), null);
      await isVisible(board);
    }
    if (!baseline) {
      await page.setViewportSize({ width: 390, height: 900 });
      await page.getByLabel('Tarefa de estudo', { exact: true }).selectOption('prever-amostragem');
      await guide.locator('..').tap();
      await isVisible(page.getByRole('figure', { name: 'Guia geral da hierarquia' }));
    }
    assert.deepEqual(unexpectedWrites, []);
    assert.deepEqual(errors, []);
    process.stdout.write('NEXO: ' + (baseline ? 'antes' : 'depois, teclado/toque') + ' em 360, 390, 1360 e 680 px.\n');
    process.exitCode = 0;
  } else {

  await page.clock.install({ time: new Date('2026-11-27T15:00:00Z') });
  await page.goto(origin + '/tutor?clear_access_token=true', { waitUntil: 'domcontentloaded' });
  await isVisible(button('Entrar'));
  assert.equal(await page.getByRole('tab', { name: 'Laboratório Visual' }).count(), 0);
  await page.goto(origin + '/tutor', { waitUntil: 'domcontentloaded' });
  await isVisible(page.getByRole('tab', { name: 'Laboratório Visual' }));
  assert.equal(await page.getByRole('tab', { name: /Flashcards|Scanner/ }).count(), 0);
  const bounds = await page.locator('[data-qb-architect]').boundingBox();
  const inset = viewport.width >= 800 ? 96 / 2.54 : viewport.width * 0.03;
  for (const gap of [bounds.x, bounds.y, viewport.width - bounds.x - bounds.width, viewport.height - bounds.y - bounds.height]) {
    assert.ok(Math.abs(gap - inset) <= 1, 'Margem do estúdio: ' + gap);
  }
  await page.getByRole('tab', { name: 'Caderno Cornell' }).focus();
  await page.keyboard.press('ArrowRight');
  assert.equal(await page.getByRole('tab', { name: 'Laboratório Visual' }).getAttribute('aria-selected'), 'true');
  await openPilot();
  await fit();
  const pilotStorage = () => page.evaluate(() => window.localStorage.getItem('qbasc:nexo-transfer-1:nexo-ficticio'));
  const initialStorage = await pilotStorage();
  for (const [task, modes] of [
    ['prever-amostragem', ['Predição e correção']],
    ['revisao:pl-3-1:r1.1', []],
    ['revisao:rf-1-2:r2.3', []],
    ['revisao:ti-5-2:r5.1', ['Modo guiado', 'Treino livre', 'Exploração']],
  ]) {
    await page.getByLabel('Tarefa de estudo', { exact: true }).selectOption(task);
    for (const label of ['Julgar item D+7', 'Julgar item inicial (D0)']) {
      await press(button(label));
      await isVisible(page.getByRole('heading', { name: 'Item de transferência' }));
      await page.getByRole('radio', { name: 'Certo' }).check();
      assert.equal(await text('Trecho decisivo', { exact: true }).count(), 0);
      assert.equal(await text('Fonte do conceito', { exact: true }).count(), 0);
      assert.equal(await text('Fonte registrada', { exact: true }).count(), 0);
      await press(button('Voltar ao piloto'));
      assert.equal(await pilotStorage(), initialStorage);
    }
    for (const mode of modes) {
      await press(button(mode));
      assert.equal(await button(mode).getAttribute('aria-pressed'), 'true');
      assert.equal(await pilotStorage(), initialStorage);
    }
  }
  await page.getByLabel('Tarefa de estudo', { exact: true }).selectOption('revisao:pl-3-1:r1.1');
  await press(button('Julgar item D+7'));
  await page.getByRole('radio', { name: 'Certo' }).check();
  await press(button('Confirmar julgamento'));
  await isVisible(text(/Gabarito Certo\./));
  const earlyAttempt = JSON.parse(await pilotStorage());
  assert.deepEqual(Object.keys(earlyAttempt), ['nexo-transfer-1:revisao:pl-3-1:r1.1:d7']);
  await press(button('Voltar ao piloto'));
  await press(button('Ver a tentativa D+7'));
  assert.equal(await button('Confirmar julgamento').count(), 0);
  await press(button('Voltar ao piloto'));
  const workbench = page.getByRole('region', { name: 'Área da atividade visual' });
  const activitySelect = page.getByLabel('Tarefa de estudo', { exact: true });
  const resumedTask = await activitySelect.inputValue();
  await press(button('Voltar ao Laboratório Visual'));
  await isVisible(page.getByRole('heading', { name: 'Escolher uma atividade do Laboratório Visual' }));
  assert.equal(await workbench.isVisible(), false);
  assert.equal(await activitySelect.evaluate(el => el === document.activeElement), true);
  assert.equal(await page.getByRole('tab', { name: 'Laboratório Visual' }).getAttribute('aria-selected'), 'true');
  await press(button('Abrir atividade'));
  await isVisible(workbench);
  assert.equal(await workbench.evaluate(el => el === document.activeElement), true);
  assert.equal(await activitySelect.inputValue(), resumedTask);
  await isVisible(button('Ver a tentativa D+7'));
  assert.deepEqual(JSON.parse(await pilotStorage()), earlyAttempt);
  await select('prever-amostragem');
  assert.equal(await button('Julgar item inicial (D0)').isDisabled(), false);
  const evidence = text('Evidência por etapa da tarefa', { exact: true });
  await evidence.focus();
  await page.keyboard.press('Enter');
  await isVisible(text('a frequência máxima representada é a metade da taxa', { exact: true }));
  await press(button('Predição e correção'));
  assert.equal(await evidence.count(), 0);
  await isVisible(page.getByRole('img', { name: /Sinal de 5000 Hz/ }));
  assert.equal(await text('Frequência dobrada teórica:', { exact: false }).count(), 0);
  assert.equal(await page.locator('[aria-label="Fonte do experimento"] p').count(), 1);
  await page.getByLabel('Limite de Nyquist (kHz)').fill('4');
  await press(button('Acima do limite'));
  await page.getByLabel('Frequência dobrada teórica (kHz)').fill('3');
  await press(button('Verificar no modelo'));
  await isVisible(text('Predição correta', { exact: true }));
  assert.deepEqual(JSON.parse(await pilotStorage()), earlyAttempt);
  await press(button('Julgar item inicial (D0)'));
  await isVisible(text(/sensor de vibração/));
  assert.equal(await page.locator('[data-nexo-live-graph]').count(), 0);
  assert.equal(await text('Fonte do conceito', { exact: true }).count(), 0);
  const initialChoice = page.getByRole('radio', { name: 'Certo' });
  await initialChoice.focus();
  await page.keyboard.press('Space');
  await press(button('Confirmar julgamento'));
  await isVisible(text('Você errou. Gabarito Errado.'));
  await press(button('Voltar ao piloto'));
  await isVisible(text(/0\/1 itens C\/E corretos/));
  assert.equal(await button('Julgar item D+7').isDisabled(), false);
  await select('situar-consultas');
  await press(button('Treino de encaixe'));
  await fit();
  await place('Plebiscito', /Consulta antes do ato/);
  await place('Referendo', /Consulta depois do ato/);
  assert.equal(await button('Conferir respostas').isDisabled(), true);
  assert.equal(await text('Correto', { exact: true }).count(), 0);
  await place('Ratificar ou rejeitar o ato', /Finalidade do referendo/);
  await press(button('Conferir respostas'));
  await isVisible(text('No referendo, o povo ratifica ou rejeita o ato.'));
  await press(button('Julgar item inicial (D0)'));
  await isVisible(text(/uma lei foi editada/));
  await page.getByRole('radio', { name: 'Errado' }).check();
  await press(button('Confirmar julgamento'));
  await isVisible(text('Você acertou. Gabarito Errado.'));
  await press(button('Voltar ao piloto'));
  await select('comparar-modelos');
  await press(button('Treino de encaixe'));
  await fit();
  const matrix = KIT_PUZZLES.find(model=>model.id==='ti53-gendisc').stages.find(stage=>stage.id==='matriz');
  for (const [i,slot] of matrix.slots.entries()) {
    await press(page.getByRole('group',{name:'Peças disponíveis'}).getByRole('button',{name:matrix.pieces.find(piece=>piece.id===slot.expected).label,exact:true}));
    const label=matrix.columns[i%matrix.columns.length]+' · '+slot.label+' · Encaixar peça';
    await press(page.getByRole('group',{name:'Tabuleiro de associações'}).getByRole('button',{name:label,exact:true}));
  }
  assert.equal(await text('Correto', { exact: true }).count(), 0);
  await press(button('Conferir respostas'));
  await isVisible(text(/8\/8 associações corretas/));
  await press(button('Julgar item inicial (D0)'));
  await isVisible(text(/triagem de encomendas/));
  await page.getByRole('radio', { name: 'Certo' }).check();
  await press(button('Confirmar julgamento'));
  await isVisible(text('Você acertou. Gabarito Certo.'));
  await press(button('Voltar ao piloto'));
  const dailyTasks = [
    { id: 'relacionar-blocos-asr', first: /Uma emissora adapta/, later: /Um serviço de legendagem/, marks: ['Errado','Certo'] },
    { id: 'distinguir-influencia', first: /um país condiciona/, later: /prestígio internacional de um programa/, marks: ['Certo','Errado'] },
    { id: 'identificar-ideia-central', first: /plantão itinerante/, later: /oficina redesenhou/, marks: ['Errado','Certo'] },
  ];
  for (const task of dailyTasks) {
    await select(task.id);
    await fit();
    if (task.id === 'identificar-ideia-central') await press(button('Explorar e praticar'));
    if (task.id === 'relacionar-blocos-asr') {
      await press(button('Predição e correção'));
      await press(button('Transformar áudio em vetores por quadro.'));
      await press(button('Algoritmo fixo, sem treino'));
      await press(button('Verificar no modelo'));
    } else {
      await press(button('Treino de encaixe'));
      if (task.id === 'distinguir-influencia') {
        await place('Um governo muda seu voto para evitar o bloqueio de suas exportações.', /Hard power/);
        await place('Um governo adota um programa cultural estrangeiro que passou a admirar.', /Soft power/);
      } else {
        await isVisible(text(/A biblioteca decidiu facilitar/));
        await place('A biblioteca ampliou o horário de atendimento.', /Detalhe de apoio/);
        await place('A biblioteca facilitou o empréstimo para quem trabalha longe.', /Ideia principal/);
      }
      await press(button('Conferir respostas'));
    }
    await press(button('Julgar item inicial (D0)'));
    await isVisible(text(task.first));
    assert.equal(await text('Fonte do conceito', {exact:true}).count(), 0);
    await page.getByRole('radio', {name:task.marks[0]}).check();
    await press(button('Confirmar julgamento'));
    await isVisible(text('Você acertou. Gabarito '+task.marks[0]+'.'));
    await press(button('Voltar ao piloto'));
    assert.equal(await button('Julgar item D+7').isDisabled(), false);
  }
  await page.reload({ waitUntil: 'domcontentloaded' });
  await openPilot();
  await select('prever-amostragem');
  await isVisible(text(/0\/1 itens C\/E corretos/));
  assert.equal(await button('Julgar item D+7').isDisabled(), false);
  await page.clock.setSystemTime(new Date('2026-12-04T15:00:00Z'));
  await page.clock.runFor(30100);
  await press(button('Julgar item D+7'));
  await isVisible(text(/registrador de ultrassom/));
  assert.equal(await text(/sensor de vibração/).count(), 0);
  await page.getByRole('radio', { name: 'Certo' }).check();
  await press(button('Confirmar julgamento'));
  await isVisible(text('Você acertou. Gabarito Certo.'));
  await press(button('Voltar ao piloto'));
  await isVisible(text(/1\/2 itens C\/E corretos/));
  await press(button('Ver a tentativa D+7'));
  assert.equal(await button('Confirmar julgamento').count(), 0);
  await press(button('Voltar ao piloto'));
  for (const task of dailyTasks) {
    await select(task.id);
    await press(button('Julgar item D+7'));
    await isVisible(text(task.later));
    assert.equal(await text(task.first).count(), 0);
    await page.getByRole('radio', {name:task.marks[1]}).check();
    await press(button('Confirmar julgamento'));
    await isVisible(text('Você acertou. Gabarito '+task.marks[1]+'.'));
    await press(button('Voltar ao piloto'));
  }
  await checkSevenRevisions();
  await fit();
  await select('prever-amostragem');
  rows.revisao = [{ id: 'rf-1', topico: 'rf-1', mapa: {
    centro: 'Mapa fictício parcial', ramos: [{ id: 'parcial', t: 'Conceito parcial',
      x: { e: 'Descrição fictícia sem cobertura da tarefa.', src: 'Material fictício' } }],
  } }];
  await page.reload({ waitUntil: 'domcontentloaded' });
  await openPilot();
  await isVisible(text(/Modelo e prática visual indisponíveis/));
  assert.equal(await button('Predição e correção').count(), 0);
  assert.equal(await button('Ver a tentativa inicial').isDisabled(), true);
  assert.equal(await button('Ver a tentativa D+7').isDisabled(), true);
  delete rows.revisao;
  await press(button('Fechar'));
  await isVisible(button('Expandir atalho do Arquiteto'));
  await press(button('Expandir atalho do Arquiteto'));
  await press(page.locator('.qb-architect-launcher').getByRole('button', { name: 'O Arquiteto', exact: true }));
  const dialog = page.getByRole('dialog', { name: /^O Arquiteto$/ });
  await isVisible(dialog);
  const modalBounds = await dialog.boundingBox();
  for (const dimension of ['x', 'y', 'width', 'height']) {
    assert.ok(Math.abs(bounds[dimension] - modalBounds[dimension]) <= 1);
  }
  await press(dialog.getByRole('tab', {name:'Laboratório Visual'}));
  await checkSevenRevisions(dialog);
  await isVisible(dialog.getByText('Navegador · prévia local'));
  await page.keyboard.press('Escape');
  await dialog.waitFor({ state: 'hidden' });
  fixtureUser = personal;
  const personalPage = await context.newPage();
  await personalPage.goto(origin + '/tutor');
  await isVisible(personalPage.getByRole('tab', { name: 'Tutor Socrático' }));
  assert.equal(await personalPage.getByRole('tab', { name: 'Laboratório Visual' }).count(), 0);
  assert.equal(await personalPage.getByRole('tab', { name: 'Flashcards 3D e Scanner' }).count(), 0);
  assert.deepEqual(unexpectedWrites, []);
  process.stdout.write('Chamadas de fundo bloqueadas: '+[...blockedBackground].join(', ')+'.\n');
  assert.deepEqual(errors, []);
  process.stdout.write('Piloto em /tutor: teclado, transferência, D+7 e Navegador em '+viewport.width+' px.\n');
  }
} catch (error) {
  process.stderr.write((await page.locator('body').innerText()).slice(0, 3500)+'\n'+JSON.stringify(errors)+'\n');
  throw error;
} finally {
  await browser.close();
}
