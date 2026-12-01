import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import { createRequire } from 'node:module';
import process from 'node:process';
import { URL } from 'node:url';
import { RF12_BENCH } from '../../src/lib/nexo/rf12-anatomy.js';
import { RF13_VISUAL_ACTIVITIES } from '../../src/lib/nexo/rf13-visual-companion.js';

const { chromium } = createRequire(import.meta.url)(process.env.NEXO_PLAYWRIGHT || 'playwright');
const origin = 'http://127.0.0.1:' + (process.env.NEXO_TEST_PORT || '4204');
const browser = await chromium.launch({
  ...(process.env.NEXO_CHROMIUM ? { executablePath: process.env.NEXO_CHROMIUM } : { channel: 'msedge' }),
  headless: true, args: ['--disable-background-networking'],
});
const viewportWidth = Number(process.env.NEXO_VIEWPORT || 390);
const context = await browser.newContext({ viewport: { width: viewportWidth, height: 844 }, hasTouch: viewportWidth < 500, isMobile: viewportWidth < 500, serviceWorkers: 'block' });
const admin = { id: 'darf-ficticio', full_name: 'Pessoa Fictícia', email: 'darf@example.invalid', role: 'admin' };
const syllabus = [
  { id: 'da-10-1', materia: 'Direito Administrativo', sigla: 'da', titulo: 'Licitação pública' },
  { id: 'rf-1-2', materia: 'Reconhecimento de Fala, Transcrição e IA', sigla: 'rf', titulo: 'Modelos end-to-end' },
  { id: 'rf-1-3', materia: 'Reconhecimento de Fala, Transcrição e IA', sigla: 'rf', titulo: 'LLMs de áudio nativo' },
];
const rows = { edital: syllabus, questoes: [{ id: 'darf-teste', cap: 'da-10-1', enunciado: 'Item fictício.', gabarito: 'C' }] };
await context.route('**/*', async route => {
  const request = route.request(), url = new URL(request.url());
  if (url.origin !== origin || request.method() !== 'GET') return route.abort();
  const send = json => route.fulfill({ status: 200, json });
  if (url.pathname.startsWith('/_serverFn/')) {
    const handler = Buffer.from(url.pathname.slice('/_serverFn/'.length), 'base64url').toString('utf8');
    return handler.includes('canOpenAccountPilot_') ? send({ result: true }) : route.abort();
  }
  if (/\/api\/(apps|app-logs)\//.test(url.pathname)) {
    if (url.pathname.endsWith('/entities/User/me') || url.pathname.endsWith('/auth/me')) return send(admin);
    if (url.pathname.endsWith('/entities/ClaudeDocument')) {
      const query = JSON.parse(url.searchParams.get('q') || '{}');
      return send((rows[query.collection] || []).map(data => ({ legacy_id: data.id, payload_json: JSON.stringify(data) })));
    }
    return route.abort();
  }
  return route.continue();
});
await context.addInitScript(() => globalThis.localStorage.setItem('base44_access_token', 'darf-fixture'));
const page = await context.newPage();
page.setDefaultTimeout(18000);
page.setDefaultNavigationTimeout(65000);
const errors = [];
page.on('pageerror', error => errors.push(error.message));
const button = (scope, name) => scope.getByRole('button', { name, exact: true });
try {
  for (const {id, titulo} of syllabus.filter(topic => process.env.NEXO_RF_ONLY !== '1' || topic.id.startsWith('rf'))) {
    await page.goto(origin + '/estudo', { waitUntil: 'domcontentloaded' });
    await page.getByRole('tab', { name: 'Materiais e revisão', exact: true }).click();
    await page.getByRole('button', { name: /Tópico do edital/ }).first().click();
    const picker = page.getByRole('dialog', { name: /Selecionar tópico do edital/i });
    await picker.getByRole('combobox').fill(titulo);
    await picker.locator('[role="option"][data-topic-id="' + id + '"]').click();
    await button(page, 'Prática visual NEXO').click();
    const dialog = page.getByRole('dialog').last();
    if (id === 'da-10-1') {
      const da = dialog.getByRole('region', {name: 'Dispensa e inexigibilidade'});
      await da.waitFor();
      assert.ok(await da.isVisible());
      continue;
    }
    const tasks = dialog.getByRole('combobox', { name: 'Tarefa de estudo', exact: true });
    await tasks.waitFor();
    for (const nodeId of ['r1','r2','r3','r4','r5','r6']) {
      await tasks.selectOption('revisao:' + id + ':' + nodeId);
      const isRf12 = id === 'rf-1-2';
      const bench = dialog.locator(isRf12 ? '[data-nexo-rf-topic="' + nodeId + '"]' : '[data-nexo-rf13-visual="' + nodeId + '"]');
      await bench.waitFor();
      const controls = isRf12 ? RF12_BENCH[nodeId].controls.map(([, , expected]) => expected)
        : RF13_VISUAL_ACTIVITIES.find(entry => entry.nodeId === nodeId).revision.rf13Visual.practice.correct;
      assert.equal(await bench.locator('details[open]:visible').first().locator('summary').innerText(), 'Exemplo resolvido');
      assert.ok(await bench.evaluate(el=>el.scrollWidth <= el.clientWidth + 1), 'Overflow: ' + id + ' ' + nodeId);
      if (!controls.length) {
        for (const name of ['Unir quadros 1 e 2', 'Unir quadros 5 e 6', 'Unir quadros 7 e 8']) await button(bench, name).click();
        await button(bench, 'Passar para a retirada').click();
        for (const i of [3,7]) await bench.getByRole('button', {name: new RegExp('Retirar grupo que começa no quadro ' + i + ':')}).click();
        assert.equal(await bench.getByText('Montagem correta.', {exact: true}).count(), 0);
        await button(bench, 'Conferir montagem').click();
        await bench.getByText('Montagem correta.', {exact: true}).waitFor();
        await button(bench, 'Treinar outro caminho').click();
        await bench.getByLabel('Quadro 1: L').waitFor();
      } else {
        const submit = button(bench, isRf12 ? 'Conferir configuração' : 'Conferir conexões');
        assert.equal(await submit.isEnabled(), false);
        for(const [i, correct] of controls.entries()) {
          await bench.getByRole('combobox').nth(i).selectOption(String(i === 0 ? (correct + 1) % 2 : correct));
        }
        assert.equal(await bench.getByRole('status').count(), 0);
        await submit.click();
        await bench.getByRole('status').getByText(new RegExp((controls.length-1) + ' de ' + controls.length)).waitFor();
        await button(bench, isRf12 ? 'Tentar de novo' : 'Refazer treino').click();
        for(const [i, v] of controls.entries()) await bench.getByRole('combobox').nth(i).selectOption(String(v));
        await submit.click();
        await bench.getByRole('status').getByText(new RegExp(controls.length + ' de ' + controls.length)).waitFor();
      }
    }
    process.stdout.write(id + ': 6 atividades no atalho Estudo → NEXO (' + viewportWidth + ' px) passadas.\n');
  }
  assert.deepEqual(errors, []);
} catch (error) {
  process.stderr.write((await page.locator('body').innerText()).slice(-4000) + '\n' + JSON.stringify(errors) + '\n');
  throw error;
} finally { await browser.close(); }
