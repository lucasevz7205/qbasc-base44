/* global localStorage */
// Teste de interface em app local, sem sessão pessoal nem dados/agendamentos reais.
import { Buffer } from 'node:buffer';
import { URL } from 'node:url';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import process from 'node:process';
import { PL31_SECTION_PRACTICES, PL31_TOPICS, pl31SequencePuzzle } from '../../src/lib/nexo/pl31-topic-practices.js';
import originalMap from '../../src/data/kits/pl/pl-3-1/mapa.json' with { type: 'json' };

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.NEXO_PLAYWRIGHT || 'playwright');
const origin = 'http://127.0.0.1:' + (process.env.NEXO_TEST_PORT || '4188');
const expectAtalho = process.argv.includes('--atalho');
const expectFallback = process.argv.includes('--fallback');
const browser = await chromium.launch({
  ...(process.env.NEXO_CHROMIUM ? { executablePath: process.env.NEXO_CHROMIUM } : { channel: 'msedge' }),
  headless: true, args: ['--disable-background-networking', '--disable-component-update'],
});
const data = {
  edital: [{ id: 'pl-3-1', materia: 'Processo Legislativo', sigla: 'pl',
    num: '3.1', titulo: 'Regimento Comum do Congresso Nacional' }],
  questoes: [{ id: 'fixture-pl', cap: 'pl-3-1', enunciado: 'Item fictício.', gabarito: 'C' }],
};
const legacy = JSON.parse(JSON.stringify(originalMap));
legacy.centro = 'Regimento Comum · mapa fictício armazenado';
for (const ramo of legacy.ramos) {
  ramo.f[0].x.e = 'Explicação divergente da versão armazenada (fixture).';
  ramo.f[0].x.src = 'Registro fictício distinto da fonte do kit central.';
}
const user = { id: 'pl31-fixture', full_name: 'Pessoa Fictícia', email: 'pl31@example.invalid', role: 'admin' };
const evidence = [];
const exact = (label) => ({ name: label, exact: true });
async function sandbox(stored, width) {
  const context = await browser.newContext({ viewport: { width, height: 880 }, serviceWorkers: 'block' });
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
    if (/\/api\/(apps|app-logs)\/|\/_serverFn\//.test(url.pathname)) {
      if (decoded.includes('canOpenAccountPilot_')) return json({ result: true });
      if (url.pathname.endsWith('/entities/User/me') || url.pathname.endsWith('/auth/me')) return json(user);
      if (url.pathname.endsWith('/entities/ClaudeDocument')) {
        const query = JSON.parse(url.searchParams.get('q') || '{}');
        const collection = query.collection;
        const rows = collection === 'revisao'
          ? (stored ? [{ id: 'pl-3-1.mapa', topico: 'pl-3-1', mapa: legacy }] : [])
          : data[collection] ?? [];
        return json(rows.map(entry=>({ legacy_id: entry.id, payload_json: JSON.stringify(entry) })));
      }
      return route.abort();
    }
    return route.continue();
  });
  await context.addInitScript(() => localStorage.setItem('base44_access_token', 'pl31-e2e-local-fixture'));
  const page = await context.newPage();
  page.setDefaultTimeout(30000);
  page.on('pageerror', err => errors.push(err.message));
  return { context, page, errors, writes };
}

async function openTask(scope, id) {
  await scope.getByRole('heading', exact('Piloto curado do NEXO')).waitFor();
  const select = scope.getByRole('combobox', exact('Tarefa de estudo'));
  const option = select.locator('option[value="' + id + '"]');
  if (!(await option.count())) {
    const picker = scope.getByRole('button', { name: /Matéria e assunto/ }).first();
    await picker.click();
    const dialog = scope.getByRole('dialog', { name: /Selecionar matéria e assunto/i });
    await dialog.getByRole('combobox').fill('Regimento Comum');
    await dialog.getByRole('option', { name: /Regimento Comum/i }).first().click();
  }
  await option.waitFor({ state: 'attached' });
  await select.selectOption(id);
  const act = scope.getByRole('button', exact('Abrir atividade'));
  if (await act.isVisible()) await act.click();
  assert.equal(await select.inputValue(), id);
}

async function fillBoard(page, topic, scenario = topic.initial) {
  const host = page.locator('[data-nexo-puzzle="pl-3-1-' + topic.nodeId + '"]');
  await host.waitFor();
  const pieces = host.getByRole('group', exact('Peças disponíveis'));
  const board = host.getByRole('group', exact('Tabuleiro de associações'));
  const confirm = host.getByRole('button', exact('Conferir respostas'));
  assert.equal(await confirm.isDisabled(), true);
  const expected = pl31SequencePuzzle(topic, scenario);
  for (const slot of expected.slots) {
    await pieces.getByRole('button', exact(expected.pieces.find(piece=>piece.id===slot.expected).label)).click();
    await board.getByRole('button').filter({ has: page.getByText(slot.label, { exact: true }) }).click();
  }
  assert.equal(await host.getByRole('list', exact('Correção dos encaixes')).count(), 0);
  await confirm.click();
  const score = host.getByRole('region', exact('Resultado dos encaixes')).getByRole('status');
  await score.waitFor();
  assert.equal(await score.getAttribute('data-verdict'), 'correct');
  assert.equal(await score.locator('strong').getAttribute('aria-label'), expected.slots.length + ' de ' + expected.slots.length);
  await host.getByRole('button', exact('Recomeçar')).click();
  assert.equal(await confirm.isDisabled(), true);
  assert.equal(await host.getByRole('list', exact('Correção dos encaixes')).count(), 0);
  return expected.slots.length;
}

try {
  for (const [stored,width] of [[false,1360],[true,360]]) {
    const { context, page, errors, writes } = await sandbox(stored,width);
    process.stdout.write('Fixture: ' + JSON.stringify({ stored, width }) + '\n');
    await page.goto(origin + '/tutor', { waitUntil:'domcontentloaded' });
    await page.getByRole('tab', exact('Laboratório Visual')).click();
    for (const topic of PL31_TOPICS) {
      const id = 'revisao:pl-3-1:' + topic.nodeId;
      await openTask(page,id);
      process.stdout.write('Abriu ' + id + '\n');
      if (!stored || expectFallback) {
        if (stored) await page.getByText(/Treino do kit central .*O mapa salvo não foi alterado/i).waitFor();
        const count = await fillBoard(page, topic);
        evidence.push({ via:'Laboratório Visual', stored, width, id, tabuleiro:count });
      } else {
        await page.getByText(/Modelo e prática visual indisponíveis/).waitFor();
        assert.equal(await page.locator('[data-nexo-puzzle^="pl-3-1-"]').count(), 0);
        evidence.push({ via:'Laboratório Visual', stored, width, id, bloqueio:await page.getByText(/Modelo e prática visual indisponíveis/).textContent() });
      }
    }
    for (const section of PL31_SECTION_PRACTICES) {
      const id = 'revisao:pl-3-1:' + section.nodeId;
      await openTask(page, id);
      if (stored && section.nodeId === 'r1.1' && !expectFallback) continue;
      for (const [recorte] of section.controls[0].options) {
        await page.getByRole('combobox', exact('Conjunto de situações')).selectOption(recorte);
        const count = await fillBoard(page, section, { recorte });
        evidence.push({ via:'Laboratório Visual', stored, width, id, recorte, tabuleiro:count });
      }
    }
    await page.reload({ waitUntil:'domcontentloaded' });
    await page.getByRole('tab', exact('Laboratório Visual')).click();
    await openTask(page,'revisao:pl-3-1:r2');
    if (!stored || expectFallback) await page.locator('[data-nexo-puzzle="pl-3-1-r2"]').waitFor();
    else await page.getByText(/Modelo e prática visual indisponíveis/).waitFor();
    evidence.push({ via:'Laboratório Visual', stored, width, id:'revisao:pl-3-1:r2', pósRefresh:true });

    await page.goto(origin + '/estudo', { waitUntil:'domcontentloaded' });
    await page.getByRole('tab', exact('Materiais e revisão')).click();
    await page.getByRole('button', { name:/Tópico do edital/ }).first().click();
    const dialog = page.getByRole('dialog', { name:/Selecionar tópico do edital/i });
    await dialog.getByRole('combobox').fill('Regimento Comum');
    await dialog.getByRole('option', { name:/Regimento Comum/i }).first().click();
    await page.getByRole('heading', { name:/Regimento Comum do Congresso Nacional/i }).waitFor();
    const shortcut = page.getByRole('button', exact('Prática visual NEXO'));
    if (expectAtalho) {
      await shortcut.waitFor();
      await shortcut.click();
      const pl = page.getByRole('dialog').last();
      await pl.getByRole('button', { name: /Matéria e assunto.*Regimento Comum do Congresso Nacional/i }).waitFor();
      const list = pl.getByRole('combobox', exact('Tarefa de estudo'));
      await list.waitFor();
      assert.equal(await list.inputValue(), 'revisao:pl-3-1:r1');
      assert.equal(await list.locator('option[value="revisao:pl-3-1:r2"]').count(), 1);
      if (!stored || expectFallback) {
        await pl.locator('[data-nexo-puzzle="pl-3-1-r1"]').waitFor();
        await openTask(pl,'revisao:pl-3-1:r2');
        await pl.locator('[data-nexo-puzzle="pl-3-1-r2"]').waitFor();
        await openTask(pl, 'revisao:pl-3-1:r1.6');
        await pl.locator('[data-nexo-puzzle="pl-3-1-r1.6"]').waitFor();
      } else await pl.getByText(/Modelo e prática visual indisponíveis/).waitFor();
    } else {
      assert.equal(await shortcut.count(),0);
    }
    evidence.push({ via:'Estudo > Materiais e revisão', stored,width, assunto:'pl-3-1', atalho:expectAtalho });
    assert.deepEqual(errors, []);
    assert.deepEqual(writes, []);
    await context.close();
  }
  process.stdout.write(JSON.stringify(evidence, null, 2) + '\n');
} finally {
  await browser.close();
}
