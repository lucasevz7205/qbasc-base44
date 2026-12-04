// Confere a prática visual do PL 2.1 (Plenário, RICD arts. 95 a 200) na rota real: /tutor →
// Laboratório Visual → tarefa revisao:pl-2-1:ricd-pl-2-1-arts-95-200. Usuário e dados fictícios; toda escrita é
// bloqueada e contada. Tira as duas capturas da regra (1280 × 800 e 390 px de largura, emulados).
// Uso: servidor local na porta NEXO_TEST_PORT (4193), NEXO_PLAYWRIGHT apontando para o pacote
// playwright e, se quiser as capturas, NEXO_SHOTS com a pasta de destino.
import console from 'node:console';
import { URL } from 'node:url';
import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import process from 'node:process';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.NEXO_PLAYWRIGHT || 'playwright');
const origin = 'http://127.0.0.1:' + (process.env.NEXO_TEST_PORT || '4193');
const shots = process.env.NEXO_SHOTS || null;
const TAREFA = 'revisao:pl-2-1:ricd-pl-2-1-arts-95-200';
const admin = { id: 'pl21p-qa-ficticio', full_name: 'Teste Fictício', email: 'qa@example.invalid', role: 'admin' };
const rows = {
  edital: [{ id: 'pl-2-1', materia: 'PL', sigla: 'pl', num: '2.1', titulo: 'Resolução nº 17/1989 (RICD)' }],
  questoes: [{ id: 'fixture-pl', cap: 'pl-2-1', enunciado: 'Item fictício.', gabarito: 'C' }],
};
const browser = await chromium.launch({
  ...(process.env.NEXO_CHROMIUM ? { executablePath: process.env.NEXO_CHROMIUM } : { channel: 'msedge' }),
  headless: true,
  args: ['--disable-background-networking'],
});
const escritas = [];

async function abrir(viewport) {
  const context = await browser.newContext({ viewport, serviceWorkers: 'block' });
  await context.route('**/*', async route => {
    const req = route.request();
    const url = new URL(req.url());
    if (url.origin !== origin) return route.abort();
    if (req.method() !== 'GET') { escritas.push(req.method() + ' ' + url.pathname); return route.abort(); }
    if (url.pathname.startsWith('/_serverFn/')) {
      const handler = Buffer.from(url.pathname.slice('/_serverFn/'.length), 'base64url').toString('utf8');
      if (handler.includes('canOpenAccountPilot_')) return route.fulfill({ status: 200, json: { result: true } });
      return route.abort();
    }
    if (/\/api\/(apps|app-logs)\//.test(url.pathname)) {
      if (url.pathname.endsWith('/entities/User/me') || url.pathname.endsWith('/auth/me')) return route.fulfill({ status: 200, json: admin });
      if (url.pathname.endsWith('/entities/ClaudeDocument')) {
        const query = JSON.parse(url.searchParams.get('q') || '{}');
        return route.fulfill({ status: 200, json: (rows[query.collection] || []).map(data => ({ legacy_id: data.id, payload_json: JSON.stringify(data) })) });
      }
      return route.abort();
    }
    return route.continue();
  });
  await context.addInitScript(() => globalThis.localStorage.setItem('base44_access_token', 'pl21-qa-only'));
  const page = await context.newPage();
  page.setDefaultTimeout(20000);
  const erros = [];
  page.on('pageerror', error => erros.push(error.message));
  await page.goto(origin + '/tutor', { waitUntil: 'domcontentloaded' });
  await page.getByRole('tab', { name: 'Laboratório Visual' }).click();
  const tarefas = page.getByRole('combobox', { name: 'Tarefa de estudo', exact: true });
  await tarefas.waitFor();
  if (!(await tarefas.locator('option').evaluateAll((options, id) => options.some(row => row.value === id), TAREFA))) {
    await page.getByRole('button', { name: /^Matéria e assunto/ }).click();
    const seletor = page.getByRole('dialog', { name: 'Selecionar matéria e assunto' });
    await seletor.getByRole('combobox').fill('pl 2.1');
    await seletor.locator('[role="option"][data-topic-id="pl-2-1"]').click();
  }
  await tarefas.selectOption(TAREFA);
  const pratica = page.getByRole('region', { name: /^Prática visual: A matéria no Plenário/ });
  await pratica.waitFor();
  return { context, page, pratica, erros };
}

const peca = (pratica, id) => pratica.locator(`svg.pl21-figura [data-instrumento="${id}"]`);
const campo = (pratica, nome) => pratica.getByRole('spinbutton', { name: nome, exact: true });
const caixa = async alvo => alvo.evaluate(el => { const r = el.getBoundingClientRect(); return { top: r.top, bottom: r.bottom, height: r.height }; });

const APOIO = 'Assinaturas no requerimento de urgência';
try {
  // ---------- Tela larga (1280 × 800, emulada) ----------
  const largo = await abrir({ width: 1280, height: 800 });
  const { page, pratica } = largo;
  assert.equal(await pratica.getByRole('radio').count(), 0, 'sem múltipla escolha');
  assert.equal(await pratica.getByRole('checkbox').count(), 0);
  assert.equal(await pratica.locator('svg.pl21-figura[data-cena="plenario"]').count(), 1);
  // Explorar: avançar, voltar, e o estado do Plenário acompanha.
  assert.equal(await peca(pratica, 'apoio').getAttribute('data-valor'), '171');
  assert.equal(await peca(pratica, 'adiamento').getAttribute('data-valor'), '–');
  for (let i = 0; i < 3; i += 1) await pratica.getByRole('button', { name: 'Próximo passo', exact: true }).click();
  assert.equal(await peca(pratica, 'adiamento').getAttribute('data-ok'), 'true');
  assert.equal(await pratica.locator('svg.pl21-figura .pl21-f-tique.is-cheio').count(), 1);
  await pratica.getByText('Resumo:').waitFor();
  await pratica.getByRole('button', { name: 'Passo anterior', exact: true }).click();
  assert.equal(await peca(pratica, 'adiamento').getAttribute('data-valor'), '–');
  if (shots) await page.screenshot({ path: join(shots, 'nexo-pl-2-1-plenario-1280x800-explorar.png') });
  console.log('explorar ok');

  // Treinar: caso inédito, sem gabarito na figura.
  await pratica.getByRole('button', { name: '2. Treinar e corrigir', exact: true }).click();
  await pratica.getByText('Regime: tramitação ordinária').waitFor();
  assert.equal(await pratica.locator('svg.pl21-figura [data-ok]').count(), 0);
  assert.equal(await pratica.locator('svg.pl21-figura .is-ocupada, svg.pl21-figura .is-cheio, svg.pl21-figura .pl21-f-setor').count(), 0);
  assert.equal(await pratica.getByRole('spinbutton').count(), 5);
  const verificar = pratica.getByRole('button', { name: 'Verificar decisões', exact: true });
  await verificar.click();
  await pratica.getByText('Ajuste todos os instrumentos antes de verificar.').waitFor();

  // Teclado: digitar, setas no campo numérico; − / + como alternativa.
  await campo(pratica, 'Interstício dos avulsos à discussão').focus();
  await page.keyboard.type('2');
  await campo(pratica, 'Adiamento da discussão').focus();
  await page.keyboard.type('4');
  await page.keyboard.press('ArrowUp');
  assert.equal(await peca(pratica, 'adiamento').getAttribute('data-valor'), '5');
  assert.equal(await pratica.locator('svg.pl21-figura .pl21-f-tique.is-cheio').count(), 7);
  await campo(pratica, 'Tempo de cada orador na discussão').fill('3');
  await campo(pratica, 'Presença para deliberar').fill('257');
  await campo(pratica, 'Prazo da redação final').fill('10');

  // Figura, comandos e botão de verificar na mesma tela, sem rolar.
  await pratica.locator('.pl21-bloco').evaluate(el => globalThis.scrollTo(0, el.getBoundingClientRect().top + globalThis.scrollY - 8));
  const figura = await caixa(pratica.locator('svg.pl21-figura'));
  const botao = await caixa(verificar);
  const ultimo = await caixa(campo(pratica, 'Prazo da redação final'));
  assert.ok(figura.top >= 0 && figura.bottom <= 800, 'figura inteira na tela larga');
  assert.ok(figura.height <= 0.44 * 800 + 1, 'figura com no máximo 44% da altura: ' + figura.height);
  assert.ok(ultimo.bottom <= 800 && botao.bottom <= 800, 'comandos e verificar na mesma tela: ' + botao.bottom);
  if (shots) await page.screenshot({ path: join(shots, 'nexo-pl-2-1-plenario-1280x800.png') });
  console.log('1280x800 ok · figura', Math.round(figura.height), 'px · verificar termina em', Math.round(botao.bottom));

  // Trajetória incorreta: o tempo da urgência numa matéria ordinária.
  await verificar.click();
  await pratica.getByText('4 de 5', { exact: true }).waitFor();
  await pratica.getByText(/esta não é urgente/).waitFor();
  assert.equal(await pratica.locator('.pl21-item.is-erro').count(), 1);
  assert.equal(await peca(pratica, 'fala').getAttribute('data-ok'), 'false');
  assert.equal(await pratica.locator('svg.pl21-figura [data-ok="true"]').count(), 4);
  if (shots) await page.screenshot({ path: join(shots, 'nexo-pl-2-1-plenario-1280x800-correcao.png') });
  // Trajetória correta: + duas vezes leva a 5 e a marca some até verificar de novo.
  const mais = pratica.getByRole('button', { name: 'Aumentar Tempo de cada orador na discussão', exact: true });
  await mais.click();
  assert.equal(await pratica.locator('svg.pl21-figura [data-ok]').count(), 0);
  await mais.click();
  await verificar.click();
  await pratica.getByText('5 de 5', { exact: true }).waitFor();
  assert.equal(await pratica.locator('.pl21-item.is-ok').count(), 5);
  // Variante para a retomada: outro regime, outro conjunto de instrumentos, figura limpa.
  await pratica.getByRole('button', { name: 'Outro caso', exact: true }).click();
  await pratica.getByText('Regime: urgência').waitFor();
  assert.equal(await pratica.locator('svg.pl21-figura [data-regime="urgencia"]').count(), 1);
  assert.equal(await pratica.getByRole('spinbutton').count(), 4);
  assert.equal(await peca(pratica, 'apoioNacional').getAttribute('data-valor'), '–');
  await campo(pratica, APOIO).fill('171');
  assert.equal(await peca(pratica, 'apoioNacional').getAttribute('data-valor'), '171');
  assert.equal(await pratica.locator('svg.pl21-figura [data-ok]').count(), 0);
  assert.deepEqual(largo.erros, []);
  console.log('treinar ok (incompleta, incorreta, correta, variante, teclado)');
  await largo.context.close();

  // ---------- Tela estreita (390 × 844, emulada) ----------
  const estreito = await abrir({ width: 390, height: 844 });
  const m = estreito.pratica;
  await m.getByRole('button', { name: '2. Treinar e corrigir', exact: true }).click();
  await campo(m, 'Interstício dos avulsos à discussão').fill('2');
  await campo(m, 'Adiamento da discussão').fill('5');
  await campo(m, 'Presença para deliberar').fill('257');
  await campo(m, 'Prazo da redação final').scrollIntoViewIfNeeded();
  await m.getByRole('button', { name: 'Verificar decisões', exact: true }).scrollIntoViewIfNeeded();
  const figuraM = await caixa(m.locator('svg.pl21-figura'));
  const ultimoM = await caixa(campo(m, 'Prazo da redação final'));
  assert.ok(figuraM.top >= 0 && figuraM.bottom <= 844, 'figura presa no topo enquanto se decide');
  assert.ok(figuraM.height <= 0.32 * 844 + 1, 'figura com no máximo 32% da altura: ' + figuraM.height);
  assert.ok(ultimoM.top >= figuraM.bottom - 1 && ultimoM.bottom <= 844, 'último comando visível abaixo da figura');
  assert.equal(await estreito.page.evaluate(() => globalThis.document.documentElement.scrollWidth <= globalThis.innerWidth), true, 'sem rolagem lateral');
  if (shots) await estreito.page.screenshot({ path: join(shots, 'nexo-pl-2-1-plenario-390.png') });
  assert.deepEqual(estreito.erros, []);
  console.log('390 ok · figura', Math.round(figuraM.height), 'px de 844');
  await estreito.context.close();

  // O app tenta, por conta própria, enviar a telemetria e o relógio de estudo da página; ambos são
  // bloqueados aqui. A prática não tem chamada de gravação: qualquer outra escrita reprova.
  const doApp = caminho => caminho.includes('/analytics/track') || Buffer.from(caminho.split('/_serverFn/')[1] || '', 'base64url').toString('utf8').includes('saveStudyClockRecords');
  assert.deepEqual(escritas.filter(caminho => !doApp(caminho)), [], 'nenhuma escrita da prática');
  console.log('rota /tutor → Laboratório Visual →', TAREFA, 'conferida; escritas do app bloqueadas:', escritas.length, '; da prática: 0.');
} finally {
  await browser.close();
}
