import console from 'node:console';
import { URL } from 'node:url';
import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import { createRequire } from 'node:module';
import process from 'node:process';
import ap from '../../src/data/kits/da/da-8-3/mapa.json' with { type: 'json' };
import tl from '../../src/data/kits/ti/ti-6/mapa.json' with { type: 'json' };
import lg from '../../src/data/kits/lg/lg-2/mapa.json' with { type: 'json' };

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.NEXO_PLAYWRIGHT || 'playwright');
const browser = await chromium.launch({
  ...(process.env.NEXO_CHROMIUM ? { executablePath: process.env.NEXO_CHROMIUM } : { channel: 'msedge' }),
  headless: true,
  args: ['--disable-background-networking'],
});
const origin = 'http://127.0.0.1:' + (process.env.NEXO_TEST_PORT || '4202');
const admin = { id: 'ti52-qa-ficticio', full_name: 'Teste Fictício', email: 'qa@example.invalid', role: 'admin' };
const maps = [ap, tl, lg];
const rows = { edital: maps.map(map => ({
  id: map.topico, materia: map.materia === 'da' ? 'Administração Pública' : map.materia === 'ti'
    ? 'Tecnologia da Informação e Dados' : 'Linguística',
  sigla: map.materia, num: map.topico.slice(3).replace('-', '.'), titulo: map.centro,
})), questoes: [{ id: 'qa-only-item', cap: 'ti-6', enunciado: 'Item fictício de teste.', gabarito: 'C' }] };
if (process.env.NEXO_STALE_MAP === '1') {
  const stale = globalThis.structuredClone(ap);
  stale.ramos[0].f[0].x.e = 'Nó modificado no mapa salvo para o teste.';
  rows.revisao = [{ id: ap.topico + '.mapa', topico: ap.topico, mapa: stale }];
}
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
const available = scope => scope.getByRole('group', { name: 'Peças disponíveis', exact: true });
const work = scope => scope.getByRole('group', { name: 'Tabuleiro de associações', exact: true });
const train = scope => scope.getByRole('button', { name: 'Treino de avaliação', exact: true });
const explore = scope => scope.getByRole('button', { name: 'Exploração livre', exact: true });
const manifest = process.env.NEXO_MAPS_ONLY === '1' ? null : (await import('../../src/lib/nexo/revision-activities.js')).NOV29_VISUAL_ACTIVITIES;
const stats = [];

try {
  await page.goto(origin + '/estudo', { waitUntil: 'domcontentloaded' });
  await page.getByRole('tab', { name: 'Materiais e revisão', exact: true }).click();
  for (const map of maps) {
    await page.getByRole('button', { name: /^Tópico do edital/ }).click();
    const picker = page.getByRole('dialog', { name: 'Selecionar tópico do edital' });
    await picker.getByRole('combobox').fill(map.centro);
    await picker.locator(`[role="option"][data-topic-id="${map.topico}"]`).click();
    const mapButton = page.getByRole('button', { name: /^Mapa · / });
    await mapButton.waitFor();
    assert.ok((await mapButton.innerText()).includes(map.centro.replace(/^[^0-9]+/, '')), map.topico);
    if (!manifest) continue;

    await page.getByRole('button', { name: 'Prática visual NEXO', exact: true }).click();
    const scope = page.getByRole('dialog', { name: /^O Arquiteto(?:$| — estúdio de aprendizagem ativa)/ });
    const tasks = scope.getByRole('combobox', { name: 'Tarefa de estudo', exact: true });
    await tasks.waitFor();
    const ids = map.ramos.map(node => 'revisao:' + map.topico + ':' + node.id);
    assert.equal(await tasks.inputValue(), ids[0]);
    assert.deepEqual(await tasks.locator('option').evaluateAll(options => options.map(option => option.value)), ids);
    for (const [index, node] of map.ramos.entries()) {
      await tasks.selectOption(ids[index]);
      if (index === 0 && map === ap && process.env.NEXO_STALE_MAP === '1') {
        await scope.getByRole('status').getByText(/Confira os descendentes usados nas peças no mapa efetivo/).waitFor();
        assert.equal(await train(scope).count(), 0);
        continue;
      }
      if (map === lg || map === tl) await scope.getByRole('button', { name: 'Ver treino anterior', exact: true }).click();
      await scope.getByRole('region', { name: 'Guia de exploração' }).waitFor();
      assert.equal(await available(scope).count(), 0);
      await train(scope).click();
      await available(scope).waitFor();
      assert.equal(await scope.getByRole('radio').count(), 0);
      assert.equal(await scope.getByRole('button', { name: /^Julgar item/ }).count(), 0);
      assert.equal(await scope.getByText('Disponível após a correção.', { exact: true }).count(), 1);
      const scenarios = manifest.find(row => row.nodeId === node.id).revision.lesson.boards;
      const rotate = scope.getByRole('button', { name: 'Outro cenário', exact: true });
      const aside = scope.getByRole('complementary', { name: 'Explicação do material', exact: true });
      const result = aside.getByRole('region', { name: 'Resultado dos encaixes' });
      for (const [variant, board] of scenarios.entries()) {
        if (variant) await rotate.click();
        assert.equal(await scope.locator('[data-nexo-puzzle]').getAttribute('data-nexo-puzzle'), board.id);
        const choose = async (slot, piece) => {
          await available(scope).getByRole('button', { name: piece.label, exact: true }).click();
          const button = work(scope).getByRole('button', { name: new RegExp(slot.label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i') }).first();
          await button.click();
        };
        if (!variant && !index) {
          const initial = board.slots[0];
          const distractor = board.pieces.find(piece => !board.slots.some(slot => slot.expected === piece.id));
          await choose(initial, distractor);
          assert.equal(await available(scope).getByRole('button', { name: distractor.label, exact: true }).count(), 0);
          await scope.getByRole('button', { name: 'Retirar peça do encaixe em foco' }).click();
          assert.equal(await available(scope).getByRole('button', { name: distractor.label, exact: true }).count(), 1);
          await choose(initial, distractor);
          for (const slot of board.slots.slice(1)) await choose(slot, board.pieces.find(piece => piece.id === slot.expected));
          await scope.getByRole('button', { name: 'Conferir respostas' }).click();
          await result.getByText('Encaixe esperado:', { exact: true }).first().waitFor();
          assert.equal(await result.getByRole('status').getAttribute('data-verdict'), 'incorrect');
        }
        for (const slot of board.slots) {
          const piece = board.pieces.find(piece => piece.id === slot.expected);
          if (await available(scope).getByRole('button', { name: piece.label, exact: true }).count()) await choose(slot, piece);
        }
        await scope.getByRole('button', { name: 'Conferir respostas' }).click();
        const status = result.getByRole('status');
        assert.equal(await status.getAttribute('data-verdict'), 'correct', board.id);
        const size = await status.locator('strong').evaluate(element => Number.parseFloat(globalThis.getComputedStyle(element).fontSize));
        assert.ok(size >= 18, 'O placar precisa ser legível');
        const [boardBox, reviewBox] = await Promise.all([work(scope).boundingBox(), aside.boundingBox()]);
        if (width > 850) assert.ok(reviewBox.x > boardBox.x + boardBox.width, 'Correção à direita');
        else assert.ok(reviewBox.y > boardBox.y, 'Correção abaixo em telas estreitas');
        stats.push(board.id);
      }
      await explore(scope).click();
      assert.equal(await available(scope).count(), 0);
    }
    await page.keyboard.press('Escape');
    await scope.waitFor({state: 'hidden'});
  }
  assert.deepEqual(errors, []);
  console.log('Estudo > Materiais e revisão: três mapas renderizados; ' + stats.length + ' cenários conferidos a ' + width + 'px.');
} catch (error) {
  console.error((await page.locator('body').innerText()).slice(0, 4500), errors);
  throw error;
} finally {
  await browser.close();
}
