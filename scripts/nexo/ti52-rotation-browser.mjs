import console from 'node:console';
import { URL } from 'node:url';
import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import { createRequire } from 'node:module';
import process from 'node:process';
import { ti } from '../../kits-complemento/nexo-revisao-2026-11-28/ti-5-2.js';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.NEXO_PLAYWRIGHT || 'playwright');
const browser = await chromium.launch({
  ...(process.env.NEXO_CHROMIUM ? { executablePath: process.env.NEXO_CHROMIUM } : { channel: 'msedge' }),
  headless: true,
  args: ['--disable-background-networking'],
});
const origin = 'http://127.0.0.1:' + (process.env.NEXO_TEST_PORT || '4202');
const admin = { id: 'ti52-qa-ficticio', full_name: 'Teste Fictício', email: 'qa@example.invalid', role: 'admin' };
const rows = {
  edital: [{ id: 'ti-5-2', materia: 'Tecnologia da Informação e Dados', sigla: 'ti', num: '5.2', titulo: 'Aprendizado supervisionado, não supervisionado e por reforço' }],
  questoes: [{ id: 'fixture-ti', cap: 'ti-5-2', enunciado: 'Item fictício.', gabarito: 'C' }],
};
const width = Number(process.env.NEXO_VIEWPORT || '390');
const context = await browser.newContext({ viewport: { width, height: 844 }, serviceWorkers: 'block' });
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
await context.addInitScript(() => globalThis.localStorage.setItem('base44_access_token', 'ti52-qa-only'));
const page = await context.newPage();
page.setDefaultTimeout(15000);
const errors = [];
page.on('pageerror', error => errors.push(error.message));
const nodes = ['r1.1', 'r2.1', 'r3.1', 'r4.1', 'r5.1'];
const available = scope => scope.getByRole('group', { name: 'Peças disponíveis', exact: true });
const work = scope => scope.getByRole('group', { name: 'Tabuleiro de associações', exact: true });
const train = scope => scope.getByRole('button', { name: 'Treino de avaliação', exact: true });
const explore = scope => scope.getByRole('button', { name: 'Exploração livre', exact: true });

try {
  await page.goto(origin + '/estudo', { waitUntil: 'domcontentloaded' });
  await page.getByRole('tab', { name: 'Materiais e revisão', exact: true }).click();
  await page.getByRole('button', { name: /^Tópico do edital/ }).click();
  const picker = page.getByRole('dialog', { name: 'Selecionar tópico do edital' });
  await picker.getByRole('combobox').fill('ti 5.2');
  await picker.locator('[role="option"][data-topic-id="ti-5-2"]').click();
  await page.getByRole('button', { name: 'Prática visual NEXO', exact: true }).click();
  const scope = page.getByRole('dialog', { name: /^O Arquiteto(?:$| — estúdio de aprendizagem ativa)/ });
  await scope.getByRole('button', { name: /Matéria e assunto.*Aprendizado supervisionado/i }).waitFor();
  const tasks = scope.getByRole('combobox', { name: 'Tarefa de estudo', exact: true });
  assert.equal(await tasks.inputValue(), 'revisao:ti-5-2:r1.1');
  for (const [index, id] of nodes.entries()) {
    await tasks.selectOption('revisao:ti-5-2:' + id);
    await scope.getByRole('region', { name: 'Guia de exploração' }).waitFor();
    assert.equal(await available(scope).count(), 0);
    await train(scope).click();
    await available(scope).waitFor();
    assert.equal(await scope.getByRole('radio').count(), 0);
    assert.equal(await scope.getByText('Disponível após a correção.', { exact: true }).count(), 1);
    assert.equal(await scope.getByRole('button', { name: /^Julgar item/ }).count(), 0);
    const scenarios = ti.nos.find(lesson => lesson.id === id).boards;
    const rotate = scope.getByRole('button', { name: 'Outro cenário', exact: true });
    await rotate.click();
    const firstNew = scenarios[1];
    assert.equal(await scope.locator('[data-nexo-puzzle]').getAttribute('data-nexo-puzzle'), firstNew.id);
    if (index === 0) {
      const initial = firstNew.slots[0];
      const intended = firstNew.pieces.find(piece => piece.id === initial.expected);
      const unused = firstNew.pieces.find(piece => !firstNew.slots.some(slot => slot.expected === piece.id));
      const choose = async (slot, piece) => {
        await available(scope).getByRole('button', { name: piece.label, exact: true }).click();
        await work(scope).getByRole('button', { name: new RegExp(slot.label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i') }).click();
      };
      await choose(initial, unused);
      assert.equal(await available(scope).getByRole('button', { name: unused.label, exact: true }).count(), 0);
      await scope.getByRole('button', { name: 'Retirar peça do encaixe em foco' }).click();
      assert.equal(await available(scope).getByRole('button', { name: unused.label, exact: true }).count(), 1);
      await choose(initial, unused);
      for (const slot of firstNew.slots.slice(1)) await choose(slot, firstNew.pieces.find(piece => piece.id === slot.expected));
      await scope.getByRole('button', { name: 'Conferir respostas' }).click();
      const aside = scope.getByRole('complementary', { name: 'Explicação do material', exact: true });
      const result = aside.getByRole('region', { name: 'Resultado dos encaixes' });
      await result.getByText('Encaixe esperado:', { exact: true }).first().waitFor();
      assert.equal(await result.getByRole('status').getAttribute('data-verdict'), 'incorrect');
      assert.equal(await scope.getByRole('region', { name: 'Resultado dos encaixes' }).count(), 1);
      await choose(initial, intended);
      assert.equal(await result.count(), 0);
      const final = firstNew.slots.at(-1);
      await choose(final, firstNew.pieces.find(piece => piece.id === final.expected));
      await scope.getByRole('button', { name: 'Conferir respostas' }).click();
      assert.equal(await result.getByRole('status').getAttribute('data-verdict'), 'correct');
      const score = result.getByRole('status').locator('strong');
      const size = await score.evaluate(element => Number.parseFloat(globalThis.getComputedStyle(element).fontSize));
      assert.ok(size >= 18, 'O placar precisa ser legível');
      const [boardBox, reviewBox] = await Promise.all([work(scope).boundingBox(), aside.boundingBox()]);
      if (width > 850) assert.ok(reviewBox.x > boardBox.x + boardBox.width, 'A correção precisa estar à direita');
      else assert.ok(reviewBox.y > boardBox.y, 'Em telas estreitas a correção precisa ficar abaixo');

    }
    await rotate.click();
    assert.equal(await scope.locator('[data-nexo-puzzle]').getAttribute('data-nexo-puzzle'), scenarios[2].id);
    await explore(scope).click();
    assert.equal(await available(scope).count(), 0);
    console.log('Estudo > Materiais e revisão > NEXO:', id, 'OK');
  }
  await tasks.selectOption('revisao:ti-5-2:r1.1');
  await train(scope).click();
  const firstVisit = ti.nos.find(lesson => lesson.id === 'r1.1').boards;
  assert.equal(await scope.locator('[data-nexo-puzzle]').getAttribute('data-nexo-puzzle'), firstVisit[0].id);
  assert.deepEqual(errors, []);
} catch (error) {
  console.error((await page.locator('body').innerText()).slice(0, 4500), errors);
  throw error;
} finally {
  await browser.close();
}
