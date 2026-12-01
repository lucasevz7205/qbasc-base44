/* global document, localStorage */
import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import { createRequire } from 'node:module';
import process from 'node:process';
import { URL } from 'node:url';
import { casos, destinos } from '../../src/lib/nexo/da101-anatomy.js';
import { DIRECT_PROCUREMENT } from '../../src/lib/nexo/activity-catalog.js';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.NEXO_PLAYWRIGHT || 'playwright');
const origin = 'http://127.0.0.1:' + (process.env.NEXO_TEST_PORT || '4197');
const exact = name => ({ name, exact: true });
const browser = await chromium.launch({
  ...(process.env.NEXO_CHROMIUM ? { executablePath: process.env.NEXO_CHROMIUM } : { channel: 'msedge' }),
  headless: true, args: ['--disable-background-networking', '--disable-component-update'],
});
const fixture = { id: 'da101-fixture', full_name: 'Pessoa Fictícia', email: 'da101@example.invalid', role: 'admin' };
const data = {
  edital: [{ id: 'da-10-1', materia: 'Direito Administrativo', sigla: 'da', num: '10.1', titulo: 'Lei nº 14.133/2021' }],
  questoes: [{ id: 'fixture-da', cap: 'da-10-1', enunciado: 'Item fictício.', gabarito: 'C' }],
};

try {
  for (const width of [1360, 360]) {
    const context = await browser.newContext({ viewport: { width, height: 880 }, hasTouch: width === 360, serviceWorkers: 'block' });
    const errors = [], writes = [];
    await context.route('**/*', async route => {
      const req = route.request();
      const url = new URL(req.url());
      if (url.origin !== origin) return route.abort();
      const decoded = url.pathname.startsWith('/_serverFn/')
        ? Buffer.from(url.pathname.slice('/_serverFn/'.length), 'base64url').toString('utf8') : '';
      const json = obj => route.fulfill({ status: 200, json: obj });
      if (req.method() !== 'GET') {
        if (!url.pathname.endsWith('/analytics/track/batch') && !decoded.includes('saveStudyClockRecords_')) writes.push(url.pathname);
        return route.abort();
      }
      if (decoded.includes('canOpenAccountPilot_')) return json({ result: true });
      if (url.pathname.endsWith('/entities/User/me') || url.pathname.endsWith('/auth/me')) return json(fixture);
      if (url.pathname.endsWith('/entities/ClaudeDocument')) {
        const rows = data[JSON.parse(url.searchParams.get('q') || '{}').collection] ?? [];
        return json(rows.map(entry => ({ legacy_id: entry.id, payload_json: JSON.stringify(entry) })));
      }
      if (/\/api\/(apps|app-logs)\/|\/_serverFn\//.test(url.pathname)) return route.abort();
      return route.continue();
    });
    await context.addInitScript(() => localStorage.setItem('base44_access_token', 'da101-local-fixture'));
    const page = await context.newPage();
    page.setDefaultTimeout(30000);
    page.on('pageerror', err => errors.push(err.message));
    await page.goto(origin + '/tutor', { waitUntil: 'domcontentloaded' });
    await page.getByRole('tab', exact('Laboratório Visual')).click();
    await page.getByRole('heading', exact('Piloto curado do NEXO')).waitFor();
    const picker = page.getByRole('button', { name: /Matéria e assunto/ }).first();
    await picker.click();
    const dialog = page.getByRole('dialog', { name: /Selecionar matéria e assunto/i });
    await dialog.getByRole('combobox').fill('14.133');
    await dialog.getByRole('option', { name: /14\.133/ }).first().click();
    const select = page.getByRole('combobox', exact('Tarefa de estudo'));
    await select.selectOption(DIRECT_PROCUREMENT);
    const abrir = page.getByRole('button', exact('Abrir atividade'));
    if (await abrir.isVisible()) await abrir.click();
    await page.getByRole('button', exact('Treino de avaliação')).click();
    const instrument = page.getByRole('region', exact('Bancada da contratação direta'));
    await instrument.getByText('Exemplo resolvido · como usar a bancada', { exact: true }).waitFor();
    const model = instrument.locator('details');
    const paper = model.locator('.nexo-da101-paper');
    const modelBefore = await paper.getAttribute('style');
    await model.getByRole('button', exact('Apenas indicação da marca')).click();
    assert.notEqual(await paper.getAttribute('style'), modelBefore);
    await model.getByText(/Preferir a marca não comprova/).waitFor();
    await model.getByRole('button', exact('Alimentos para a merenda')).click();
    await model.getByText('Dispensa', { exact: true }).waitFor();
    await instrument.getByRole('button', exact('Começar treino misto')).click();
    const assessing = instrument.getByRole('region', exact('Caso em avaliação'));
    const confirm = assessing.getByRole('button', exact('Conferir encaminhamento'));
    const seen = new Set();
    for (let i = 0; i < casos.length; i++) {
      const cachedText = await assessing.innerText();
      const scenario = casos.find(caso => !seen.has(caso.id) && (cachedText.includes(caso.contexto)));
      assert.ok(scenario);
      seen.add(scenario.id);
      assert.equal(await confirm.isDisabled(), true);
      const choice = i === 0 ? Object.keys(destinos).find(classe => classe !== scenario.classe) : scenario.classe;
      const route = assessing.getByRole('group', exact('Enquadramento escolhido')).getByRole('button', exact(destinos[choice]));
      const moving = assessing.locator('.nexo-da101-paper');
      const initial = await moving.getAttribute('style');
      if (width === 360) await route.tap(); else await route.press('Enter');
      assert.notEqual(await moving.getAttribute('style'), initial);
      assert.doesNotMatch(await assessing.innerText(), /Art\. 7[45]|Rota fundamentada|Enquadramento correto|Indício correto/);
      assert.equal(await confirm.isDisabled(), true);
      const hint = scenario.indicios[i === 1 ? (scenario.chave + 1) % 3 : scenario.chave];
      await assessing.getByRole('button', exact(hint)).click();
      await confirm.click();
      await assessing.getByText(i === 0 ? 'Enquadramento incorreto' : 'Enquadramento correto', { exact: true }).waitFor();
      await assessing.getByText(i === 1 ? 'Indício incorreto' : 'Indício correto', { exact: true }).waitFor();
      const verdicts = assessing.locator('.nexo-da101-veredito');
      assert.deepEqual(await verdicts.evaluateAll(rows => rows.map(row => row.dataset.veredito)), [
        i === 0 ? 'errado' : 'certo', i === 1 ? 'errado' : 'certo',
      ]);
      const colors = await verdicts.locator('.nexo-da101-veredito__selo').evaluateAll(
        badges => badges.map(badge => globalThis.getComputedStyle(badge).backgroundColor),
      );
      assert.deepEqual(colors, [i === 0 ? 'rgb(169, 46, 58)' : 'rgb(33, 105, 78)',
        i === 1 ? 'rgb(169, 46, 58)' : 'rgb(33, 105, 78)']);
      assert.equal(await verdicts.getByText('Resposta certa:', { exact: true }).count(), i < 2 ? 1 : 0);
      await assessing.getByText(scenario.artigo + '.', { exact: true }).waitFor();
      assert.notEqual(await moving.getAttribute('style'), initial);
      await assessing.getByRole('button', { name: i === casos.length - 1 ? /Ver resultado da rodada/ : /Próximo processo/ }).click();
    }
    await instrument.getByText('4/6 casos completos · 5/6 enquadramentos · 5/6 indícios corretos', { exact: true }).waitFor();
    await instrument.getByRole('button', exact('Refazer com ordem diferente')).click();
    await assessing.getByRole('heading', exact('Processo 1 de 6')).waitFor();
    assert.doesNotMatch(await assessing.innerText(), /Rota fundamentada/);
    assert.equal(await confirm.isDisabled(), true);
    const fit = await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1);
    assert.equal(fit, true, `transbordamento horizontal a ${width}px`);
    assert.deepEqual(errors, []);
    assert.deepEqual(writes, []);
    process.stdout.write(`DA 10.1 Anatomy ${width}px: modelo, 6 casos, movimento, gabarito oculto, correção e reset OK.\n`);
    await context.close();

  }
} finally {
  await browser.close();
}
