/* global window, document */
import assert from 'node:assert/strict';
import { log } from 'node:console';
import { Buffer } from 'node:buffer';
import { createRequire } from 'node:module';
import process from 'node:process';
import { URL } from 'node:url';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.NEXO_PLAYWRIGHT || 'playwright');
const origin = 'http://127.0.0.1:' + (process.env.QBASC_QA_PORT || '4186');
const user = { id: 'planejamento-qa-ficticio', full_name: 'Pessoa Fictícia', email: 'planejamento@example.invalid', role: 'admin' };
const topicId = 'qa-1';
const otherTopicId = 'qa-2';
const topic = 'Assunto de destino fictício';
const own = 'Enunciado fictício exato a revisar.';
const otherInTopic = 'Outra questão fictícia dentro do mesmo assunto.';
const other = 'Questão fictícia de outro assunto.';
const card = 'Cartão fictício exato?';
const otherCard = 'Outro cartão fictício no mesmo assunto?';
const date = '2026-11-28';
const rows = {
  edital: [
    { id: topicId, sigla: 'QA', materia: 'Matéria Fictícia', num: '1', titulo: topic, caps: ['qa-1'] },
    { id: otherTopicId, sigla: 'QA', materia: 'Matéria Fictícia', num: '2', titulo: 'Outro assunto fictício', caps: ['qa-2'] },
  ],
  planejamento: [
    { id: 'task-exata', titulo: 'Revisão fictícia exata', tipo: 'revisao', data: date, materia: 'Matéria Fictícia', minutos: 15, status: 'planejada', topico: topicId, questionIds: ['qa-exata'] },
    { id: 'task-card', titulo: 'Baralho fictício exato', tipo: 'flashcards', data: date, materia: 'Matéria Fictícia', minutos: 10, status: 'planejada', topico: topicId, cardIds: ['qa-card'] },
    { id: 'task-sem-assunto', titulo: 'Revisão fictícia ainda sem vínculo', tipo: 'revisao', data: date, materia: 'Matéria Fictícia', minutos: 20, status: 'planejada' },
  ],
  questoes: [
    { id: 'qa-exata', topico: topicId, cap: topicId, enunciado: own, gabarito: 'C' },
    { id: 'qa-irmã', topico: topicId, cap: topicId, enunciado: otherInTopic, gabarito: 'E' },
    { id: 'qa-outra', topico: otherTopicId, cap: otherTopicId, enunciado: other, gabarito: 'E' },
  ],
  revisao: [{ id: 'qa-cards', topico: topicId, cartoes: [
    { id: 'qa-card', q: card, a: 'Resposta fictícia.' },
    { id: 'qa-card-irmão', q: otherCard, a: 'Resposta no mesmo assunto.' },
  ] }],
  respostas: [{ id: 'qa-exata', qid: 'qa-exata', ultimaMarcada: 'E', tentativas: 1, erros: 1, noCaderno: true, proxRevisao: '2026-11-27' }],
};
const answer = (route, json) => route.fulfill({ status: 200, json });
const writes = [];
let studyReads = 0;
const errors = [];
const browser = await chromium.launch({
  ...(process.env.NEXO_CHROMIUM ? { executablePath: process.env.NEXO_CHROMIUM } : { channel: 'msedge' }),
  headless: true, args: ['--disable-background-networking'],
});
try {
  const context = await browser.newContext({ viewport: { width: 360, height: 800 }, serviceWorkers: 'block' });
  await context.route('**/*', async route => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.origin !== origin) return route.abort();
    if (request.method() !== 'GET') {
      const handler = url.pathname.startsWith('/_serverFn/') ? Buffer.from(url.pathname.slice('/_serverFn/'.length), 'base64url').toString('utf8') : '';
      if (!url.pathname.endsWith('/analytics/track/batch') && !handler.includes('"export":"saveStudyClockRecords_')) writes.push(url.pathname);
      return route.abort();
    }
    if (/\/api\/(apps|app-logs)\/|\/_serverFn\//.test(url.pathname)) {
      if (url.pathname.endsWith('/entities/User/me') || url.pathname.endsWith('/auth/me')) return answer(route, user);
      if (url.pathname.endsWith('/entities/ClaudeDocument')) {
        studyReads++;
        const query = JSON.parse(url.searchParams.get('q') || '{}');
        return answer(route, (rows[query.collection] || []).map(row => ({ legacy_id: row.id, payload_json: JSON.stringify(row) })));
      }
      if (url.pathname.startsWith('/_serverFn/')) return answer(route, { result: false });
      return route.abort();
    }
    return route.continue();
  });
  await context.addInitScript(() => window.localStorage.setItem('base44_access_token', 'planejamento-qa-ficticio'));
  const page = await context.newPage();
  page.setDefaultTimeout(20000);
  page.on('pageerror', error => errors.push(error.message));
  const visible = locator => locator.waitFor({ state: 'visible' });
  await page.clock.install({ time: new Date(date + 'T15:00:00Z') });

  log('Abrindo Planejamento com dois assuntos fictícios');
  await page.goto(origin + '/planejamento');
  await page.getByRole('button', { name: /^Revisão: Revisão fictícia exata/ }).press('Enter');
  await visible(page.getByText('Assunto: 1 · ' + topic, { exact: true }));
  await page.getByRole('group', { name: 'Iniciar tarefa' }).getByRole('button', { name: 'Fazer questões do assunto' }).press('Enter');
  await page.waitForURL(origin + '/questoes');
  await visible(page.getByText(own, { exact: true }));
  assert.equal(await page.getByText(otherInTopic, { exact: true }).count(), 0);
  assert.equal(await page.getByText(other, { exact: true }).count(), 0);
  assert.match(await page.locator('body').innerText(), /1 de 1/);
  assert.deepEqual(writes, [], 'Abrir não grava resposta, rodada, histórico nem tarefa');
  log('Início da tarefa abriu somente o item vinculado, sem gravação');

  const readsBeforeReturn = studyReads;
  await page.clock.fastForward(65_000);
  await page.evaluate(() => document.dispatchEvent(new window.Event('visibilitychange')));
  await page.getByRole('button', { name: 'Voltar', exact: true }).click();
  await page.waitForURL(origin + '/planejamento');
  await visible(page.getByRole('group', { name: 'Iniciar tarefa' }).getByRole('button', { name: /Fazer/ }));
  assert.equal(studyReads, readsBeforeReturn, 'Retorno e troca de visibilidade não repetem a carga do progresso');

  await page.getByRole('button', { name: /^Revisão: Revisão fictícia ainda sem vínculo/ }).click();
  await visible(page.getByText(/Vincule um assunto do edital/));
  assert.equal(await page.getByRole('group', { name: 'Iniciar tarefa' }).count(), 0);
  assert.equal(new URL(page.url()).pathname, '/planejamento');

  await page.getByRole('button', { name: /^Flashcards: Baralho fictício exato/ }).click();
  await page.getByRole('group', { name: 'Iniciar tarefa' }).getByRole('button', { name: 'Revisar flashcards do assunto' }).press('Enter');
  await page.waitForURL(origin + '/flashcards');
  await visible(page.getByText(card, { exact: true }));
  await page.getByRole('button', { name: 'Inéditos', exact: true }).click();
  await visible(page.getByText(card, { exact: true }));
  assert.equal(await page.getByText(otherCard, { exact: true }).count(), 0);
  assert.match(await page.getByRole('progressbar').getAttribute('aria-valuetext'), /1 de 1/);
  log('Filtro do baralho preservou o único cartão da tarefa');

  await page.goto(origin + '/treinar');
  const review = page.getByRole('region', { name: 'Revisão de hoje' });
  await visible(review.getByRole('button', { name: 'Revisar questões' }));
  const practice = page.getByRole('region', { name: 'Praticar por assunto' });
  await visible(practice.getByRole('group', { name: 'Filtrar questões pelo histórico' }));
  for (const width of [360, 390, 1360]) {
    await page.setViewportSize({ width, height: 800 });
    const reviewBox = await review.boundingBox();
    const practiceBox = await practice.boundingBox();
    const widthCheck = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    assert.ok(widthCheck <= 1, 'Sem estouro horizontal em ' + width + ' px; diferença: ' + widthCheck);
    if (width < 900) assert.ok(reviewBox.y < practiceBox.y, 'Revisão antes do seletor em ' + width);
  }
  assert.deepEqual(writes, []);
  assert.deepEqual(errors, []);
  log('Treinar verificado em 360/390/1360 px; revisão vem antes do seletor no celular e não há estouro horizontal');
} finally {
  await browser.close();
}
