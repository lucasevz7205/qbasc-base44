/* global document, localStorage */
import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import { mkdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import process from 'node:process';
import { URL } from 'node:url';
import map from '../../src/data/kits/lg/lg-2/mapa.json' with { type: 'json' };
import { LG2_TEXT_EXPERIMENTS, lg2Passage } from '../../src/lib/nexo/lg2-text-experiments.js';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.NEXO_PLAYWRIGHT || 'playwright');
const browser = await chromium.launch({
  ...(process.env.NEXO_CHROMIUM ? { executablePath: process.env.NEXO_CHROMIUM } : { channel: 'msedge' }),
  headless: true, args: ['--disable-background-networking', '--disable-gpu'],
});
const origin = 'http://127.0.0.1:' + (process.env.NEXO_TEST_PORT || '4217');
const captureDir = process.env.NEXO_CAPTURE_DIR;
if (captureDir) await mkdir(captureDir, { recursive: true });
const admin = { id: 'lg2-anatomy-fixture', full_name: 'Conta fictícia', email: 'lg2@example.invalid', role: 'admin' };
const records = {
  edital: [{ id: map.topico, materia: 'Linguística', sigla: 'lg', num: '2', titulo: 'Categorias semânticas' }],
  questoes: [{ id: 'lg2-only-fixture', cap: map.topico, enunciado: 'Item fictício de teste.', gabarito: 'C' }],
};
const exact = name => ({ name, exact: true });
const group = (scope, version) => scope.getByRole('group', exact('Marcar evidências · ' + version));

async function run(width, keyboard) {
  const errors = [], writes = [];
  const context = await browser.newContext({
    viewport: { width, height: width > 500 ? 960 : 844 }, hasTouch: width < 500,
    reducedMotion: keyboard ? 'reduce' : 'no-preference', serviceWorkers: 'block',
  });
  try {
    await context.route('**/*', async route => {
      const request = route.request();
      const url = new URL(request.url());
      if (url.origin !== origin) return route.abort();
      const handler = url.pathname.startsWith('/_serverFn/')
        ? Buffer.from(url.pathname.slice('/_serverFn/'.length), 'base64url').toString('utf8') : '';
      if (request.method() !== 'GET') {
        if (!url.pathname.endsWith('/analytics/track/batch') && !handler.includes('saveStudyClockRecords_')) writes.push(url.pathname);
        return route.abort();
      }
      const json = value => route.fulfill({ status: 200, json: value });
      if (handler.includes('canOpenAccountPilot_')) return json({ result: true });
      if (url.pathname.endsWith('/entities/User/me') || url.pathname.endsWith('/auth/me')) return json(admin);
      if (url.pathname.endsWith('/entities/ClaudeDocument')) {
        const collection = JSON.parse(url.searchParams.get('q') || '{}').collection;
        return json((records[collection] ?? []).map(row => ({ legacy_id: row.id, payload_json: JSON.stringify(row) })));
      }
      if (/\/api\/(apps|app-logs)\/|\/_serverFn\//.test(url.pathname)) return route.abort();
      return route.continue();
    });
    await context.addInitScript(() => localStorage.setItem('base44_access_token', 'lg2-anatomy-only-fixture'));
    const page = await context.newPage();
    page.setDefaultTimeout(30000);
    page.on('pageerror', error => errors.push(error.message));
    const use = async (control, key = 'Enter') => {
      await control.waitFor();
      if (keyboard) {
        await control.focus();
        await page.keyboard.press(key);
      } else if (width < 500) await control.tap();
      else await control.click();
    };
    await page.goto(origin + '/estudo', { waitUntil: 'domcontentloaded' });
    await use(page.getByRole('tab', exact('Materiais e revisão')));
    await use(page.getByRole('button', { name: /^Tópico do edital/ }));
    const picker = page.getByRole('dialog', exact('Selecionar tópico do edital'));
    const search = picker.getByRole('combobox');
    await search.fill('Categorias semânticas');
    const option = picker.locator('[role="option"][data-topic-id="lg-2"]');
    await option.waitFor();
    if (keyboard) await search.press('Enter');
    else await use(option);
    await use(page.getByRole('button', exact('Prática visual NEXO')));
    const scope = page.getByRole('dialog', { name: /^O Arquiteto/ });
    const tasks = scope.getByRole('combobox', exact('Tarefa de estudo'));
    await tasks.waitFor();
    const taskIds = LG2_TEXT_EXPERIMENTS.map(topic => 'revisao:lg-2:' + topic.id);
    assert.equal(await tasks.inputValue(), taskIds[0]);
    assert.deepEqual(await tasks.locator('option').evaluateAll(options => options.map(option => option.value)), taskIds);
    const orientation = scope.locator('summary').filter({ hasText: 'Como o mapa vira treino' });
    await use(orientation);
    await scope.getByText('Núcleo e Tópico no mapa deste exercício', { exact: true }).waitFor();
    await use(orientation);

    for (const [topicIndex, topic] of LG2_TEXT_EXPERIMENTS.entries()) {
      if (topicIndex && keyboard) {
        await tasks.focus();
        await page.keyboard.press('ArrowDown');
        assert.equal(await tasks.inputValue(), taskIds[topicIndex]);
      } else await tasks.selectOption(taskIds[topicIndex]);
      for (const [index, experiment] of topic.cases.entries()) {
        const activity = scope.getByRole('region', exact(experiment.title));
        await activity.waitFor();
        assert.equal(await activity.getByText('Ramo · ' + experiment.source.title, { exact: true }).count(), 1);
        assert.equal(await activity.getByRole('radio').count(), 0);
        const edit = activity.getByRole('button', exact(experiment.edit));
        assert.equal(await edit.isDisabled(), true);
        const original = group(activity, 'Texto original');
        const parts = lg2Passage(experiment, 'original');
        const mark = (group, part) => group.getByRole('button', exact(part.text));
        const wrongTest = !topicIndex && !index;
        const marks = wrongTest ? [0] : experiment.original.marcas;
        if (keyboard && wrongTest) {
          await mark(original, parts[0]).focus();
          await page.keyboard.press('Tab');
          assert.ok(await mark(original, parts[1]).evaluate(element => element === document.activeElement));
        }
        for (const entry of marks) await use(mark(original, parts[entry]), 'Space');
        await use(edit);
        const revised = group(activity, 'Texto reescrito');
        await revised.waitFor();
        assert.ok(await activity.getByRole('heading', exact('Texto reescrito')).evaluate(element => element === document.activeElement));
        const nextParts = lg2Passage(experiment, 'revised');
        for (const part of nextParts) {
          assert.equal(await mark(revised, part).getAttribute('data-changed'), part.changed ? 'true' : null);
        }
        const check = activity.getByRole('button', exact('Conferir leituras'));
        assert.equal(await check.isDisabled(), true);
        for (const entry of experiment.revised.marcas) await use(mark(revised, nextParts[entry]), 'Space');
        if (captureDir && topic.title === 'Tempo' && index === 0) {
          await page.screenshot({ path: join(captureDir, 'lg2-tempo-' + width + '.png') });
        }
        const versions = activity.getByRole('group', exact('Versão do texto'));
        await use(versions.getByRole('button', exact('Texto original')));
        for (const entry of marks) assert.equal(await mark(original, parts[entry]).getAttribute('aria-pressed'), 'true');
        await use(versions.getByRole('button', exact('Texto reescrito')));
        await use(check);
        const feedback = activity.getByRole('region', exact('Correção das leituras'));
        await feedback.waitFor();
        assert.ok(await feedback.evaluate(element => element === document.activeElement));
        const first = feedback.getByRole('region', exact('Correção · Texto original'));
        const second = feedback.getByRole('region', exact('Correção · Texto reescrito'));
        assert.equal(await first.getByText(experiment.original.sentido, { exact: true }).count(), 1);
        assert.equal(await second.getByText(experiment.revised.sentido, { exact: true }).count(), 1);
        assert.equal(await second.locator('[data-state="correct"]').count(), experiment.revised.marcas.length);
        if (wrongTest) {
          assert.equal(await first.locator('[data-state="extra"] q').textContent(), parts[0].text);
          assert.equal(await first.locator('[data-state="missing"] q').textContent(), parts[1].text);
          assert.equal(await first.getByText(experiment.original.motivos[0], { exact: true }).count(), 1);
          assert.equal(await first.getByText(experiment.original.motivos[1], { exact: true }).count(), 1);
          await use(activity.getByRole('button', exact('Rever marcações')));
          await use(versions.getByRole('button', exact('Texto original')));
          await use(mark(original, parts[0]), 'Space');
          await use(mark(original, parts[1]), 'Space');
          await use(check);
          assert.equal(await first.locator('[data-state="correct"]').count(), 1);
          assert.equal(await first.locator('[data-state="extra"], [data-state="missing"]').count(), 0);
        } else assert.equal(await first.locator('[data-state="correct"]').count(), experiment.original.marcas.length);
        if (captureDir && topic.title === 'Voz e nominalização' && index === 0) {
          await page.screenshot({ path: join(captureDir, 'lg2-voz-correcao-' + width + '.png') });
        }
        assert.ok(await activity.evaluate(element => element.scrollWidth <= element.clientWidth + 1), 'atividade transborda a ' + width);
        if (index + 1 < topic.cases.length) {
          await use(activity.getByRole('button', exact('Outro trecho')));
          const next = scope.getByRole('heading', exact(topic.cases[index + 1].title));
          assert.ok(await next.evaluate(element => element === document.activeElement));
        }
      }
    }
    await use(scope.getByRole('button', exact('Ver treino anterior')));
    await use(scope.getByRole('button', exact('Treino de avaliação')));
    await scope.getByRole('group', exact('Peças disponíveis')).waitFor();
    await use(scope.getByRole('button', exact('Voltar ao experimento no texto')));
    await scope.getByRole('region', exact(LG2_TEXT_EXPERIMENTS.at(-1).cases[0].title)).waitFor();
    assert.deepEqual(errors, []);
    assert.deepEqual(writes, []);
    process.stdout.write(width + ' px · ' + (keyboard ? 'teclado' : 'toque') + ' · 8 Tópicos, 16 casos, 32 leituras, correção e treino anterior\n');
  } finally {
    await context.close();
  }
}

try {
  for (const width of (process.env.NEXO_VIEWPORT ? [Number(process.env.NEXO_VIEWPORT)] : [360, 390, 1360])) {
    await run(width, width > 500);
  }
} finally {
  await browser.close();
}
