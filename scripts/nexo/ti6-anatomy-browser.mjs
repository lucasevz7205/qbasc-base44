import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import console from 'node:console';
import { mkdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import process from 'node:process';
import { URL } from 'node:url';
import { TI6_BENCH, inspectTi6 } from '../../src/lib/nexo/ti6-bench.js';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.NEXO_PLAYWRIGHT || 'playwright');
const origin = 'http://127.0.0.1:' + (process.env.NEXO_TEST_PORT || '4196');
const imageDir = process.env.NEXO_SCREENSHOT_DIR;
if (imageDir) await mkdir(imageDir, { recursive: true });
const user = { id: 'ti6-nexo-test', full_name: 'Pessoa Fictícia', email: 'ti6@example.invalid', role: 'admin' };
const title = 'Ética e responsabilidade digital no serviço público';
const collections = {
  edital: [{ id: 'ti-6', materia: 'Tecnologia da Informação e Dados', sigla: 'ti', num: '6', titulo: title }],
  questoes: [{ id: 't6-fake-question', cap: 'ti-6', enunciado: 'Item fictício de teste.', gabarito: 'C' }],
};
const browser = await chromium.launch({
  ...(process.env.NEXO_CHROMIUM ? { executablePath: process.env.NEXO_CHROMIUM } : { channel: 'msedge' }),
  headless: true,
  args: ['--disable-background-networking', '--disable-component-update'],
});
const exact = name => ({ name, exact: true });

try {
  for (const width of [360, 390, 1360]) {
    const mobile = width < 500;
    const context = await browser.newContext({
      viewport: { width, height: 960 }, hasTouch: mobile, isMobile: mobile, deviceScaleFactor: 1,
      reducedMotion: 'reduce', serviceWorkers: 'block',
    });
    const writes = [];
    await context.route('**/*', async route => {
      const req = route.request();
      const url = new URL(req.url());
      if (url.origin !== origin) return route.abort();
      const handler = url.pathname.startsWith('/_serverFn/')
        ? Buffer.from(url.pathname.slice('/_serverFn/'.length), 'base64url').toString('utf8') : '';
      if (req.method() !== 'GET') {
        if (!url.pathname.endsWith('/analytics/track/batch') && !handler.includes('saveStudyClockRecords_')) writes.push(url.pathname);
        return route.abort();
      }
      const json = body => route.fulfill({ status: 200, json: body });
      if (handler.includes('canOpenAccountPilot_')) return json({ result: true });
      if (/\/api\/(apps|app-logs)\/|\/_serverFn\//.test(url.pathname)) {
        if (url.pathname.endsWith('/entities/User/me') || url.pathname.endsWith('/auth/me')) return json(user);
        if (url.pathname.endsWith('/entities/ClaudeDocument')) {
          const { collection } = JSON.parse(url.searchParams.get('q') || '{}');
          return json((collections[collection] || []).map(data => ({ legacy_id: data.id, payload_json: JSON.stringify(data) })));
        }
        return route.abort();
      }
      return route.continue();
    });
    await context.addInitScript(() => globalThis.localStorage.setItem('base44_access_token', 'ti6-local-only'));
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    page.setDefaultTimeout(20000);
    const act = async target => {
      if (!mobile) return target.press('Enter');
      await target.evaluate(el => el.scrollIntoView({ block: 'center', inline: 'nearest' }));
      return target.tap();
    };
    await page.goto(origin + '/estudo', { waitUntil: 'domcontentloaded', timeout: 90000 });
    await act(page.getByRole('tab', exact('Materiais e revisão')));
    await act(page.getByRole('button', { name: /^Tópico do edital/ }));
    const picker = page.getByRole('dialog', exact('Selecionar tópico do edital'));
    await picker.getByRole('combobox').fill('Ética e responsabilidade');
    await act(picker.locator('[role="option"][data-topic-id="ti-6"]'));
    const map = page.getByRole('button', { name: /^Mapa ·/ });
    await map.waitFor();
    assert.ok((await map.innerText()).includes(title));
    assert.ok(await page.evaluate(() => globalThis.document.body.scrollWidth <= globalThis.document.body.clientWidth + 1), 'Estudo sem estouro horizontal: ' + width);
    await act(page.getByRole('button', exact('Prática visual NEXO')));
    const dialog = page.getByRole('dialog').last();
    const tasks = dialog.getByRole('combobox', exact('Tarefa de estudo'));
    await tasks.waitFor();
    assert.deepEqual(await tasks.locator('option').evaluateAll(options => options.map(option => option.value)),
      TI6_BENCH.map(topic => 'revisao:ti-6:' + topic.id));
    let scenarios = 0;
    for (const [index, topic] of TI6_BENCH.entries()) {
      const id = 'revisao:ti-6:' + topic.id;
      if (mobile) await tasks.selectOption(id);
      else if (index) await tasks.press('ArrowDown');
      assert.equal(await tasks.inputValue(), id);
      const activity = dialog.getByRole('region', exact('Bancada digital · ' + topic.title));
      await activity.waitFor();
      assert.ok(await activity.evaluate(el => el.scrollWidth <= el.clientWidth + 1), 'Bancada sem estouro: ' + width + ' ' + topic.title);
      for (const scenario of topic.cases) {
        await activity.getByRole('heading', exact(scenario.title)).waitFor();
        const slider = activity.getByRole('slider', exact(scenario.control));
        const plus = activity.getByRole('button', exact('Próxima posição'));
        const minus = activity.getByRole('button', exact('Posição anterior'));
        const machine = activity.locator('figure');
        const advance = () => mobile ? act(plus) : slider.press('ArrowRight');
        const rewind = () => mobile ? act(minus) : slider.press('Home');
        assert.equal(await slider.inputValue(), '0');
        assert.equal(await machine.getAttribute('data-result'), 'waiting');
        for (const option of scenario.options) {
          await advance();
          const expected = inspectTi6(scenario, option.id);
          assert.equal(await slider.getAttribute('aria-valuetext'), option.setting);
          assert.equal(await machine.getAttribute('data-result'), expected.destination);
          assert.equal(await machine.locator('.ti6-masked').count(), expected.covered.length);
          await activity.getByRole('region', exact('Resultado da inspeção')).getByRole('heading', exact(expected.title)).waitFor();
        }
        const train = activity.getByRole('button', exact('Treino de avaliação'));
        await act(train);
        const submit = activity.getByRole('button', exact('Testar configuração'));
        assert.ok(await submit.isDisabled());
        await advance();
        const wrong = scenario.success === 0 ? 2 : 1;
        if (wrong === 2) await advance();
        assert.equal(await machine.getAttribute('data-result'), 'waiting', 'Não dar pista antes do teste');
        await act(submit);
        const correction = activity.getByRole('region', exact('Correção da configuração'));
        await correction.getByText('Objetivo não atingido', exact('Objetivo não atingido')).waitFor();
        await page.waitForFunction(() => globalThis.document.activeElement?.matches('.ti6-result'));
        assert.ok(await correction.evaluate(el => el === globalThis.document.activeElement));
        await act(correction.getByRole('button', exact('Ajustar e testar novamente')));
        for (let n = 0; n < (mobile ? wrong : 1); n++) await rewind();
        for (let n = 0; n <= scenario.success; n++) await advance();
        await act(submit);
        await correction.getByText('Objetivo atingido', exact('Objetivo atingido')).waitFor();
        assert.equal(await correction.getByRole('link').count(), scenario.sources.length);
        if (scenario.id === 'relogios') {
          const progress = correction.getByRole('progressbar');
          assert.equal(await progress.count(), 2);
          assert.deepEqual(await progress.evaluateAll(elements => elements.map(element => [element.value, element.max])), [[15, 15], [15, 100]]);
        }
        if (imageDir && ((width === 390 && scenario.id === 'folha') || (width === 1360 && scenario.id === 'relogios'))) {
          await page.setViewportSize({ width, height: mobile ? 1650 : 1200 });
          await activity.evaluate(el => el.scrollIntoView({ block: 'center', inline: 'nearest' }));
          await activity.screenshot({ path: join(imageDir, 'ti6-' + (mobile ? 'mobile' : 'desktop') + '.png') });
        }
        await act(activity.getByRole('button', exact('Exploração livre')));
        await act(activity.getByRole('button', exact('Outro cenário')));
        scenarios++;
      }
    }
    await act(dialog.getByRole('button', exact('Ver treino anterior')));
    await dialog.getByRole('region', exact('Guia de exploração')).waitFor();
    await act(dialog.getByRole('button', exact('Voltar à bancada digital')));
    await dialog.getByRole('heading', exact('Minuta sigilosa sob custódia')).waitFor();
    const lastTopic = dialog.getByRole('region', exact('Bancada digital · Conduta do servidor no ambiente digital'));
    await act(lastTopic.getByRole('button', exact('Treino de avaliação')));
    if (mobile) await act(lastTopic.getByRole('button', exact('Próxima posição')));
    else await lastTopic.getByRole('slider').press('ArrowRight');
    await act(lastTopic.getByRole('button', exact('Testar configuração')));
    await lastTopic.getByText('Objetivo atingido', exact('Objetivo atingido')).waitFor();
    await act(dialog.getByRole('button', exact('Ver treino anterior')));
    await act(dialog.getByRole('button', exact('Voltar à bancada digital')));
    await dialog.getByRole('heading', exact('Recursos públicos e responsabilidade')).waitFor();
    assert.deepEqual(errors, []);
    assert.deepEqual(writes, []);
    console.log(width + 'px · ' + (mobile ? 'toque' : 'teclado') + ' · ' + scenarios + ' cenários, explicações e teste anterior conferidos.');
    await context.close();
  }
} finally {
  await browser.close();
}
