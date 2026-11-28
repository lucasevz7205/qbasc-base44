import assert from 'node:assert/strict';
/* global window, document */
import { Buffer } from 'node:buffer';
import { log } from 'node:console';
import { createRequire } from 'node:module';
import process from 'node:process';
import { URL } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.NEXO_PLAYWRIGHT || 'playwright');
const origin = 'http://127.0.0.1:' + (process.env.QBASC_QA_PORT || '4186');
const admin = { id: 'estudo-qa-ficticio', full_name: 'Pessoa Fictícia', email: 'estudo@example.invalid', role: 'admin' };
const topic = { id: 'qx-1', sigla: 'QX', materia: 'Matéria fictícia com nome longo para revisar', prova: 'P1', num: '1', titulo: 'Tópico fictício para navegação', caps: ['qx-1'] };
const mapTitle = 'Mapa fictício para navegação';
const nodeTitle = 'Ramo fictício preservado';
const rows = {
  edital: [topic, { ...topic, id: 'qx-2', num: '2', titulo: 'Tópico fictício alternativo', caps: ['qx-2'] }],
  revisao: [{ id: 'qx1-map', topico: topic.id, mapa: { centro: mapTitle, ramos: [{ t: nodeTitle, x: { e: 'Conceito fictício.' } }] } }],
  questoes: [{ id: 'qx-item', topico: topic.id, cap: 'qx-1', enunciado: 'Questão fictícia de revisão.', gabarito: 'C' }],
};
const response = (route, json) => route.fulfill({ status: 200, json });
const browser = await chromium.launch({
  ...(process.env.NEXO_CHROMIUM ? { executablePath: process.env.NEXO_CHROMIUM } : { channel: 'msedge' }),
  headless: true, args: ['--disable-background-networking'],
});
try {
  const context = await browser.newContext({ viewport: { width: 360, height: 800 }, serviceWorkers: 'block' });
  const writes = [];
  await context.route('**/*', async route => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.origin !== origin) return route.abort();
    if (request.method() !== 'GET') {
      const handler = url.pathname.startsWith('/_serverFn/') ? Buffer.from(url.pathname.slice('/_serverFn/'.length), 'base64url').toString('utf8') : '';
      if (!url.pathname.endsWith('/analytics/track/batch') && !handler.includes('"export":"saveStudyClockRecords_')) writes.push(url.pathname);
      return route.abort();
    }
    if (/\/api\/(apps|app-logs)\/|\/_serverFn\//.test(url.pathname)) {
      if (url.pathname.endsWith('/entities/User/me') || url.pathname.endsWith('/auth/me')) return response(route, admin);
      if (url.pathname.endsWith('/entities/ClaudeDocument')) {
        const query = JSON.parse(url.searchParams.get('q') || '{}');
        return response(route, (rows[query.collection] || []).map(row => ({ legacy_id: row.id, payload_json: JSON.stringify(row) })));
      }
      if (url.pathname.startsWith('/_serverFn/')) return response(route, { result: false });
      return route.abort();
    }
    return route.continue();
  });
  await context.addInitScript(() => window.localStorage.setItem('base44_access_token', 'estudo-qa-ficticio'));
  const page = await context.newPage();
  page.setDefaultTimeout(20000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));
  const visible = locator => locator.waitFor({ state: 'visible' });
  const tab = name => page.getByRole('tab', { name, exact: true });
  const mapHeading = page.locator('h2.qb-map-arrival').filter({ hasText: mapTitle });
  const focused = locator => locator.evaluate(element => element === document.activeElement);
  const viewportFit = async width => {
    const fit = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    assert.ok(fit <= 1, 'Estouro horizontal de ' + fit + ' px em ' + width);
  };
  const arrived = async locator => {
    await visible(locator);
    try {
      await page.waitForFunction(() => document.activeElement?.matches('.qb-map-arrival,.qb-edital-topic'), null, { timeout: 6000 });
    } catch (error) {
      log('Foco atual:', await page.evaluate(() => document.activeElement?.outerHTML.slice(0, 300)));
      throw error;
    }
    assert.equal(await focused(locator), true);
    const box = await locator.boundingBox();
    assert.ok(box.y >= 55 && box.y < page.viewportSize().height, 'Título de chegada visível abaixo da navegação: ' + box.y);
  };

  for (const width of [360, 390, 1360]) {
    await page.setViewportSize({ width, height: 800 });
    log('Verificando Mapas/Estudo e Edital em ' + width + ' px');
    await page.goto(origin + '/mapas');
    await tab('Mapas mentais').press('ArrowRight');
    await visible(page.getByRole('tabpanel', { name: 'Materiais e revisão', exact: true }));
    await tab('Materiais e revisão').press('ArrowRight');
    await visible(page.getByRole('tabpanel', { name: 'Flashcards', exact: true }));
    await tab('Flashcards').press('Home');
    const mapTab = tab('Mapas mentais');
    await visible(page.getByRole('tabpanel', { name: 'Mapas mentais', exact: true }));

    await page.getByRole('button', { name: /Assunto do mapa ·/ }).press('Enter');
    const picker = page.getByRole('dialog', { name: /Selecionar assunto do mapa/i });
    await picker.getByRole('combobox').fill(topic.titulo);
    await picker.getByRole('option', { name: new RegExp(topic.titulo, 'i') }).click();
    await arrived(mapHeading);
    const visual = page.getByRole('group', { name: 'Visualização', exact: true });
    await visual.getByRole('button', { name: 'Lista', exact: true }).press('Enter');
    await page.getByRole('button', { name: new RegExp(nodeTitle) }).press('Enter');
    await visible(page.getByRole('heading', { name: nodeTitle, exact: true }));
    await mapTab.press('ArrowRight');
    await visible(page.getByRole('tabpanel', { name: 'Materiais e revisão', exact: true }));
    await tab('Materiais e revisão').press('Home');
    await visible(page.getByRole('heading', { name: nodeTitle, exact: true }));
    await page.getByRole('button', { name: 'Selecionar pelo radial', exact: true }).press('Enter');
    await arrived(page.getByRole('heading', { name: 'Selecionar matéria e assunto', exact: true }));
    await page.getByRole('button', { name: 'Voltar ao mapa', exact: true }).press('Enter');
    await arrived(mapHeading);
    await viewportFit(width);

    await page.goto(origin + '/edital');
    await tab('Lista').press('Home');
    const group = page.getByRole('region', { name: 'Filtros do edital' });
    const search = group.getByRole('searchbox', { name: 'Buscar no edital' });
    const subjectFilter = group.getByRole('combobox', { name: 'Matéria', exact: true });
    const statusFilter = group.getByRole('combobox', { name: 'Status de estudo' });
    await visible(statusFilter);
    await search.fill('não há termo fictício');
    await visible(page.getByText('Nenhum tópico encontrado', { exact: true }));
    await group.getByRole('button', { name: 'Limpar busca' }).press('Enter');
    assert.equal(await focused(search), true);
    await subjectFilter.selectOption('qx');
    const disclosure = page.getByRole('button', { name: new RegExp(topic.materia) });
    await visible(disclosure);
    await page.waitForFunction(() => document.querySelector('.qb-edital-subject')?.getAttribute('aria-expanded') === 'true');
    await disclosure.press('Enter');
    assert.equal(await disclosure.getAttribute('aria-expanded'), 'false');
    await disclosure.press('Enter');
    assert.equal(await disclosure.getAttribute('aria-expanded'), 'true');
    await viewportFit(width);

    await tab('Lista').press('ArrowRight');
    const heat = page.getByRole('tabpanel', { name: 'Mapa de calor', exact: true });
    await visible(heat);
    await heat.getByRole('button', { name: new RegExp(topic.titulo) }).press('Enter');
    await arrived(page.getByRole('group', { name: 'Tópico 1 · ' + topic.titulo, exact: true }));
    await viewportFit(width);
  }
  assert.deepEqual(errors, []);
  assert.deepEqual(writes, []);
  log('Mapas e Edital: abas, retenção de nó, foco, filtros, mapa de calor e largura passaram.');
} finally {
  await browser.close();
}
