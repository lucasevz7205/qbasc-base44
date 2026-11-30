import { Buffer } from 'node:buffer';
/* global window, document */
import { URL } from 'node:url';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { readFileSync } from 'node:fs';
import process from 'node:process';
import { LG32_PRACTICES } from '../../src/lib/nexo/lg32-practices.js';
import { TOPIC_ASSEMBLIES } from '../../src/lib/nexo/topic-assemblies.js';

import { REVISION_ACTIVITIES, REVISION_TASKS } from '../../src/lib/nexo/revision-activities.js';
import { ALL_PILOT_ACTIVITIES } from '../../src/lib/nexo/controlled-pilot.js';
import { DIRECT_PROCUREMENT } from '../../src/lib/nexo/activity-catalog.js';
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
const context = await browser.newContext({ viewport, serviceWorkers: 'block', hasTouch: process.argv.includes('--orientation') || process.argv.includes('--catalog') });
const admin = { id: 'nexo-ficticio', full_name: 'Pessoa Fictícia', email: 'piloto@example.invalid', role: 'admin' };
const subjectNames = {
  lp: 'Língua Portuguesa', lg: 'Linguística', da: 'Direito Administrativo', cp: 'Ciência Política',
  pl: 'Processo Legislativo', rf: 'Reconhecimento de Fala', ti: 'Tecnologia da Informação',
};
const orderedSubjects = ['lp', 'lg', 'da', 'cp', 'pl', 'rf', 'ti'];
const syllabus = [
  ['lg-3-2', 32, 'Ideia principal e detalhes de apoio'],
  ['cp-8', 8, 'Política internacional e brasileira'],
  ['rf-1-1', 11, 'ASR'],
  ['rf-1', 10, 'Amostragem'],
  ['cp-7', 7, 'Consultas populares'],
  ['ti-5-3', 53, 'Tipos de modelo'],
  ['pl-3-1', 31, 'Sessões conjuntas'],
  ['rf-1-2', 12, 'Modelos de fala end-to-end'],
  ['ti-5-2', 52, 'Paradigmas de aprendizado'],
  ['da-10-1', 101, 'Licitações e contratos'],
  ['lp-2', 2, 'Tipos e gêneros textuais'],
].map(([id, ordem, titulo]) => {
  const [key, ...code] = id.split('-');
  return { id, ordem, titulo, materia: subjectNames[key], sigla: key.toUpperCase(), num: code.join('.'),
    materiaOrdem: orderedSubjects.indexOf(key) + 1 };
});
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
const taskControl = scope => scope.getByRole('combobox', { name: /^(Tarefa de estudo|Tópico de Português 2)$/, exact: true });
const pickerButton = scope => scope.getByRole('group', { name: 'Seleção de atividade visual' }).getByRole('button', { name: /^Matéria e assunto/ });
const topicForTask = id => {
  if (id === DIRECT_PROCUREMENT) return 'da-10-1';
  const task = [...PILOT_TASKS, ...REVISION_TASKS].find(entry => entry.id === id);
  return ALL_PILOT_ACTIVITIES.find(activity => activity.modelId === task?.modelId)?.topicId;
};
const getOptions = control => control.locator('option').evaluateAll(options => options.map(option => option.value));
const selectTopicFor = async (id, scope) => {
  const control = taskControl(scope);
  if ((await getOptions(control)).includes(id)) return control;
  const target = topicForTask(id);
  assert.ok(target, 'Tarefa sem assunto de teste: ' + id);
  await press(pickerButton(scope));
  const picker = scope.getByRole('dialog', { name: 'Selecionar matéria e assunto' });
  await picker.getByRole('combobox').fill(target.replaceAll('-', ' '));
  await picker.locator('[role="option"][data-topic-id="' + target + '"]').click();
  assert.ok((await getOptions(control)).includes(id), 'Tarefa não exposta no assunto: ' + id);
  return control;
};
const selectTask = async (id, scope = page) => (await selectTopicFor(id, scope)).selectOption(id);
const select = async value => {
  const control = await selectTopicFor(value, page);
  await control.focus();
  await page.keyboard.press('Home');
  const values = await getOptions(control);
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
  const rows = [
    ...LG32_PRACTICES.map(p=>[p.id ?? p.modelId, 'lg']),
    ...['r1','r2'].map(n=>['revisao:pl-3-1:'+n, 'pl']),
    ...['r1','r2','r3','r4','r5','r6'].map(n=>['revisao:rf-1-2:'+n,'rf']),
    ...REVISION_ACTIVITIES.filter(a=>a.revision?.association).map(a=>[a.modelId,'lp']),
    ...REVISION_ACTIVITIES.filter(a=>a.revision?.lesson?.boards?.length).map(a=>[a.modelId,'ti']),
  ];
  for(const [id,kind] of rows){
    const taskId=kind==='lg' ? PILOT_TASKS.find(p=>p.modelId===id || p.id===id)?.id : id;
    await selectTask(taskId, scope);
    if (kind==='ti') await button('Treino de avaliação').click();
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
  await selectTask(DIRECT_PROCUREMENT, scope);
  await button('Treino de avaliação').click();
  await verifyMixedProcurement(scope);
  await selectTask('prever-amostragem', scope);
  process.stdout.write('Sete revisões visíveis em '+viewport.width+' px.\n');
}

async function testLinguistics() {
  await page.goto(origin + '/tutor', { waitUntil: 'domcontentloaded' });
  await openPilot();
  const study = () => page.evaluate(() => window.localStorage.getItem('qbasc:nexo-transfer-1:nexo-ficticio'));
  const initial = await study();
  // The first LG topic has a dedicated two-text classification harness.
  for (const [index, assembly] of [...TOPIC_ASSEMBLIES.entries()].slice(1)) {
    const { topic, decision } = assembly;
    await selectTask(LG32_PRACTICES[index].id);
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
    await move(decision.conditions.base, conditionSlot);
    await move(decision.inputs[input], inputSlot);
    const first = decision.destinations[decision.routes.base[input].target];
    const second = decision.destinations[decision.routes.changed[input].target];
    await move(first, resultSlot);
    assert.equal(await page.getByRole('list', { name: 'Fontes da decisão' }).count(), 0);
    await press(confirm);
    await isVisible(text('Conclusão correta.', { exact: true }));
    await move(decision.conditions.changed, conditionSlot);
    await isVisible(slot(inputSlot).getByText(decision.inputs[input], { exact: true }));
    await isVisible(slot(resultSlot).getByText('Encaixar peça', { exact: true }));
    assert.equal(await confirm.isDisabled(), true);
    assert.equal(await page.getByRole('list', { name: 'Fontes da decisão' }).count(), 0);
    await move(first, resultSlot);
    await press(confirm);
    await isVisible(text('Revise a conclusão.', { exact: true }));
    await move(second, resultSlot);
    await press(confirm);
    await isVisible(text('Conclusão correta.', { exact: true }));
    await fit();
    assert.equal(await study(), initial);
  }

  await press(button('Encaixe de leitura'));
  assert.equal(await page.getByRole('group', { name: 'Tabuleiro de associações' }).count(), 1);
  await press(button('Fechar'));
  await press(button('Expandir atalho do Arquiteto'));
  await press(page.locator('.qb-architect-launcher').getByRole('button', { name: 'O Arquiteto', exact: true }));
  const dialog = page.getByRole('dialog', { name: /^O Arquiteto(?:$| — estúdio de aprendizagem ativa)/ });
  await press(dialog.getByRole('tab', { name: 'Laboratório Visual' }));
  await selectTask('identificar-ideia-central', dialog);
  await isVisible(dialog.getByRole('heading', { name: TOPIC_ASSEMBLIES[0].topic.t, exact: true }));
  await press(dialog.getByRole('button', { name: 'Encaixe de leitura' }));
  await isVisible(dialog.getByText('A biblioteca decidiu facilitar', { exact: false }).first());
  assert.equal(await study(), initial);
  assert.deepEqual(unexpectedWrites, []);
  assert.deepEqual(errors, []);
  process.stdout.write('LG 3.2: 6 decisões de cenário, transferência livre, Tutor e Arquiteto.\n');
}
async function testCatalog() {
  await page.goto(origin + '/treinar', { waitUntil: 'domcontentloaded' });
  await isVisible(page.getByRole('heading', { name: 'Treinar', exact: true }));
  await page.getByText('Mais ferramentas', { exact: true }).click();
  await page.getByText('Armadilhas da banca', { exact: true }).click();
  await press(button('Abrir O Arquiteto'));
  const studio = page.getByRole('dialog', { name: /^O Arquiteto(?:$| — estúdio de aprendizagem ativa)/ });
  await press(studio.getByRole('tab', { name: 'Laboratório Visual' }));
  await isVisible(studio.getByRole('heading', { name: 'Piloto curado do NEXO' }));
  const catalog = studio.getByRole('dialog', { name: 'Selecionar matéria e assunto' });
  const control = taskControl(studio);
  await isVisible(control);
  await press(pickerButton(studio));
  await isVisible(catalog.getByRole('combobox'));
  const attr = (locator, name) => locator.evaluateAll((rows, key) => rows.map(row => row.getAttribute(key)), name);
  assert.deepEqual(await attr(catalog.locator('[data-subject-id]'), 'data-subject-id'), orderedSubjects);
  await catalog.locator('[data-subject-id="rf"]').click();
  assert.deepEqual(await attr(catalog.locator('[data-topic-id]'), 'data-topic-id'), ['rf-1', 'rf-1-1', 'rf-1-2']);
  await catalog.getByRole('combobox').press('Escape');
  assert.equal(await catalog.isVisible(), true);
  await catalog.getByRole('combobox').press('Escape');
  assert.equal(await catalog.isVisible(), false);
  assert.equal(await studio.isVisible(), true);

  const initial = await control.inputValue();
  const resume = () => page.evaluate(() => window.localStorage.getItem('qbasc-studio-ponto:v1:["nexo-ficticio"]'));
  const workspace = studio.getByRole('region', { name: 'Área da atividade visual' });
  assert.equal(await studio.getByRole('button', { name: 'Voltar ao Laboratório Visual', exact: true }).count(), 0);
  assert.equal(await studio.getByText('Navegador · prévia local').count(), 0);
  await isVisible(workspace);
  for (const width of [360, 390, 1360]) {
    await page.setViewportSize({ width, height: 920 });
    await fit();
    const stored = await resume();
    const trigger = pickerButton(studio);
    if (width === 390) await trigger.tap();
    else await press(trigger);
    assert.ok((await trigger.boundingBox()).height >= 44);
    assert.ok((await control.boundingBox()).height >= 44);
    await isVisible(catalog.getByRole('combobox'));
    const search = catalog.getByRole('combobox');
    await search.fill('dispensa');
    assert.deepEqual(await attr(catalog.locator('[data-topic-id]'), 'data-topic-id'), ['da-10-1']);
    assert.equal(await control.inputValue(), initial);
    assert.equal(await resume(), stored, 'Buscar no seletor não grava a seleção sem escolher um assunto');
    await search.press('Enter');
    assert.equal(await control.inputValue(), DIRECT_PROCUREMENT);
    await isVisible(workspace.getByRole('button', { name: 'Treino de avaliação', exact: true }));
    await selectTask(initial, studio);
    await fit();
  }
  await selectTask(DIRECT_PROCUREMENT, studio);
  await isVisible(workspace.getByRole('button', { name: 'Treino de avaliação', exact: true }));
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.getByText('Mais ferramentas', { exact: true }).click();
  await page.getByText('Armadilhas da banca', { exact: true }).click();
  await press(button('Abrir O Arquiteto'));
  await press(studio.getByRole('tab', { name: 'Laboratório Visual' }));
  await isVisible(workspace.getByRole('button', { name: 'Treino de avaliação' }));
  assert.equal(await control.inputValue(), DIRECT_PROCUREMENT);
  await page.goto(origin + '/tutor', { waitUntil: 'domcontentloaded' });
  await openPilot();
  await isVisible(page.getByRole('region', { name: 'Área da atividade visual' }).getByRole('button', { name: 'Treino de avaliação' }));
  await selectTask('relacionar-blocos-asr');
  await page.reload({ waitUntil: 'domcontentloaded' });
  await openPilot();
  assert.equal(await taskControl(page).inputValue(), 'relacionar-blocos-asr');
  await isVisible(button('Treino de avaliação'));
  assert.deepEqual(unexpectedWrites, []);
  assert.deepEqual(errors, []);
  process.stdout.write('Catálogo do NEXO: ordem do edital, busca sem gravação, retomada, DA e IDs legados; Treinar e Tutor em 360, 390 e 1360 px.\n');
}
const titleMap = prefix => JSON.parse(readFileSync(new URL('../../src/data/kits/' + prefix + '/mapa.json', import.meta.url), 'utf8')).ramos;
const revisionMaps = [
  ['lg-3-2', 'lg/lg-3-2', (node) => LG32_PRACTICES.find(entry => entry.nodeId === node.id)?.id],
  ['lp-2', 'lp/lp-2', (node) => 'revisao:lp-2:' + node.id],
  ['pl-3-1', 'pl/pl-3-1', (node) => 'revisao:pl-3-1:' + node.id],
  ['rf-1-2', 'rf/rf-1-2', (node) => 'revisao:rf-1-2:' + node.id],
  ...['ti-5-2', 'ti-5-3'].map(id => [id, 'ti/' + id, node =>
    REVISION_ACTIVITIES.find(activity => activity.topicId === id && activity.topicNodeId === node.id)?.modelId ??
    (ALL_PILOT_ACTIVITIES.find(activity => activity.topicId === id && activity.nodeId === node.id)?.modelId === 'ti53-gendisc'
      ? 'comparar-modelos' : undefined)]),

];

async function verifyMixedProcurement(scope) {
  const board = scope.getByRole('group', { name: 'Tabuleiro de classificação', exact: true });
  const tray = scope.getByRole('group', { name: 'Peças disponíveis', exact: true });
  await isVisible(board);
  await isVisible(tray);
  assert.equal(await tray.getByRole('button').count(), 9);
  for (const name of ['Encaixar em Dispensa', 'Encaixar em Inexigibilidade', 'Encaixar em Fundamento ainda não demonstrado']) {
    await isVisible(board.getByRole('button', { name, exact: true }));
  }
  await tray.getByRole('button').first().click();
  await board.getByRole('button', { name: 'Encaixar em Dispensa', exact: true }).click();
  assert.equal(await tray.getByRole('button').count(), 8);
  const evidence = scope.getByRole('group', { name: 'Indícios disponíveis', exact: true });
  await isVisible(evidence);
  assert.equal(await evidence.getByRole('button').count(), 9);
  assert.equal(await scope.getByRole('group', { name: 'Tópicos de treino', exact: true }).count(), 0);
  assert.equal(await scope.getByRole('button', { name: 'Conclusão do tópico', exact: true }).count(), 0);
  const confirm = scope.getByRole('button', { name: 'Conferir respostas', exact: true });
  await isVisible(confirm);
  assert.equal(await confirm.isDisabled(), true);
  assert.equal(await scope.getByText(/gabarito|identificação correta/i).count(), 0);
}

async function verifyProcurementOnly(scope, label) {
  await selectTask(DIRECT_PROCUREMENT, scope);
  const train = scope.getByRole('group', { name: 'Modo de aprendizagem', exact: true })
    .getByRole('button', { name: 'Treino de avaliação', exact: true });
  await train.click();
  await verifyMixedProcurement(scope);
  await fit();
  process.stdout.write(label + ': nove casos mistos, nove indícios e três destinos; nenhuma confirmação parcial.\n');
}

async function verifyEveryTopic(scope, label) {
  const result = [];
  const modes = scope.getByRole('group', { name: 'Modo de aprendizagem', exact: true });
  const explore = modes.getByRole('button', { name: 'Exploração livre', exact: true });
  const train = modes.getByRole('button', { name: 'Treino de avaliação', exact: true });
  const tray = scope.getByRole('group', { name: 'Peças disponíveis', exact: true });
  const board = scope.getByRole('group', { name: 'Tabuleiro de associações', exact: true });
  for (const [syllabusTopic, file, taskFor] of revisionMaps) {
    const nodes = titleMap(file);
    let completed = 0;
    for (const node of nodes) {
      const task = taskFor(node);
      assert.ok(task, label + ' sem treino para ' + syllabusTopic + ' / ' + node.id + ': ' + node.t);
      await selectTask(task, scope);
      await isVisible(train);
      await explore.click();
      assert.equal(await explore.getAttribute('aria-pressed'), 'true', label + ': modo Exploração livre em ' + task);
      assert.equal(await tray.count(), 0, label + ': bandeja apareceu em Exploração livre para ' + task);
      await train.click();
      assert.equal(await train.getAttribute('aria-pressed'), 'true', label + ': modo Treino de avaliação em ' + task);
      if (task === 'revisao:rf-1-2:r2') {
        const frames = scope.getByRole('group', { name: 'Junções entre quadros', exact: true });
        await isVisible(frames);
        assert.ok(await frames.getByRole('button').count(), label + ': treino CTC abriu sem junções');
      } else {
        await isVisible(board);
        await isVisible(tray);
        assert.ok(await tray.getByRole('button').count(), label + ': atividade abriu sem peças em ' + task);
        if (syllabusTopic === 'lg-3-2') {
          const pieces = await tray.getByRole('button').allTextContents();
          assert.ok(pieces.every(piece => !/^\s*(Condição|Dado|Resultado)\s*:/iu.test(piece)),
            label + ': etiqueta antecipa o encaixe em ' + task);
        }
        assert.ok(await board.getByRole('button').count(), label + ': atividade abriu sem encaixes em ' + task);
      }
      assert.equal(await scope.getByText(/Modelo e prática visual indisponíveis|vínculo de peças inválido|Montagem indisponível/).count(), 0);
      await fit();
      completed++;
    }
    if (syllabusTopic === 'lp-2') {
      const mapLink = scope.getByRole('button', { name: 'Ver Tópico no mapa', exact: true });
      await isVisible(mapLink);
      assert.ok(await mapLink.evaluate(el => {
        const activity = el.closest('.nexo-pilot-workspace').querySelector('.nexo-association');
        return Boolean(activity && (el.compareDocumentPosition(activity) & window.Node.DOCUMENT_POSITION_PRECEDING));
      }), 'Map shortcut follows the exercise, even when transfer items are not configured');
    }
    result.push(syllabusTopic + ' ' + completed + '/' + nodes.length);
    process.stdout.write(label + ' · ' + result.at(-1) + '\n');
  }
  await selectTask(DIRECT_PROCUREMENT, scope);
  await isVisible(train);
  await explore.click();
  assert.equal(await scope.getByRole('group', { name: 'Tabuleiro de classificação', exact: true }).count(), 0);
  await train.click();
  await verifyMixedProcurement(scope);
  await fit();
  result.push('da-10-1 9 casos + 9 indícios, três destinos sem rótulo antecipado');
  assert.equal(await scope.getByRole('button', { name: 'Voltar ao Laboratório Visual', exact: true }).count(), 0);
  assert.equal(await scope.getByText('Navegador · prévia local').count(), 0);
  process.stdout.write(label + ': ' + result.join('; ') + '.\n');
}
async function testSevenIntegrated(verify = verifyEveryTopic) {
  await page.goto(origin + '/treinar', { waitUntil: 'domcontentloaded' });
  await isVisible(page.getByRole('heading', { name: 'Treinar', exact: true }));
  await page.getByText('Mais ferramentas', { exact: true }).click();
  await page.getByText('Armadilhas da banca', { exact: true }).click();
  await press(button('Abrir O Arquiteto'));
  const studio = page.getByRole('dialog', { name: /^O Arquiteto(?:$| — estúdio de aprendizagem ativa)/ });
  await press(studio.getByRole('tab', { name: 'Laboratório Visual' }));
  await isVisible(studio.getByRole('heading', { name: 'Piloto curado do NEXO' }));
  await verify(studio, 'Treinar / ' + viewport.width + ' px');
  await page.goto(origin + '/tutor', { waitUntil: 'domcontentloaded' });
  await openPilot();
  await verify(page, 'Tutor / ' + viewport.width + ' px');
  assert.deepEqual(unexpectedWrites, []);
  assert.deepEqual(errors, []);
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
if (process.argv.includes('--seven-integrated') || process.argv.includes('--da-integrated')) {
  try { await testSevenIntegrated(process.argv.includes('--da-integrated') ? verifyProcurementOnly : undefined); }
  finally { await browser.close(); }
  process.exit(0);
}
if (process.argv.includes('--catalog')) {
  try { await testCatalog(); }
  finally { await browser.close(); }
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
    await selectTask(task.id);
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
      await selectTask('prever-amostragem');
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
    ['prever-amostragem', ['Treino de avaliação']],
    ['revisao:pl-3-1:r1.1', []],
    ['revisao:rf-1-2:r2.3', []],
    ['revisao:ti-5-2:r5.1', ['Treino de avaliação', 'Exploração livre']],
  ]) {
    await selectTask(task);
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
  await selectTask('revisao:pl-3-1:r1.1');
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
  const activitySelect = taskControl(page);
  const resumedTask = await activitySelect.inputValue();
  await press(pickerButton(page));
  await page.getByRole('dialog', { name: 'Selecionar matéria e assunto' }).getByRole('combobox').press('Escape');
  assert.equal(await page.getByRole('tab', { name: 'Laboratório Visual' }).getAttribute('aria-selected'), 'true');
  assert.equal(await activitySelect.inputValue(), resumedTask);
  await isVisible(button('Ver a tentativa D+7'));
  assert.deepEqual(JSON.parse(await pilotStorage()), earlyAttempt);
  await select('prever-amostragem');
  assert.equal(await button('Julgar item inicial (D0)').isDisabled(), false);
  const evidence = text('Evidência por etapa da tarefa', { exact: true });
  await evidence.focus();
  await page.keyboard.press('Enter');
  await isVisible(text('a frequência máxima representada é a metade da taxa', { exact: true }));
  await press(button('Treino de avaliação'));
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
  assert.ok(JSON.parse(await pilotStorage())['nexo-transfer-1:sampling:d0']);
  assert.equal(await button('Julgar item D+7').isDisabled(), false);
  await select('situar-consultas');
  await press(button('Treino de avaliação'));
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
  await press(button('Treino de avaliação'));
  await fit();
  const matrix = KIT_PUZZLES.find(model=>model.id==='ti53-gendisc').stages.find(stage=>stage.id==='matriz');
  for (const [i,slot] of matrix.slots.entries()) {
    await press(page.getByRole('group',{name:'Peças disponíveis'}).getByRole('button',{name:matrix.pieces.find(piece=>piece.id===slot.expected).label,exact:true}));
    const label=matrix.columns[i%matrix.columns.length]+' · '+slot.label+' · Encaixar peça';
    await press(page.getByRole('group',{name:'Tabuleiro de associações'}).getByRole('button',{name:label,exact:true}));
  }
  assert.equal(await text('Correto', { exact: true }).count(), 0);
  await press(button('Conferir respostas'));
  const score = page.getByRole('region', { name: 'Resultado dos encaixes' }).getByRole('status');
  await isVisible(score);
  assert.match(await score.innerText(), /8\/8\s+associações corretas/);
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
    if (task.id === 'identificar-ideia-central') await press(button('Encaixe de leitura'));
    if (task.id === 'relacionar-blocos-asr') {
      await press(button('Treino de avaliação'));
      await press(button('Transformar áudio em vetores por quadro.'));
      await press(button('Algoritmo fixo, sem treino'));
      await press(button('Verificar no modelo'));
    } else {
      await press(button('Treino de avaliação'));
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
  assert.ok(JSON.parse(await pilotStorage())['nexo-transfer-1:sampling:d0']);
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
  assert.ok(JSON.parse(await pilotStorage())['nexo-transfer-1:sampling:d7']);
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
  assert.equal(await button('Treino de avaliação').count(), 0);
  assert.equal(await button('Ver a tentativa inicial').isDisabled(), true);
  assert.equal(await button('Ver a tentativa D+7').isDisabled(), true);
  delete rows.revisao;
  await press(button('Fechar'));
  await isVisible(button('Expandir atalho do Arquiteto'));
  await press(button('Expandir atalho do Arquiteto'));
  await press(page.locator('.qb-architect-launcher').getByRole('button', { name: 'O Arquiteto', exact: true }));
  const dialog = page.getByRole('dialog', { name: /^O Arquiteto(?:$| — estúdio de aprendizagem ativa)/ });
  await isVisible(dialog);
  const modalBounds = await dialog.boundingBox();
  for (const dimension of ['x', 'y', 'width', 'height']) {
    assert.ok(Math.abs(bounds[dimension] - modalBounds[dimension]) <= 1);
  }
  await press(dialog.getByRole('tab', {name:'Laboratório Visual'}));
  await checkSevenRevisions(dialog);
  assert.equal(await dialog.getByText('Navegador · prévia local').count(), 0);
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
  process.stdout.write('Piloto em /tutor: teclado, transferência, D+7 e retomada em '+viewport.width+' px.\n');
  }
} catch (error) {
  process.stderr.write((await page.locator('body').innerText()).slice(0, 3500)+'\n'+JSON.stringify(errors)+'\n');
  throw error;
} finally {
  await browser.close();
}
