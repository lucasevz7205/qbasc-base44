import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import console from 'node:console';
import { createRequire } from 'node:module';
import process from 'node:process';
import { URL } from 'node:url';

const { chromium } = createRequire(import.meta.url)(process.env.NEXO_PLAYWRIGHT || 'playwright');
const origin = 'http://127.0.0.1:' + (process.env.NV_TEST_PORT || '4239');
const browser = await chromium.launch({
  ...(process.env.NEXO_CHROMIUM ? { executablePath: process.env.NEXO_CHROMIUM } : { channel: 'msedge' }),
  headless: true,
  args: ['--disable-background-networking', '--disable-component-update'],
});
const account = { id: 'nv-ficticio', full_name: 'Pessoa Fictícia', email: 'nv@example.invalid', role: 'admin' };
const records = {
  edital: [{ id: 'ti-6', materia: 'Tecnologia da Informação', sigla: 'ti', num: '6', titulo: 'Ética digital' }],
  questoes: [{ id: 'nv-item-ficticio', cap: 'ti-6', enunciado: 'Item fictício de teste.', gabarito: 'C' }],
};

async function fixture(width, initialUser = account, pilotAccountId = null) {
  let user = initialUser;
  const mobile = width < 500;
  const context = await browser.newContext({
    viewport: { width, height: 870 }, hasTouch: mobile, isMobile: mobile, reducedMotion: 'reduce', serviceWorkers: 'block',
  });
  await context.route('**/*', async route => {
    const req = route.request();
    const url = new URL(req.url());
    if (url.origin !== origin || req.method() !== 'GET') return route.abort();
    const handler = url.pathname.startsWith('/_serverFn/')
      ? Buffer.from(url.pathname.slice('/_serverFn/'.length), 'base64url').toString('utf8') : '';
    const json = body => route.fulfill({ status: 200, json: body });
    if (handler.includes('canOpenAccountPilot_')) return json({ result: user.id === pilotAccountId });
    if (/\/api\/(apps|app-logs)\/|\/_serverFn\//.test(url.pathname)) {
      if (url.pathname.endsWith('/entities/User/me') || url.pathname.endsWith('/auth/me')) return json(user);
      if (url.pathname.endsWith('/entities/ClaudeDocument')) {
        const { collection } = JSON.parse(url.searchParams.get('q') || '{}');
        return json((records[collection] || []).map(data => ({ legacy_id: data.id, payload_json: JSON.stringify(data) })));
      }
      return route.abort();
    }
    return route.continue();
  });
  await context.addInitScript(() => globalThis.localStorage.setItem('base44_access_token', 'nv-fixture-only'));
  const page = await context.newPage();
  page.setDefaultTimeout(30000);
  return { context, page, setUser: value => { user = value; }, click: target => mobile ? target.tap() : target.click() };
}
try {
  for (const width of [390, 1360]) {
    const { context, page, click } = await fixture(width);
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    const expand = page.getByRole('button', { name: 'Expandir atalho do Navegador' });
    const nv = page.getByRole('button', { name: 'O Navegador', exact: true });
    const navPane = page.getByRole('dialog', { name: 'O Navegador' });
    for (const path of ['/planejamento', '/desempenho', '/estudo', '/treinar', '/questoes', '/flashcards', '/tutor']) {
      await page.goto(origin + path, { waitUntil: 'domcontentloaded', timeout: 90000 });
      await expand.waitFor().catch(async error => { console.error(path, (await page.locator('body').innerText()).slice(0, 750)); throw error; });
      assert.equal(await expand.locator('svg circle').count(), 3);
    }
    await click(expand);
    assert.equal(await page.getByRole('button', { name: 'Recolher atalho do Navegador' }).getAttribute('aria-expanded'), 'true');
    await click(nv);
    await navPane.waitFor();
    const paneBounds = await navPane.boundingBox();
    assert.ok(paneBounds.x <= 10 && paneBounds.width <= 440 && paneBounds.y < 350, 'painel abre fixo à esquerda');
    assert.equal(await navPane.evaluate(el => globalThis.getComputedStyle(el).position), 'fixed');
    const inline = page.locator('main[data-qb-theme] [data-qb-architect]');
    if (width < 500) assert.equal(await inline.isVisible(), false);
    else assert.ok((await inline.boundingBox()).x > (await navPane.boundingBox()).width);
    await page.keyboard.press('Escape');
    await navPane.waitFor({ state: 'hidden' });
    assert.equal(await inline.isVisible(), true);
    await page.waitForFunction(() => globalThis.document.activeElement?.textContent?.trim() === 'O Navegador');
    await click(nv);
    await click(navPane.getByRole('button', { name: 'Onde estou errando mais?' }));
    await navPane.getByText('O chat não conseguiu responder agora.', { exact: false }).waitFor();
    await click(navPane.getByRole('button', { name: 'O que estudar agora' }));
    await page.getByRole('heading', { name: 'O que estudar agora' }).waitFor();
    await page.goto(origin + '/planejamento', { waitUntil: 'domcontentloaded', timeout: 90000 });
    await click(page.getByRole('button', { name: 'Expandir atalho do Arquiteto' }));
    await click(page.locator('.qb-architect-launcher:not(.qb-navegador-launcher)').getByRole('button', { name: 'O Arquiteto', exact: true }));
    const arch = page.locator('[data-qb-architect]');
    await arch.waitFor();
    await click(expand);
    await click(nv);
    await navPane.waitFor();
    if (width < 500) assert.equal(await arch.isVisible(), false);
    else assert.ok((await arch.boundingBox()).x > (await navPane.boundingBox()).width);
    await page.keyboard.press('Escape');
    await navPane.waitFor({ state: 'hidden' });
    assert.equal(await arch.isVisible(), true, 'Escape fecha somente o Navegador');
    assert.deepEqual(errors, []);
    console.log('OK: launcher e painel no app, inline e ao lado do Arquiteto, ' + width + ' px');
    await context.close();
  }
  const { context, page } = await fixture(390, { ...account, id: 'nv-normal', role: 'user' });
  await page.goto(origin + '/planejamento', { waitUntil: 'domcontentloaded', timeout: 90000 });
  await page.getByText(/Planejamento|Não foi possível carregar seu progresso|Acesso/i).first().waitFor();
  assert.equal(await page.getByRole('button', { name: 'Expandir atalho do Navegador' }).count(), 0);
  await context.close();
  console.log('OK: acesso do Navegador permanece restrito ao administrador');
  // The same browser keeps account-scoped resume data when a different admin loads the app.
  const isolated = await fixture(1360, account, account.id);
  const visiblePilot = isolated.page.getByRole('tab', { name: 'Laborat\u00f3rio Visual' });
  const tutor = isolated.page.getByRole('tab', { name: 'Tutor Socr\u00e1tico' });
  await isolated.page.goto(origin + '/tutor', { waitUntil: 'domcontentloaded', timeout: 90000 });
  await visiblePilot.waitFor();
  await isolated.click(visiblePilot);
  await isolated.page.getByRole('heading', { name: 'Piloto curado do NEXO' }).waitFor();
  const deniedPilot = isolated.page.waitForResponse(response => {
    const path = new URL(response.url()).pathname;
    return path.startsWith('/_serverFn/') && Buffer.from(path.slice('/_serverFn/'.length), 'base64url').toString('utf8').includes('canOpenAccountPilot_');
  });
  isolated.setUser({ ...account, id: 'nv-outro-admin', email: 'outro@example.invalid' });
  await isolated.page.reload({ waitUntil: 'domcontentloaded', timeout: 90000 });
  assert.deepEqual(await (await deniedPilot).json(), { result: false });
  await tutor.waitFor();
  assert.equal(await visiblePilot.count(), 0);
  assert.equal(await isolated.page.getByRole('heading', { name: 'Piloto curado do NEXO' }).count(), 0);
  await isolated.context.close();
  console.log('OK: permiss\u00e3o do NEXO n\u00e3o reaparece em outro admin no mesmo navegador');
} finally {
  await browser.close();
}
