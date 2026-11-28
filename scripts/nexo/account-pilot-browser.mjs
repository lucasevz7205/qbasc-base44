import { Buffer } from 'node:buffer';
/* global window, document */
import { URL } from 'node:url';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import process from 'node:process';
import { LG32_PRACTICES } from '../../src/lib/nexo/lg32-practices.js';
import { TOPIC_ASSEMBLIES } from '../../src/lib/nexo/topic-assemblies.js';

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
const context = await browser.newContext({ viewport, serviceWorkers: 'block' });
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

  await press(button('Explorar e praticar'));
  await press(button('Treino de encaixe'));
  assert.equal(await page.getByRole('group', { name: 'Tabuleiro de associações' }).count(), 1);
  await press(button('Fechar'));
  await press(button('Expandir atalho do Arquiteto'));
  await press(page.locator('.qb-architect-launcher').getByRole('button', { name: 'O Arquiteto', exact: true }));
  const dialog = page.getByRole('dialog', { name: /estúdio de aprendizagem ativa/ });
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
    ['revisao:pl-3-1:r1.1', ['Modo guiado', 'Treino livre', 'Exploração']],
    ['revisao:rf-1-2:r2.3', ['Modo guiado', 'Treino livre', 'Exploração']],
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
  await press(button('Exploração'));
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
  const matrix = [
    ['P(Y|X) · probabilidade condicional','Discriminativo · Probabilidade'],
    ['P(X,Y) · distribuição conjunta','Generativo · Probabilidade'],
    ['Fronteiras entre categorias','Discriminativo · O que aprende'],
    ['A estrutura inteira dos dados','Generativo · O que aprende'],
    ['Classificar, detectar e predizer','Discriminativo · Função'],
    ['Produzir novas amostras','Generativo · Função'],
    ['Regressão logística, SVM, BERT','Discriminativo · Exemplos'],
    ['GPT, DALL·E, Stable Diffusion, GANs, VAEs','Generativo · Exemplos'],
  ];
  for (const [piece, label] of matrix) await place(piece, new RegExp('^'+label));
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
  const selectRevision = (topic, node) => page.getByLabel('Tarefa de estudo', {exact:true}).selectOption('revisao:' + topic + ':' + node);
  const panel = page.getByRole('complementary', { name: 'Fonte do experimento' });
  const reference = panel.getByText('Fonte registrada', {exact:true});
  const noClues = async () => {
    await isVisible(panel.getByText('Disponível após a correção.'));
    assert.equal(await reference.count(), 0);
    assert.equal(await panel.getByRole('link').count(), 0);
  };
  const beforeReviews = await pilotStorage();
  await selectRevision('pl-3-1', 'r1.1');
  await isVisible(reference);
  await isVisible(panel.getByRole('link', {name:'Consultar o Regimento no Senado'}));
  await press(button('O mínimo não foi completado'));
  await isVisible(page.getByRole('status').filter({hasText:/a sessão não se realiza/}));
  await press(button('Abrir a Ordem do Dia após o expediente'));
  await isVisible(page.getByRole('heading', {name:/Da Ordem do Dia/}));
  await press(button('Modo guiado'));
  await noClues();
  await press(button('Passar à matéria seguinte em discussão.'));
  await press(button('Conferir prática'));
  await isVisible(reference);
  await press(button('Próxima prática'));
  await noClues();
  await selectRevision('rf-1-2', 'r2.3');
  await noClues();
  assert.equal(await button('Conferir prática').isDisabled(), true);
  assert.equal(await button('Retirar brancos').count(), 0);
  await press(button('Exploração'));
  await press(button('Retirar brancos'));
  await isVisible(text('Texto produzido · SESSÃO', {exact:true}));
  await press(button('Caminho 2'));
  await press(button('Retirar brancos'));
  await isVisible(text('Texto produzido · SESÃO', {exact:true}));
  await press(button('Treino livre'));
  await press(button('CAASA'));
  await press(button('Conferir prática'));
  await isVisible(reference);
  await press(button('Recomeçar'));
  await noClues();
  assert.equal(await pilotStorage(), beforeReviews);
  await press(button('Julgar item inicial (D0)'));
  await noClues();
  await page.getByRole('radio', {name:'Errado'}).check();
  assert.equal(await pilotStorage(), beforeReviews);
  await press(button('Confirmar julgamento'));
  await isVisible(reference);
  const initial = await page.locator('.nexo-transfer-claim').innerText();
  await press(button('Voltar ao piloto'));
  assert.equal(await button('Julgar item D+7').isDisabled(), false);
  await page.clock.setSystemTime(new Date('2026-12-11T15:02:00Z'));
  await page.clock.runFor(30100);
  await press(button('Julgar item D+7'));
  await noClues();
  assert.notEqual(await page.locator('.nexo-transfer-claim').innerText(), initial);
  await page.getByRole('radio', {name:'Certo'}).check();
  await press(button('Confirmar julgamento'));
  await isVisible(reference);
  await press(button('Voltar ao piloto'));
  await isVisible(text(/Fusão de Repetições e Remoção de Brancos · 2\/2/));
  const afterReviews = await pilotStorage();
  await selectRevision('ti-5-2', 'r5.1');
  await noClues();
  await press(button('Exploração'));
  await press(button('Explorar recompensas'));
  await isVisible(page.getByRole('heading', {name:'Agente, recompensa e política'}));
  await press(button('Modo guiado'));
  await press(button('A política de ações em função do retorno acumulado.'));
  await press(button('Conferir prática'));
  await isVisible(reference);
  await fit();
  assert.equal(await pilotStorage(), afterReviews);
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
  const dialog = page.getByRole('dialog', { name: /estúdio de aprendizagem ativa/ });
  await isVisible(dialog);
  const modalBounds = await dialog.boundingBox();
  for (const dimension of ['x', 'y', 'width', 'height']) {
    assert.ok(Math.abs(bounds[dimension] - modalBounds[dimension]) <= 1);
  }
  await press(dialog.getByRole('tab', {name:'Laboratório Visual'}));
  await selectRevision('ti-5-2', 'r5.1');
  await isVisible(dialog.getByRole('heading', {name:'Quadro comparativo dos três paradigmas'}));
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
} catch (error) {
  process.stderr.write((await page.locator('body').innerText()).slice(0, 3500)+'\n'+JSON.stringify(errors)+'\n');
  throw error;
} finally {
  await browser.close();
}
