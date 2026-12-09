// Confere a rota real das práticas «Modelos de ASR pelo nome» (RF 1.2): /tutor → Laboratório Visual → RF 1.2.
// Conta fictícia, gravações bloqueadas. Uso (servidor em NEXO_TEST_PORT, padrão 4179):
//   NEXO_PLAYWRIGHT=<playwright> NEXO_CHROMIUM=<chrome> node scripts/nexo/rf-modelos-nomes-browser.mjs [pasta-das-capturas]
/* global window, document */
import { Buffer } from 'node:buffer';
import { URL } from 'node:url';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';
import process from 'node:process';
import { RFN_PRACTICES } from '../../src/lib/nexo/rf-modelos-nomes.js';
import { destinosDo } from '../../src/lib/nexo/kit-practice-engine.js';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.NEXO_PLAYWRIGHT || 'playwright');
const origin = 'http://127.0.0.1:' + (process.env.NEXO_TEST_PORT || '4179');
const pasta = process.argv[2];
const executablePath = process.env.NEXO_CHROMIUM;
const browser = await chromium.launch({ ...(executablePath ? { executablePath } : { channel: 'msedge' }), args: ['--disable-background-networking'] });
const admin = { id: 'nexo-ficticio', full_name: 'Pessoa Fictícia', email: 'piloto@example.invalid', role: 'admin' };
const rows = {
  edital: [{ id: 'rf-1-2', ordem: 12, titulo: 'Modelos de fala end-to-end', materia: 'Reconhecimento de Fala', sigla: 'RF', num: '1.2', materiaOrdem: 7 }],
  questoes: [{ id: 'fixture-item', cap: 'rf-1-2', enunciado: 'Item fictício de inicialização.', gabarito: 'C' }],
};
const response = (route, json) => route.fulfill({ status: 200, json });

async function abrir(viewport) {
  const context = await browser.newContext({ viewport, serviceWorkers: 'block', hasTouch: viewport.width < 500 });
  const escritas = [];
  await context.route('**/*', async route => {
    const request = route.request();
    const url = new URL(request.url());
    if (url.origin !== origin) return route.abort();
    if (request.method() !== 'GET') {
      const handler = url.pathname.startsWith('/_serverFn/') ? Buffer.from(url.pathname.slice('/_serverFn/'.length), 'base64url').toString('utf8') : '';
      if (!url.pathname.endsWith('/analytics/track/batch') && !handler.includes('"export":"saveStudyClockRecords_')) escritas.push(url.pathname);
      return route.abort();
    }
    if (/\/api\/(apps|app-logs)\/|\/_serverFn\//.test(url.pathname)) {
      if (url.pathname.startsWith('/_serverFn/') && Buffer.from(url.pathname.slice('/_serverFn/'.length), 'base64url').toString('utf8').includes('canOpenAccountPilot_')) return response(route, { result: true });
      if (url.pathname.endsWith('/entities/User/me') || url.pathname.endsWith('/auth/me')) return response(route, admin);
      if (url.pathname.endsWith('/entities/ClaudeDocument')) {
        const query = JSON.parse(url.searchParams.get('q') || '{}');
        return response(route, (rows[query.collection] || []).map(data => ({ legacy_id: data.id, payload_json: JSON.stringify(data) })));
      }
      return route.abort();
    }
    return route.continue();
  });
  await context.addInitScript(() => window.localStorage.setItem('base44_access_token', 'nexo-e2e-fixture'));
  const page = await context.newPage();
  page.setDefaultTimeout(20000);
  page.setDefaultNavigationTimeout(90000);
  const erros = [];
  page.on('pageerror', error => erros.push(error.message));
  await page.goto(origin + '/tutor', { waitUntil: 'domcontentloaded' });
  const aba = page.getByRole('tab', { name: 'Laboratório Visual' });
  await aba.waitFor({ state: 'visible' });
  await aba.focus();
  await page.keyboard.press('Enter');
  await page.getByRole('heading', { name: 'Piloto curado do NEXO' }).waitFor();
  await page.getByRole('group', { name: 'Seleção de atividade visual' }).getByRole('button', { name: /^Matéria e assunto/ }).click();
  const picker = page.getByRole('dialog', { name: 'Selecionar matéria e assunto' });
  await picker.getByRole('combobox').fill('rf 1 2');
  await picker.locator('[role="option"][data-topic-id="rf-1-2"]').click();
  return { context, page, erros, escritas };
}

const tarefa = page => page.getByRole('combobox', { name: /^(Tarefa de estudo|Tópico de Português 2)$/, exact: true });
const pratica = page => page.locator('.rfn-practice');
// O elemento está inteiro à vista: dentro da janela e de todo ancestral que corta o conteúdo.
const inteiroAVista = locator => locator.evaluate(el => {
  const r = el.getBoundingClientRect();
  let topo = 0, base = window.innerHeight;
  for (let pai = el.parentElement; pai; pai = pai.parentElement) {
    if (/(auto|scroll|hidden|clip)/.test(window.getComputedStyle(pai).overflowY)) { const c = pai.getBoundingClientRect(); topo = Math.max(topo, c.top); base = Math.min(base, c.bottom); }
  }
  return r.top >= topo - 1 && r.bottom <= base + 1;
});
const teclar = async (page, locator) => { await locator.focus(); await page.keyboard.press('Enter'); };

// Decide todo o treino pelo teclado; `certo` escolhe o gabarito, senão um destino errado.
async function decidir(page, modelo, certo) {
  const area = pratica(page);
  if (modelo.mecanica === 'ordenar') {
    const alvo = certo ? modelo.ordemCorreta : [...modelo.ordemCorreta.slice(1), modelo.ordemCorreta[0]];
    const rotulo = new Map(modelo.etapas.map(e => [e.id, e.label]));
    for (let p = 0; p < alvo.length; p += 1) {
      for (let guarda = 0; guarda < 6; guarda += 1) {
        const linhas = await area.locator('.kitp-ordem li').allInnerTexts();
        const atual = linhas.findIndex(texto => texto.includes(rotulo.get(alvo[p])));
        if (atual === p) break;
        await teclar(page, area.getByRole('button', { name: 'Subir "' + rotulo.get(alvo[p]) + '"' }));
      }
    }
    return;
  }
  const destinos = destinosDo(modelo);
  for (const item of modelo.itens) {
    // Em pares cada nome recebe uma só ficha: a trajetória errada desloca o gabarito em uma posição.
    const errado = modelo.mecanica === 'associar' ? modelo.itens[(modelo.itens.indexOf(item) + 1) % modelo.itens.length].expected : destinos.find(d => d.value !== item.expected).value;
    const destino = destinos.find(d => d.value === (certo ? item.expected : errado));
    if (modelo.mecanica === 'comparar') {
      const linha = area.locator('.kitp-comparar li').filter({ hasText: item.label });
      await teclar(page, linha.getByRole('button', { name: new RegExp(destino.label) }));
    } else {
      await teclar(page, area.locator('.kitp-ficha--botao').filter({ hasText: item.label }));
      await teclar(page, area.locator('.kitp-destinos').getByRole('button', { name: new RegExp('^' + destino.label.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')) }));
    }
  }
}

try {
  // ---------- 1280 × 800: trajetórias de todas as práticas ----------
  const largo = await abrir({ width: 1280, height: 800 });
  for (const p of RFN_PRACTICES) {
    const { page } = largo;
    await tarefa(page).selectOption('revisao:rf-1-2:' + p.nodeId);
    const area = pratica(page);
    await area.getByRole('heading', { name: p.title, exact: true }).waitFor();
    assert.equal(await area.getByRole('radio').count(), 0, 'sem múltipla escolha');
    // Explorar: avançar e voltar pelo teclado; a explicação fica ao lado da figura.
    for (let n = 1; n < p.exemplo.passos.length; n += 1) await teclar(page, area.getByRole('button', { name: 'Próximo passo' }));
    await area.getByText(p.exemplo.resumo).waitFor();
    await teclar(page, area.getByRole('button', { name: 'Passo anterior' }));
    await area.getByText(p.exemplo.passos.at(-2).porque).waitFor();
    // Treinar: sem gabarito antes de conferir.
    await teclar(page, area.getByRole('button', { name: '2. Treinar e corrigir' }));
    const figura = area.locator('.kitp-bancada');
    assert.doesNotMatch(await figura.innerHTML(), / kit-bench--(ok|erro)"|✓|✕/, p.title + ': gabarito antes de conferir');
    const verificar = area.getByRole('button', { name: 'Verificar decisões' });
    if (p.treino.mecanica !== 'ordenar') {
      await teclar(page, verificar);
      await area.getByText('Tome todas as decisões antes de verificar.').waitFor();
    }
    // Figura e comandos na mesma tela, sem rolar.
    await figura.evaluate(el => el.closest('.kitp-practice').scrollIntoView({ block: 'start' }));
    const caixaFigura = await figura.boundingBox();
    const caixaBotao = await verificar.boundingBox();
    const topo = (await area.boundingBox()).y;
    if (pasta) await page.screenshot({ path: path.join(pasta, 'nexo-rfn-' + p.nodeId + '-1280x800-inicio.png') });
    process.stdout.write(p.nodeId + ': figura ' + Math.round(caixaFigura.height) + ' px; até o botão ' + Math.round(caixaBotao.y + caixaBotao.height - topo) + ' px\n');
    assert.ok(caixaFigura.height <= 800 * 0.44 + 1, p.title + ': figura com ' + Math.round(caixaFigura.height) + ' px');
    assert.ok(caixaBotao.y + caixaBotao.height - topo <= 800, p.title + ': a prática inteira até o botão tem ' + Math.round(caixaBotao.y + caixaBotao.height - topo) + ' px');
    for (const [nome, alvo] of [['título', area.getByRole('heading', { name: p.title, exact: true })], ['figura', figura], ['botão de verificar', verificar]]) {
      assert.equal(await inteiroAVista(alvo), true, p.title + ': ' + nome + ' fora da área visível do estúdio em 1280 × 800');
    }
    assert.ok(caixaBotao.x >= caixaFigura.x + caixaFigura.width - 1, p.title + ': comandos à direita da figura');
    // Trajetória errada, depois certa.
    await decidir(page, p.treino, false);
    await teclar(page, verificar);
    const total = (p.treino.itens ?? p.treino.etapas).length;
    await area.getByText('0 de ' + total, { exact: true }).waitFor();
    assert.equal(await area.locator('.kitp-item.is-erro').count(), total);
    assert.equal(await figura.locator('.kit-bench--erro').count(), total);
    await area.getByText('Gabarito:').first().waitFor();
    if (pasta && true) await page.screenshot({ path: path.join(pasta, 'nexo-rfn-' + p.nodeId + '-1280x800-corrigido-erro.png') });
    await decidir(page, p.treino, true);
    await figura.evaluate(el => el.closest('.kitp-practice').scrollIntoView({ block: 'start' }));
    if (pasta) await page.screenshot({ path: path.join(pasta, 'nexo-rfn-' + p.nodeId + '-1280x800.png') });
    // Com todas as decisões tomadas (o estado mais alto da lista), tudo continua à vista.
    for (const [nome, alvo] of [['título', area.getByRole('heading', { name: p.title, exact: true })], ['figura', figura], ['botão de verificar', verificar]]) {
      assert.equal(await inteiroAVista(alvo), true, p.title + ': ' + nome + ' fora da área visível com as decisões tomadas');
    }
    if (pasta && true) await page.screenshot({ path: path.join(pasta, 'nexo-rfn-' + p.nodeId + '-1280x800.png') });
    await teclar(page, verificar);
    await area.getByText(total + ' de ' + total, { exact: true }).waitFor();
    assert.equal(await figura.locator('.kit-bench--ok').count(), total);
    process.stdout.write('1280×800 · ' + p.nodeId + ' ' + p.treino.mecanica + ': figura ' + Math.round(caixaFigura.height) + ' px, até o botão ' + Math.round(caixaBotao.y + caixaBotao.height - topo) + ' px; errada 0/' + total + ', certa ' + total + '/' + total + '\n');
  }
  assert.deepEqual(largo.erros, []);
  assert.deepEqual(largo.escritas, [], 'nenhuma gravação de estudo');
  await largo.context.close();

  // ---------- 390 × 844 (emulação): figura presa no topo ----------
  const estreito = await abrir({ width: 390, height: 844 });
  for (const p of RFN_PRACTICES) {
    const { page } = estreito;
    await tarefa(page).selectOption('revisao:rf-1-2:' + p.nodeId);
    const area = pratica(page);
    await area.getByRole('heading', { name: p.title, exact: true }).waitFor();
    await area.getByRole('button', { name: '2. Treinar e corrigir' }).click();
    const figura = area.locator('.kitp-bancada');
    const verificar = area.getByRole('button', { name: 'Verificar decisões' });
    await verificar.scrollIntoViewIfNeeded();
    const caixa = await figura.boundingBox();
    assert.ok(caixa.height <= 844 * 0.32 + 1, p.title + ': figura com ' + Math.round(caixa.height) + ' px em 390');
    assert.ok(caixa.y >= 0 && caixa.y + caixa.height <= 844, p.title + ': figura presa à vista enquanto se decide');
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true, 'sem rolagem lateral');
    if (pasta && true) {
      await decidir(page, p.treino, true);
      await area.locator('.kitp-ficha--botao').nth(2).scrollIntoViewIfNeeded();
      await page.screenshot({ path: path.join(pasta, 'nexo-rfn-' + p.nodeId + '-390.png') });
    }
    process.stdout.write('390×844 · ' + p.nodeId + ': figura presa, ' + Math.round(caixa.height) + ' px (' + Math.round(caixa.height / 8.44) + '% da janela)\n');
  }
  assert.deepEqual(estreito.erros, []);
  assert.deepEqual(estreito.escritas, []);
  await estreito.context.close();
  process.stdout.write('RF 1.2 · modelos pelo nome: rota real conferida.\n');
} finally {
  await browser.close();
}
