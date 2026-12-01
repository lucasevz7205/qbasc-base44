/* global DataTransfer, document, localStorage */
import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import { createRequire } from 'node:module';
import process from 'node:process';
import { URL } from 'node:url';
import { casosDaContratacao, classesDaContratacao, indiciosDaContratacao } from '../../kits-complemento/nexo-visual-da-10-1/baralho-misto.js';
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
    await page.getByText('Treino complementar · baralho de encaixe', { exact: true }).click();
    const board = page.getByRole('group', exact('Tabuleiro de classificação'));
    await board.waitFor();
    const cards = board.getByRole('group', { name: /^Caso \d+$/ });
    const tray = page.getByRole('group', exact('Peças disponíveis'));
    const clues = page.getByRole('group', exact('Indícios disponíveis'));
    assert.equal(await cards.count(), 0);
    assert.equal(await tray.getByRole('button').count(), 9);
    assert.equal(await board.getByRole('button').count(), 3);
    const confirm = page.getByRole('button', exact('Conferir respostas'));
    const synthesis = page.getByRole('complementary', exact('Síntese e fonte'));
    const classification = page.locator('.nexo-da-training');
    assert.equal(await confirm.isDisabled(), true);
    assert.equal(await synthesis.count(), 0);
    assert.doesNotMatch(await classification.innerText(), /Art\. 7[245]|Enquadramento correto|Indício correto|Tópicos de treino|Conclusão do tópico/);
    for (const caso of casosDaContratacao) {
      const card = tray.getByRole('button').filter({ hasText: caso.texto });
      const destino = board.getByRole('button', exact('Encaixar em ' + (caso.id === 'bomba' ? 'Inexigibilidade' : classesDaContratacao[caso.classe])));
      if (caso.id === 'sensor') {
        await card.press('Enter');
        await destino.press('Enter');
      } else if (caso.id === 'enchente' && width === 1360) {
        // Native Playwright dragTo may auto-scroll source offscreen with a long deck.
        const transferencia = await page.evaluateHandle(() => new DataTransfer());
        await card.dispatchEvent('dragstart', { dataTransfer: transferencia });
        await destino.dispatchEvent('dragover', { dataTransfer: transferencia });
        await destino.dispatchEvent('drop', { dataTransfer: transferencia });
        await transferencia.dispose();
      } else if (width === 360) {
        await card.tap();
        await destino.tap();
      } else {
        await card.click();
        await destino.click();
      }
      const colocado = cards.filter({ hasText: caso.texto });
      await colocado.waitFor();
      if (caso.id === 'garantia-vencida') {
        await colocado.getByRole('button', { name: /^Retirar caso/ }).click();
        await card.waitFor();
        await destino.click();
        await colocado.waitFor();
      }
    }
    assert.equal(await confirm.isDisabled(), true, 'sem indícios, ainda não se pode conferir');
    for (const caso of casosDaContratacao) {
      const casoDoIndicio = { enchente: 'edital', edital: 'enchente' }[caso.id] ?? caso.id;
      const indicio = indiciosDaContratacao.find(peca => peca.caso === casoDoIndicio);
      const botao = clues.getByRole('button', exact(indicio.texto));
      const parear = cards.filter({ hasText: caso.texto }).getByRole('button', { name: /^Parear indício/ });
      await botao.click();
      await parear.click();
      if (caso.id === 'sensor') {
        await cards.filter({ hasText: caso.texto }).getByRole('button', { name: /^Retirar indício/ }).click();
        await botao.waitFor();
        await parear.click();
      }
    }
    assert.equal(await confirm.isEnabled(), true);
    assert.equal(await board.locator('[data-state]').count(), 0);
    assert.equal(await synthesis.count(), 0);
    await confirm.click();
    await page.getByText('6/9 casos completos · 8/9 enquadramentos · 7/9 indícios corretos', { exact: true }).waitFor();
    assert.equal(await board.locator('[data-state="correct"]').count(), 6);
    assert.match(await cards.filter({ hasText: /garantia técnica está vigente/ }).innerText(), /Enquadramento incorreto · Dispensa[\s\S]*Art\. 75, IV, a/);
    assert.match(await cards.filter({ hasText: /sensor que nenhuma/ }).innerText(), /Enquadramento correto · Inexigibilidade[\s\S]*Art\. 74/);
    assert.match(await cards.filter({ hasText: /enchente rompe/ }).innerText(), /Enquadramento correto · Dispensa[\s\S]*Indício esperado:[\s\S]*Art\. 75/);
    assert.match(await cards.filter({ hasText: /garantia técnica já venceu/ }).innerText(), /Enquadramento correto · Fundamento ainda não demonstrado/);
    assert.match(await synthesis.innerText(), /art\. 72/);
    await classification.getByRole('button', exact('Recomeçar')).click();
    await page.getByText('0/9 casos classificados · 0/9 indícios pareados', { exact: true }).waitFor();
    assert.equal(await cards.count(), 0);
    assert.equal(await tray.getByRole('button').count(), 9);
    assert.equal(await clues.count(), 0);
    assert.equal(await synthesis.count(), 0);
    assert.equal(await confirm.isDisabled(), true);
    const fit = await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth + 1);
    assert.equal(fit, true, `transbordamento horizontal a ${width}px`);
    assert.deepEqual(errors, []);
    assert.deepEqual(writes, []);
    process.stdout.write(`DA 10.1 ${width}px: 6/9 completos, erro de classe e indício, acerto nos três destinos, síntese após conferir, retirar e reset, largura OK.\n`);
    await context.close();
  }
} finally {
  await browser.close();
}
