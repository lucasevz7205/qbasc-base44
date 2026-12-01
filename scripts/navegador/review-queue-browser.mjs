import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import console from 'node:console';
import process from 'node:process';
import { URL } from 'node:url';
import { createRequire } from 'node:module';

const { chromium } = createRequire(import.meta.url)(process.env.NEXO_PLAYWRIGHT || 'playwright');
const origin = 'http://127.0.0.1:' + (process.env.NV_TEST_PORT || '4239');
const browser = await chromium.launch({ ...(process.env.NEXO_CHROMIUM ? { executablePath: process.env.NEXO_CHROMIUM } : { channel: 'msedge' }), headless: true, args: ['--disable-background-networking', '--disable-component-update'] });
const account = { id: 'queue-fixture', full_name: 'Pessoa Fictícia', email: 'queue@example.invalid', role: 'admin' };
const edital = [
  { id: 'ap-queue-a', materia: 'Administração Pública Fixture', sigla: 'ap', num: 'A', titulo: 'Assunto A' },
  { id: 'rf-queue-b', materia: 'Reconhecimento de Fala Fixture', sigla: 'rf', num: 'B', titulo: 'Assunto B' },
];
const questoes = edital.flatMap(({ id }, i) => [1, 2].map(n => ({
  id: 'fixture-q-' + i + '-' + n, topico: id, cap: id, enunciado: 'Questão fictícia ' + i + ' ' + n, gabarito: 'C',
})));
const cardId = (i, n) => 'fixture-card-' + i + '-' + n;
const records = {
  edital, questoes,
  questoes_excluidas: [{ id: 'fixture-q-0-2' }],
  respostas: questoes.map((q, i) => ({
    id: q.id, qid: q.id, tentativas: 1, proxRevisao: '2026-11-30',
    ...(i === 2 ? { noCaderno: true, hist: [{ m: 'E', em: '2026-11-30T19:30:00Z', ok: false }] } : {}),
  })),
  revisao: edital.map(({ id }, i) => ({ id: id + '.cartoes', topico: id, cartoes: [1, 2].map(n => ({ id: cardId(i, n), q: 'Frente fictícia ' + i + ' ' + n, a: 'Verso fictício' })) })),
  cartoes_aval: [0, 1].flatMap(i => [1, 2].map(n => ({ id: cardId(i, n), ult: 'bom', prox: '2026-11-30' }))),
};

try {
  for (const width of [390, 1360]) {
    const mobile = width < 500;
    const context = await browser.newContext({ viewport: { width, height: 870 }, hasTouch: mobile, isMobile: mobile, reducedMotion: 'reduce', serviceWorkers: 'block' });
    await context.route('**/*', async route => {
      const req = route.request();
      const url = new URL(req.url());
      if (url.origin !== origin || req.method() !== 'GET') return route.abort();
      const json = body => route.fulfill({ status: 200, json: body });
      if (url.pathname.startsWith('/_serverFn/')) {
        const handler = Buffer.from(url.pathname.slice('/_serverFn/'.length), 'base64url').toString('utf8');
        if (handler.includes('canOpenAccountPilot_')) return json({ result: false });
        return route.abort();
      }
      if (/\/api\/(apps|app-logs)\//.test(url.pathname)) {
        if (url.pathname.endsWith('/entities/User/me') || url.pathname.endsWith('/auth/me')) return json(account);
        if (url.pathname.endsWith('/entities/ClaudeDocument')) {
          const { collection } = JSON.parse(url.searchParams.get('q') || '{}');
          return json((records[collection] || []).map(data => ({ legacy_id: data.id, payload_json: JSON.stringify(data) })));
        }
        return route.abort();
      }
      return route.continue();
    });
    await context.addInitScript(() => globalThis.localStorage.setItem('base44_access_token', 'queue-fixture-only'));
    const page = await context.newPage();
    page.setDefaultTimeout(25000);
    page.on('pageerror', error => console.log('page error', error.message));

    await page.clock.setFixedTime(new Date('2026-12-01T15:00:00Z'));
    const click = locator => mobile ? locator.tap() : locator.click();
    async function start(view, kind) {
      console.log(width, view, kind);
      const isQuestion = kind === 'Questões';
      const path = view === 'treino' ? '/treinar' : '/desempenho';
      await page.goto(origin + path, { waitUntil: 'domcontentloaded', timeout: 90000 });
      if (view === 'treino') {
        const section = page.locator('#qb-scheduled-review');
        const row = section.locator('.qb-train__row').filter({ hasText: kind });
        try { assert.equal(await row.locator('.qb-train__num').innerText(), isQuestion ? '3' : '4'); } catch (e) {console.log((await page.locator('body').innerText()).slice(0,2000)); throw e;}
        await click(row.getByRole('button', { name: 'Revisar' }));
      } else {
        if (view === 'histórico') await click(page.getByRole('tab', { name: 'Análise histórica' }));
        try { await page.locator('.qb-performance-v4-filters select').filter({ has: page.locator('option[value=ap]') }).selectOption('ap'); } catch(e) {console.log((await page.locator('body').innerText()).slice(0,2400)); throw e;}
        const row = page.locator('li.nv-prioridade').filter({ hasText: kind + ' a revisar' });
        assert.match(await row.innerText(), new RegExp((isQuestion ? 3 : 4) + ' disponíveis na fila de hoje'));
        await click(row.getByRole('button', { name: 'Iniciar revisão' }));
      }
      await page.waitForURL(origin + (isQuestion ? '/questoes' : '/flashcards'));
      if (isQuestion) {
        await page.locator('main[data-current-question="fixture-q-1-1"]').waitFor();
        return await page.locator('main[data-current-question]').getAttribute('data-current-question');
      }
      const text = page.getByText('Frente fictícia 1 1', { exact: true });
      await text.waitFor();
      return await text.innerText();
    }
    for (const kind of ['Questões', 'Flashcards']) {
      const train = await start('treino', kind);
      assert.equal(await start('diário', kind), train);
      assert.equal(await start('histórico', kind), train);
    }
    await context.close();
    console.log('Treinar, desempenho diário e histórico: mesmas cotas e primeiro item, escopo AP não altera fila global, ' + width + ' px.');
  }
} finally {
  await browser.close();
}
