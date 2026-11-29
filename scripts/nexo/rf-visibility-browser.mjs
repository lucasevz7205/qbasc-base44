import console from 'node:console';
import { URL } from 'node:url';
import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import { createRequire } from 'node:module';
import process from 'node:process';
import canonical from '../../src/data/kits/rf/rf-1-2/mapa.json' with { type: 'json' };
import { RF_ASR_TOPICS } from '../../src/lib/nexo/rf-asr-topics.js';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.NEXO_PLAYWRIGHT || 'playwright');
const browser = await chromium.launch({
  ...(process.env.NEXO_CHROMIUM ? { executablePath: process.env.NEXO_CHROMIUM } : { channel: 'msedge' }),
  headless: true,
  args: ['--disable-background-networking'],
});
const baseline = process.argv.includes('--baseline');
const studyOnly = process.argv.includes('--study-only');
const noStudyShortcut = process.argv.includes('--no-study-shortcut');
const origin = 'http://127.0.0.1:' + (process.env.NEXO_TEST_PORT || '4193');
const admin = { id: 'rf-qa-ficticio', full_name: 'Teste Fictício', email: 'qa@example.invalid', role: 'admin' };
const legacy = globalThis.structuredClone(canonical);
for (const topic of legacy.ramos.slice(0, 3)) topic.x.e = 'Versão anterior fictícia de ' + topic.id;
const rows = {
  edital: [{ id: 'rf-1-2', materia: 'RF', sigla: 'rf', num: '1.2', titulo: 'Modelos de fala end-to-end' }],
  questoes: [{ id: 'fixture-rf', cap: 'rf-1-2', enunciado: 'Item fictício.', gabarito: 'C' }],
};
const context = await browser.newContext({ viewport: { width: 390, height: 844 }, serviceWorkers: 'block' });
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
await context.addInitScript(() => globalThis.localStorage.setItem('base44_access_token', 'rf-qa-only'));
const page = await context.newPage();
page.setDefaultTimeout(15000);
const errors = [];
page.on('pageerror', error => errors.push(error.message));
const lab = scope => scope.getByRole('tab', { name: 'Laboratório Visual' });
const tutor = () => page.goto(origin + '/tutor', { waitUntil: 'domcontentloaded' });

async function checkTopics(scope, type, surface) {
  await lab(scope).click();
  const tasks = scope.getByRole('combobox', { name: 'Tarefa de estudo', exact: true });
  await tasks.waitFor();
  if (!(await tasks.locator('option').evaluateAll(options => options.some(row => row.value === 'revisao:rf-1-2:r1')))) {
    await scope.getByRole('button', { name: /^Matéria e assunto/ }).click();
    const chooser = scope.getByRole('dialog', { name: 'Selecionar matéria e assunto' });
    await chooser.getByRole('combobox').fill('rf 1.2');
    await chooser.locator('[role="option"][data-topic-id="rf-1-2"]').click();
  }
  for (const rfTopic of canonical.ramos) {
    await tasks.selectOption('revisao:rf-1-2:' + rfTopic.id);
    const headline = scope.getByRole('heading', { name: 'Montagem do Tópico', exact: true });
    const review = type === 'legacy' && ['r1', 'r2', 'r3'].includes(rfTopic.id);
    if (baseline && review) {
      await scope.getByText(/Modelo e prática visual indisponíveis/).waitFor();
      console.log(surface, type, rfTopic.id, 'review');
      continue;
    }
    await headline.waitFor();
    assert.equal(await scope.getByRole('radio').count(), 0);
    const task = rfTopic.id === 'r2'
      ? scope.getByRole('group', { name: 'Junções entre quadros' })
      : scope.getByRole('group', { name: 'Peças disponíveis' });
    await task.waitFor();
    if (!baseline) {
      const guide = scope.getByRole('button', { name: 'Exploração livre', exact: true });
      await guide.click();
      const exploration = scope.getByLabel('Guia do tópico RF 1.2', { exact: true });
      await exploration.waitFor();
      assert.equal(await task.isVisible(), false);
      assert.equal(await exploration.getByText(/fontes no mapa|resposta correta|gabarito/i).count(), 0);
      assert.equal(await scope.getByText('Fontes no mapa', { exact: true }).count(), 0);
      await scope.getByRole('button', { name: 'Treino de avaliação', exact: true }).click();
      await task.waitFor();
      assert.equal(await scope.getByText('Treino do kit central RF 1.2. O mapa salvo não foi alterado.', { exact: true }).count(), Number(review));
      if (type === 'legacy' && rfTopic.id === 'r1') {
        const board = RF_ASR_TOPICS.find(topic => topic.id === 'r1').puzzle;
        const slots = scope.getByRole('group', { name: 'Tabuleiro de associações' });
        for (const slot of board.slots) {
          const piece = board.pieces.find(entry => entry.id === slot.expected);
          await task.getByRole('button', { name: piece.label, exact: true }).click();
          await slots.getByRole('button', { name: slot.label }).click();
        }
        await scope.getByRole('button', { name: 'Conferir respostas', exact: true }).click();
        const score = scope.getByRole('region', { name: 'Resultado dos encaixes', exact: true }).getByRole('status');
        await score.waitFor();
        assert.equal(await score.getAttribute('data-verdict'), 'correct');
        await scope.getByText('Fontes no mapa', { exact: true }).waitFor();
        await guide.click();
        assert.equal(await scope.getByText('Fontes no mapa', { exact: true }).isVisible(), false);
        assert.equal(await scope.getByText('Fonte registrada', { exact: true }).count(), 0);
        await scope.getByRole('button', { name: 'Treino de avaliação', exact: true }).click();
        await scope.getByText('Fontes no mapa', { exact: true }).waitFor();
      }
      if (type === 'legacy' && rfTopic.id === 'r2') {
        for (const label of ['Unir quadros 1 e 2', 'Unir quadros 5 e 6', 'Unir quadros 7 e 8']) {
          await task.getByRole('button', { name: label, exact: true }).click();
        }
        await scope.getByRole('button', { name: 'Passar para a retirada', exact: true }).click();
        for (const frame of [3, 7]) {
          await scope.getByRole('button', { name: new RegExp('Retirar grupo que começa no quadro ' + frame + ':') }).click();
        }
        await scope.getByRole('button', { name: 'Conferir montagem', exact: true }).click();
        await scope.getByText('Montagem correta.', { exact: true }).waitFor();
      }
    }
    console.log(surface, type, rfTopic.id, 'train');
  }
}

try {
  if (!studyOnly) {
    await tutor();
    await checkTopics(page, 'canonical', 'Tutor');
    rows.revisao = [{ id: 'rf-1-2-mapa-legado-ficticio', topico: 'rf-1-2', mapa: legacy }];
    await tutor();
    await checkTopics(page, 'legacy', 'Tutor');
    await page.getByRole('button', { name: 'Fechar', exact: true }).click();
    const expand = page.getByRole('button', { name: 'Expandir atalho do Arquiteto', exact: true });
    if (await expand.isVisible()) await expand.click();
    await page.locator('.qb-architect-launcher').getByRole('button', { name: 'O Arquiteto', exact: true }).click();
    const dialog = page.getByRole('dialog', { name: /^O Arquiteto(?:$| — estúdio de aprendizagem ativa)/ });
    await checkTopics(dialog, 'legacy', 'Arquiteto');
  }
  if (!baseline) {
    await page.goto(origin + '/estudo', { waitUntil: 'domcontentloaded' });
    await page.getByRole('tab', { name: 'Materiais e revisão', exact: true }).click();
    await page.getByRole('button', { name: /^Tópico do edital/ }).click();
    const picker = page.getByRole('dialog', { name: 'Selecionar tópico do edital' });
    await picker.getByRole('combobox').fill('rf 1.2');
    await picker.locator('[role="option"][data-topic-id="rf-1-2"]').click();
    await page.getByRole('heading', { name: /Modelos de fala end-to-end/i }).waitFor();
    const shortcut = page.getByRole('button', { name: 'Prática visual NEXO', exact: true });
    if (noStudyShortcut) {
      assert.equal(await shortcut.count(), 0);
      console.log('Estudo / Materiais e revisão / RF 1.2: sem entrada contextual.');
    } else {
      await shortcut.click();
      const dialog = page.getByRole('dialog', { name: /^O Arquiteto(?:$| — estúdio de aprendizagem ativa)/ });
      await dialog.getByRole('button', { name: /Matéria e assunto.*Modelos de fala end-to-end/i }).waitFor();
      const tasks = dialog.getByRole('combobox', { name: 'Tarefa de estudo', exact: true });
      await tasks.waitFor();
      assert.equal(await tasks.inputValue(), 'revisao:rf-1-2:r1');
      const options = await tasks.locator('option').evaluateAll(entries => entries.map(option => option.value)
        .filter(id => /^revisao:rf-1-2:r[1-6]$/.test(id)));
      assert.deepEqual(options, canonical.ramos.map(topic => 'revisao:rf-1-2:' + topic.id));
      await checkTopics(dialog, rows.revisao ? 'legacy' : 'canonical', 'Estudo / Atalho RF 1.2');
    }
  }
  assert.deepEqual(errors, []);
} catch (error) {
  console.error((await page.locator('body').innerText()).slice(0, 4500), errors);
  throw error;
} finally {
  await browser.close();
}
