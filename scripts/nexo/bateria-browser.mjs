// Verificação em navegador das baterias do NEXO, com conta fictícia e gravações de estudo bloqueadas.
// Uso: suba o app (vite dev --port 4231) e rode `node scripts/nexo/bateria-browser.mjs [pasta-de-capturas]`.
import console from 'node:console';
import { URL } from 'node:url';
import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import { createRequire } from 'node:module';
import path from 'node:path';
import process from 'node:process';
import { BATTERY_ACTIVITIES, BATTERY_KITS, batteryStorageKey } from '../../src/lib/nexo/batteries.js';
import { PILOT_VERSION } from '../../src/lib/nexo/controlled-pilot.js';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.NEXO_PLAYWRIGHT || 'playwright');
const browser = await chromium.launch({
  ...(process.env.NEXO_CHROMIUM ? { executablePath: process.env.NEXO_CHROMIUM } : {}),
  headless: true,
  args: ['--disable-background-networking'],
});
const shots = process.argv[2];
const origin = 'http://127.0.0.1:' + (process.env.NEXO_TEST_PORT || '4231');
const admin = { id: 'bateria-qa-ficticio', full_name: 'Teste Fictício', email: 'qa@example.invalid', role: 'admin' };
const SIGLAS = { rf: 'RF', ti: 'TI', cp: 'CP' };
const rows = {
  edital: BATTERY_KITS.map(kit => ({ id: kit.mapa.topico, materia: SIGLAS[kit.subjectId] ?? kit.subjectId, sigla: kit.subjectId,
    num: kit.rotulo.split(' ')[1], titulo: kit.mapa.centro })),
  questoes: BATTERY_KITS.map(kit => ({ id: 'fixture-' + kit.mapa.topico, cap: kit.mapa.topico, enunciado: 'Item fictício.', gabarito: 'C' })),
};
const pilotKey = 'qbasc:' + PILOT_VERSION + ':' + admin.id;
const pilotSeed = JSON.stringify({ [PILOT_VERSION + ':sampling:d0']: { marked: 'C', at: '2026-11-30T10:00:00.000Z' } });

async function abrir(viewport) {
  const context = await browser.newContext({ viewport, deviceScaleFactor: shots ? 2 : 1, serviceWorkers: 'block' });
  await context.route('**/*', async route => {
    const req = route.request();
    const url = new URL(req.url());
    if (url.origin !== origin || req.method() !== 'GET') return route.abort();
    if (url.pathname.startsWith('/_serverFn/')) {
      const handler = Buffer.from(url.pathname.slice('/_serverFn/'.length), 'base64url').toString('utf8');
      if (handler.includes('canOpenAccountPilot_')) return route.fulfill({ status: 200, json: { result: true } });
      return route.abort();
    }
    if (/\/api\/(apps|app-logs)\//.test(url.pathname)) {
      if (url.pathname.endsWith('/entities/User/me') || url.pathname.endsWith('/auth/me')) {
        return route.fulfill({ status: 200, json: admin });
      }
      if (url.pathname.endsWith('/entities/ClaudeDocument')) {
        const query = JSON.parse(url.searchParams.get('q') || '{}');
        return route.fulfill({ status: 200, json: (rows[query.collection] || []).map(data => ({
          legacy_id: data.id, payload_json: JSON.stringify(data),
        })) });
      }
      return route.abort();
    }
    return route.continue();
  });
  await context.addInitScript(([key, seed]) => {
    globalThis.localStorage.setItem('base44_access_token', 'bateria-qa-only');
    if (!globalThis.localStorage.getItem(key)) globalThis.localStorage.setItem(key, seed);
  }, [pilotKey, pilotSeed]);
  const page = await context.newPage();
  page.setDefaultTimeout(20000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  return { context, page, errors };
}

async function escolher(page, activity) {
  const tasks = page.getByRole('combobox', { name: 'Tarefa de estudo', exact: true });
  await tasks.waitFor();
  if (!(await tasks.locator('option').evaluateAll((options, id) => options.some(row => row.value === id), activity.modelId))) {
    await page.getByRole('button', { name: /^Matéria e assunto/ }).click();
    const chooser = page.getByRole('dialog', { name: 'Selecionar matéria e assunto' });
    await chooser.getByRole('combobox').fill(activity.battery.kit.toLowerCase());
    await chooser.locator('[role="option"][data-topic-id="' + activity.topicId + '"]').click();
  }
  await tasks.selectOption(activity.modelId);
  await page.getByRole('region', { name: 'Bateria do ramo ' + activity.battery.ramoTitulo, exact: true }).waitFor();
}

const captura = async (page, nome) => { if (shots) await page.screenshot({ path: path.join(shots, nome + '.png'), fullPage: true }); };

try {
  // 1. Percurso completo da primeira bateria, em largura de celular.
  const { context, page, errors } = await abrir({ width: 390, height: 844 });
  await page.goto(origin + '/tutor', { waitUntil: 'domcontentloaded' });
  await page.getByRole('tab', { name: 'Laboratório Visual' }).click();
  const primeira = BATTERY_ACTIVITIES[0];
  await escolher(page, primeira);
  const bateria = page.getByRole('region', { name: 'Bateria do ramo ' + primeira.battery.ramoTitulo, exact: true });
  const { casos } = primeira.battery;
  const cenario = casos.findIndex(caso => caso.varianteDe);
  const nav = bateria.getByRole('list', { name: 'Itens da bateria' }).getByRole('button');
  assert.equal(await nav.count(), casos.length);
  assert.equal(await nav.nth(cenario).isDisabled(), true, 'o cenário só abre depois do caso de origem');
  assert.equal(await bateria.getByText('Gabarito', { exact: false }).count(), 0, 'nada de gabarito antes do julgamento');
  assert.equal(await bateria.getByText(casos[0].comentario, { exact: true }).count(), 0);
  await captura(page, 'bateria-390-antes');

  for (let i = 0; i < casos.length; i += 1) {
    const caso = casos[i];
    await bateria.getByText(caso.caso, { exact: true }).waitFor();
    await bateria.getByText(caso.assertiva, { exact: true }).waitFor();
    // erra o primeiro de propósito, acerta os demais
    const marcar = i === 0 ? (caso.gabarito === 'C' ? 'Errado' : 'Certo') : (caso.gabarito === 'C' ? 'Certo' : 'Errado');
    await bateria.getByRole('radio', { name: marcar, exact: true }).check();
    await bateria.getByRole('button', { name: 'Confirmar julgamento', exact: true }).click();
    await bateria.getByText((i === 0 ? 'Você errou.' : 'Você acertou.') + ' Gabarito ' + (caso.gabarito === 'C' ? 'Certo' : 'Errado') + '.', { exact: true }).waitFor();
    await bateria.getByText(caso.comentario, { exact: true }).waitFor();
    await bateria.getByText(caso.noTitulo, { exact: false }).first().waitFor();
    if (caso.varianteDe) {
      await bateria.getByText(caso.cenario.condicaoAlterada, { exact: false }).waitFor();
      await captura(page, 'bateria-390-cenario');
    }
    if (i === 0) await captura(page, 'bateria-390-correcao');
    if (i < casos.length - 1) {
      await bateria.getByRole('button', { name: casos[i + 1].varianteDe === caso.id ? 'Ver o cenário deste caso' : 'Próximo item', exact: true }).click();
    }
  }
  await bateria.getByText('Bateria concluída: ' + (casos.length - 1) + ' de ' + casos.length + '.', { exact: false }).waitFor();
  await captura(page, 'bateria-390-concluida');

  // 2. Armazenamento: chave própria, uma tentativa por item; a chave do piloto fica como estava.
  const guardado = await page.evaluate(([key, pilot]) => [globalThis.localStorage.getItem(key), globalThis.localStorage.getItem(pilot)],
    [batteryStorageKey(admin.id), pilotKey]);
  const tentativas = JSON.parse(guardado[0]);
  assert.deepEqual(Object.keys(tentativas).sort(), casos.map(caso => caso.id).sort());
  assert.ok(Object.values(tentativas).every(lista => lista.length === 1));
  assert.equal(guardado[1], pilotSeed, 'a chave do piloto não foi tocada');

  // 3. Recarregar mantém o resultado; refazer acrescenta, não apaga.
  await page.reload({ waitUntil: 'domcontentloaded' });
  await page.getByRole('tab', { name: 'Laboratório Visual' }).click();
  await escolher(page, primeira);
  await bateria.getByText('Julgados ' + casos.length + ' de ' + casos.length + '. Acertos ' + (casos.length - 1) + '.', { exact: true }).waitFor();
  await bateria.getByRole('button', { name: 'Refazer a bateria', exact: true }).click();
  await bateria.getByText('Julgados 0 de ' + casos.length + '. Acertos 0.', { exact: true }).waitFor();
  await bateria.getByRole('radio', { name: casos[0].gabarito === 'C' ? 'Certo' : 'Errado', exact: true }).check();
  await bateria.getByRole('button', { name: 'Confirmar julgamento', exact: true }).click();
  await bateria.getByText('Você acertou.', { exact: false }).waitFor();
  const depois = JSON.parse(await page.evaluate(key => globalThis.localStorage.getItem(key), batteryStorageKey(admin.id)));
  assert.equal(depois[casos[0].id].length, 2);
  assert.equal(depois[casos[0].id][0].at, tentativas[casos[0].id][0].at, 'a primeira tentativa continua guardada');

  // 4. As atividades que já existiam continuam no seletor, antes das baterias.
  const opcoes = await page.getByRole('combobox', { name: 'Tarefa de estudo', exact: true }).locator('option')
    .evaluateAll(options => options.map(row => row.value));
  const primeiraBateria = opcoes.findIndex(value => value.startsWith('bateria:'));
  assert.ok(primeiraBateria > 0 && opcoes.slice(0, primeiraBateria).every(value => !value.startsWith('bateria:')));
  assert.ok(opcoes.slice(primeiraBateria).every(value => value.startsWith('bateria:')));
  assert.deepEqual(errors, []);
  await context.close();

  // 5. Toda bateria publicada abre, em largura de desktop.
  const largo = await abrir({ width: 1360, height: 900 });
  await largo.page.goto(origin + '/tutor', { waitUntil: 'domcontentloaded' });
  await largo.page.getByRole('tab', { name: 'Laboratório Visual' }).click();
  for (const activity of BATTERY_ACTIVITIES) {
    await escolher(largo.page, activity);
    await largo.page.getByText(activity.battery.casos[0].assertiva, { exact: true }).waitFor();
    console.log('abre', activity.modelId, activity.battery.casos.length, 'itens');
  }
  await captura(largo.page, 'bateria-1360');
  assert.deepEqual(largo.errors, []);
  await largo.context.close();
  console.log('ok', BATTERY_ACTIVITIES.length, 'baterias');
} finally {
  await browser.close();
}
