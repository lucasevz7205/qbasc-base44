import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import { createRequire } from 'node:module';
import process from 'node:process';
import { URL } from 'node:url';

const { chromium } = createRequire(import.meta.url)(process.env.NV_PLAYWRIGHT || 'playwright');
const origin = 'http://127.0.0.1:' + (process.env.NV_TEST_PORT || '4268');
const browser = await chromium.launch({ executablePath: process.env.NV_CHROMIUM || undefined,
  headless: true, args: ['--disable-background-networking'] });
const viewport = Number(process.env.NV_VIEWPORT || 390);
const context = await browser.newContext({ viewport: { width: viewport, height: 844 }, hasTouch: viewport < 500,
  isMobile: viewport < 500, serviceWorkers: 'block', timezoneId: 'America/Sao_Paulo' });
const admin = { id: 'nv-ficticio', full_name: 'Pessoa Fictícia', email: 'nv@example.invalid', role: 'admin' };
const topic = { id: 'nv-fixture', caps: ['NV-FIXTURE'], materia: 'Matéria Fictícia', sigla: 'nv', titulo: 'Assunto-teste Navegador' };
const questions = Array.from({ length: 10 }, (_, i) => ({ id: 'nv-q-' + i, cap: 'NV-FIXTURE',
  enunciado: 'Questão nova fictícia número ' + (i + 1) + '.', gabarito: 'C' }));
const settings = { id: 'qbasc-preferencias-planejamento', mode: 'weekly', hours: [1, 1, 1, 1, 1, 1, 1] };
const rows = { edital: [topic], questoes: questions, planejamento: [settings] };
const writes = [];
let llm = 0;
const toDocument = (collection, data) => ({ id: data.id, collection, legacy_id: data.id, payload_json: JSON.stringify(data) });

await context.route('**/*', async route => {
  const request = route.request(), url = new URL(request.url());
  if (url.origin !== origin) return route.abort();
  const send = json => route.fulfill({ status: 200, json });
  if (url.pathname.startsWith('/_serverFn/')) {
    const handler = Buffer.from(url.pathname.slice('/_serverFn/'.length), 'base64url').toString('utf8');
    llm += Number(request.method() === 'POST' && handler.includes('askNavegadorPlanner'));
    return route.abort();
  }
  if (/\/api\/(apps|app-logs)\//.test(url.pathname)) {
    if (url.pathname.endsWith('/entities/User/me') || url.pathname.endsWith('/auth/me')) return send(admin);
    if (url.pathname.endsWith('/entities/ClaudeDocument')) {
      if (request.method() === 'POST') {
        const doc = request.postDataJSON();
        assert.equal(doc.collection, 'planejamento');
        const payload = JSON.parse(doc.payload_json);
        writes.push(payload);
        rows.planejamento.push(payload);
        return send(toDocument(doc.collection, payload));
      }
      const query = JSON.parse(url.searchParams.get('q') || '{}');
      return send((rows[query.collection] || []).filter(r => !query.legacy_id || query.legacy_id === r.id)
        .map(data => toDocument(query.collection, data)));
    }
    if (url.pathname.endsWith('/entities/ClaudeDocumentPart')) return send([]);
    return route.abort();
  }
  return route.continue();
});
await context.addInitScript(() => globalThis.localStorage.setItem('base44_access_token', 'nv-fixture'));
const page = await context.newPage();
await page.clock.setFixedTime(new Date('2026-12-01T15:00:00Z'));
page.setDefaultTimeout(18000);
const pageErrors = [];
page.on('pageerror', error => pageErrors.push(error.message));
try {
  await page.goto(origin + '/desempenho', { waitUntil: 'domcontentloaded' });
  await page.getByRole('tab', { name: 'Navegador', exact: true }).click();
  const section = page.getByRole('region', { name: 'O que estudar agora' });
  await section.getByText('Assunto-teste Navegador', { exact: true }).waitFor();
  await section.getByText('Por que este assunto?', { exact: true }).click();
  assert.ok(await section.getByText(/0 erros em 0 respostas válidas/).isVisible());
  await section.getByRole('button', { name: 'Montar plano no tempo livre' }).click();
  await section.getByText('Prévia das novas metas').waitFor();
  assert.equal(writes.length, 0, 'Opening preview must not write');
  await section.getByRole('button', { name: 'Fechar prévia' }).click();
  assert.equal(writes.length, 0, 'Cancelling must not write');
  await section.getByRole('button', { name: 'Montar plano no tempo livre' }).click();
  await section.getByRole('button', { name: 'Confirmar e adicionar ao Planejamento' }).click();
  await section.getByText('3 metas adicionadas ao Planejamento.').waitFor();
  assert.deepEqual(writes.map(p => [p.etapaNavegador, p.data, p.topicId]), [
    ['exercicio', '2026-12-01', topic.id], ['revisao', '2026-12-02', topic.id], ['resumo', '2026-12-03', topic.id],
  ]);
  await section.getByRole('button', { name: 'Montar plano no tempo livre' }).click();
  await section.getByText(/3 etapas já agendadas ou concluídas/).waitFor();
  assert.equal(await section.getByRole('button', { name: 'Confirmar e adicionar ao Planejamento' }).count(), 0);
  await section.getByRole('button', { name: 'Fechar prévia' }).click();
  await section.getByRole('button', { name: 'Iniciar questões novas (8)', exact: true }).click();
  await page.waitForURL('**/questoes');
  await page.getByText('Questão nova fictícia número 1.', { exact: true }).waitFor();
  assert.equal(llm, 0);
  assert.deepEqual(pageErrors, []);
  process.stdout.write('Desempenho → Navegador → prévia, confirmação e questões novas (' + viewport + ' px) passou sem IA.\n');
} finally {
  await browser.close();
}
