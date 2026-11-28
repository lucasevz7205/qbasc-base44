import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import { createRequire } from 'node:module';
import process from 'node:process';
import { URL } from 'node:url';
import { LG32_MAIN_IDEA_ID, lg32MainIdeaBoard } from '../../src/lib/nexo/lg32-main-idea.js';
import { TOPIC_ASSEMBLIES } from '../../src/lib/nexo/topic-assemblies.js';

const { chromium } = createRequire(import.meta.url)(process.env.NEXO_PLAYWRIGHT || 'playwright');
const origin = 'http://127.0.0.1:' + (process.env.NEXO_TEST_PORT || '4194');
const browser = await chromium.launch({
  ...(process.env.NEXO_CHROMIUM ? { executablePath: process.env.NEXO_CHROMIUM } : { channel: 'msedge' }),
  headless: true, args: ['--disable-background-networking'],
});
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
const admin = { id: 'lg-ficticio', full_name: 'Pessoa Fictícia', email: 'lg@example.invalid', role: 'admin' };
const syllabus = [{ id: 'lg-3-2', materia: 'lg', titulo: 'Ideia principal e detalhes de apoio' }];
const rows = { edital: syllabus, questoes: [{ id: 'lg-teste', cap: 'lg-3-2', enunciado: 'Item fictício.', gabarito: 'C' }] };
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
await context.addInitScript(() => globalThis.localStorage.setItem('base44_access_token', 'lg-fixture'));
const page = await context.newPage();
page.setDefaultTimeout(18000);
page.setDefaultNavigationTimeout(60000);
const errors = [];
page.on('pageerror', error => errors.push(error.message));
const exactButton = (scope, name) => scope.getByRole('button', { name, exact: true });

async function choose(id) {
  const control = page.getByRole('combobox', { name: 'Tarefa de estudo', exact: true });
  if (!(await control.locator('option').evaluateAll(options => options.map(option => option.value))).includes(id)) {
    await page.getByRole('button', { name: /^Matéria e assunto/ }).click();
    const picker = page.getByRole('dialog', { name: 'Selecionar matéria e assunto' });
    await picker.getByRole('combobox').fill('lg 3 2');
    await picker.locator('[role="option"][data-topic-id="lg-3-2"]').click();
  }
  await control.selectOption(id);
  const scope = page.getByRole('region', { name: 'Montagem do Tópico', exact: true });
  await scope.waitFor();
  return scope;
}

const tray = scope => scope.getByRole('group', { name: 'Peças disponíveis' });
const target = (scope, label) => scope.getByRole('group', { name: 'Tabuleiro de associações' }).getByRole('button')
  .filter({ has: page.getByText(label, { exact: true }) });
async function move(scope, piece, slot) {
  await exactButton(tray(scope), piece).click();
  await target(scope, slot).click();
}
async function noRoleLabels(scope) {
  const pieces = await tray(scope).getByRole('button').allTextContents();
  assert.ok(pieces.length > 3);
  assert.equal(pieces.length, new Set(pieces.map(s => s.trim())).size);
  assert.ok(pieces.every(label => !/^\s*(Afirmação(?: principal)?|Condição|Dado|Resultado|Evidência)\s*:/iu.test(label)));
}

async function mainIdea() {
  const scope = await choose('identificar-ideia-central');
  const assembly = TOPIC_ASSEMBLIES.find(candidate => candidate.topic.id === LG32_MAIN_IDEA_ID);
  const { puzzle } = lg32MainIdeaBoard('a', assembly.links);
  await scope.getByText(/use 4 dos 8 fragmentos/).waitFor();
  await noRoleLabels(scope);
  assert.equal(await tray(scope).getByRole('button').count(), 8);
  const get = id => puzzle.pieces.find(piece => piece.id === id).label;
  const final = puzzle.slots.at(-1);
  const confirm = exactButton(scope, 'Conferir conclusão');
  assert.equal(await target(scope, final.label).isDisabled(), true);
  assert.equal(await confirm.isDisabled(), true);
  for (const slot of puzzle.slots.slice(0,-1)) await move(scope, get(slot.id === 'condicao' ? 'b2' : slot.expected), slot.label);
  await move(scope, get(final.expected), final.label);
  assert.equal(await scope.getByRole('region', { name: 'Resultado dos encaixes' }).count(), 0);
  await confirm.click();
  await scope.getByLabel('2 de 4', { exact: true }).waitFor();
  await scope.getByText(/Revise antes:/).waitFor();
  assert.equal(await scope.getByText('Atividade concluída.', { exact: true }).count(), 0);
  await move(scope, get('b1'), puzzle.slots[1].label);
  assert.equal(await confirm.isDisabled(), true);
  await move(scope, get(final.expected), final.label);
  await confirm.click();
  await scope.getByLabel('4 de 4', { exact: true }).waitFor();
  await scope.getByText('Atividade concluída.', { exact: true }).waitFor();
  await exactButton(scope, 'Trecho B').click();
  const b = lg32MainIdeaBoard('b', assembly.links);
  await scope.getByText(b.passage, { exact: true }).waitFor();
  for (const slot of b.puzzle.slots) await move(scope, get(slot.expected), slot.label);
  await confirm.click();
  await scope.getByLabel('4 de 4', { exact: true }).waitFor();
}

async function structure() {
  const scope = await choose('localizar-tese');
  const { decision } = TOPIC_ASSEMBLIES[1];
  await scope.getByText(/os 3 primeiros alvos/).waitFor();
  await noRoleLabels(scope);
  const condition = '1. Condição do cenário', input = '2. Dado que varia';
  const result = '3. Resultado · ' + decision.question;
  const confirm = exactButton(scope, 'Conferir conclusão');
  assert.equal(await target(scope, result).isDisabled(), true);
  await move(scope, decision.conditions.base, condition);
  await move(scope, decision.inputs.a, input);
  const first = decision.destinations[decision.routes.base.a.target];
  await move(scope, first, result);
  await confirm.click();
  await scope.getByText('Conclusão correta.', { exact: true }).waitFor();
  await move(scope, decision.conditions.changed, condition);
  assert.equal(await confirm.isDisabled(), true);
  await move(scope, first, result);
  await confirm.click();
  await scope.getByText('Revise a conclusão.', { exact: true }).waitFor();
  await move(scope, decision.destinations[decision.routes.changed.a.target], result);
  await confirm.click();
  await scope.getByText('Conclusão correta.', { exact: true }).waitFor();
}
try {
  await page.goto(origin + '/tutor', { waitUntil: 'domcontentloaded' });
  await page.getByRole('tab', { name: 'Laboratório Visual' }).click();
  await mainIdea();
  await structure();
  assert.deepEqual(errors, []);
  process.stdout.write('LG Ideia principal e Estrutura: bandeja sem rótulos, combinação válida e mista, feedback e correção, a 390 px.\n');
} catch (error) {
  process.stderr.write((await page.locator('body').innerText()).slice(0, 4500)+'\n'+JSON.stringify(errors)+'\n');
  throw error;
} finally {
  await browser.close();
}
