// Confere a rota real das práticas do LG 3.5: /tutor → Laboratório Visual → Linguística 3.5.
// Percorre todos os exemplos resolvidos e todos os casos de treino de cada Tópico.
// Conta fictícia, gravações bloqueadas. Uso (servidor em NEXO_TEST_PORT, padrão 4179):
//   NEXO_PLAYWRIGHT=<playwright> NEXO_CHROMIUM=<chrome> node scripts/nexo/lg35-practice-browser.mjs [pasta-das-capturas]
/* global window, document */
import { Buffer } from 'node:buffer';
import { URL } from 'node:url';
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import path from 'node:path';
import process from 'node:process';
import { LG35_PRACTICES } from '../../src/lib/nexo/lg35-practices.js';
import { destinosDo, exemplosDa, treinosDa } from '../../src/lib/nexo/kit-practice-engine.js';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.NEXO_PLAYWRIGHT || 'playwright');
const origin = 'http://127.0.0.1:' + (process.env.NEXO_TEST_PORT || '4179');
const pasta = process.argv[2];
const executablePath = process.env.NEXO_CHROMIUM;
const browser = await chromium.launch({ ...(executablePath ? { executablePath } : { channel: 'msedge' }), args: ['--disable-background-networking'] });
const admin = { id: 'nexo-ficticio', full_name: 'Pessoa Fictícia', email: 'piloto@example.invalid', role: 'admin' };
const rows = {
  edital: [{ id: 'lg-3-5', ordem: 35, titulo: 'Grupos vocálicos e estrutura e formação de palavras', materia: 'Linguística', sigla: 'LG', num: "3.5", materiaOrdem: 2 }],
  questoes: [{ id: 'fixture-item', cap: 'lg-3-5', enunciado: 'Item fictício de inicialização.', gabarito: 'C' }],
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
  await picker.getByRole('combobox').fill('lg 3 5');
  await picker.locator('[role="option"][data-topic-id="lg-3-5"]').click();
  return { context, page, erros, escritas };
}

const tarefa = page => page.getByRole('combobox', { name: /^(Tarefa de estudo|Tópico de Português 2)$/, exact: true });
const pratica = page => page.locator('.lg35-practice');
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
  for (const [n, item] of modelo.itens.entries()) {
    const errado = modelo.mecanica === 'associar' ? modelo.itens[(n + 1) % modelo.itens.length].expected : destinos.find(d => d.value !== item.expected).value;
    const destino = destinos.find(d => d.value === (certo ? item.expected : errado));
    if (modelo.mecanica === 'comparar') {
      const linha = area.locator('.kitp-comparar li').filter({ hasText: item.label });
      await teclar(page, linha.getByRole('button', { name: new RegExp(destino.label) }));
    } else {
      await teclar(page, area.locator('.kitp-ficha--botao').filter({ has: page.getByText(item.label, { exact: true }) }));
      await teclar(page, area.getByRole('group', { name: modelo.mecanica === 'associar' ? 'Nomes' : 'Bandejas' }).getByRole('button', { name: new RegExp('^' + destino.label + ',') }));
    }
  }
}

try {
  // ---------- 1280 × 800: trajetórias de todas as práticas ----------
  const largo = await abrir({ width: 1280, height: 800 });
  for (const p of LG35_PRACTICES) {
    const { page } = largo;
    await tarefa(page).selectOption('revisao:lg-3-5:' + p.nodeId);
    const area = pratica(page);
    await area.getByRole('heading', { name: p.title, exact: true }).waitFor();
    assert.equal(await area.getByRole('radio').count(), 0, 'sem múltipla escolha');
    // Explorar: cada exemplo, avançando e voltando pelo teclado; a explicação fica ao lado da figura.
    for (const [k, exemplo] of exemplosDa(p).entries()) {
      if (k > 0) await teclar(page, area.getByRole('group', { name: 'Exemplos resolvidos' }).getByRole('button', { name: 'Exemplo ' + (k + 1), exact: true }));
      await area.getByText(exemplo.caso).waitFor();
      for (let n = 1; n < exemplo.passos.length; n += 1) await teclar(page, area.getByRole('button', { name: 'Próximo passo' }));
      await area.getByText(exemplo.resumo).waitFor();
      await teclar(page, area.getByRole('button', { name: 'Passo anterior' }));
      await area.getByText(exemplo.passos.at(-2).porque).waitFor();
      const fig = area.locator('.kitp-bancada');
      await fig.evaluate(el => el.closest('.kitp-practice').scrollIntoView({ block: 'start' }));
      const cx = await fig.boundingBox();
      assert.ok(cx.height <= 800 * 0.44 + 1, p.title + ' exemplo ' + (k + 1) + ': figura com ' + Math.round(cx.height) + ' px');
      for (const [nome, alvo] of [['figura', fig], ['próximo passo', area.getByRole('button', { name: 'Próximo passo' })]]) {
        const aVista = await inteiroAVista(alvo);
        if (!aVista && pasta) await page.screenshot({ path: path.join(pasta, 'falha-' + p.nodeId + '-exemplo' + (k + 1) + '.png') });
        assert.equal(aVista, true, p.title + ' exemplo ' + (k + 1) + ': ' + nome + ' fora da área visível em 1280 × 800');
      }
      if (pasta && k > 0) await page.screenshot({ path: path.join(pasta, 'nexo-lg35-' + p.nodeId + '-exemplo' + (k + 1) + '-1280x800.png') });
      process.stdout.write('1280×800 · ' + p.nodeId + ' exemplo ' + (k + 1) + ': figura ' + Math.round(cx.height) + ' px\n');
    }
    // Treinar: cada caso, sem gabarito antes de conferir.
    await teclar(page, area.getByRole('button', { name: '2. Treinar e corrigir' }));
    for (const [k, treino] of treinosDa(p).entries()) {
    if (k > 0) await teclar(page, area.getByRole('group', { name: 'Casos de treino' }).getByRole('button', { name: 'Caso ' + (k + 1), exact: true }));
    await area.getByText(treino.caso).waitFor();
    if (k > 0) assert.equal(await page.evaluate(() => document.activeElement?.textContent), 'Caso ' + (k + 1), p.title + ': o foco fica no seletor de casos');
    const rotuloCaso = p.nodeId + (k > 0 ? '-caso' + (k + 1) : '');
    const figura = area.locator('.kitp-bancada');
    assert.doesNotMatch(await figura.innerHTML(), /lg35-(ok|erro)"|data-estado="(certa|errada)"|Certo: |Errado: /, p.title + ': gabarito antes de conferir');
    const verificar = area.getByRole('button', { name: 'Verificar decisões' });
    if (treino.mecanica !== 'ordenar') {
      await teclar(page, verificar);
      await area.getByText('Tome todas as decisões antes de verificar.').waitFor();
    }
    // Figura e comandos na mesma tela, sem rolar.
    await figura.evaluate(el => el.closest('.kitp-practice').scrollIntoView({ block: 'start' }));
    const caixaFigura = await figura.boundingBox();
    const caixaBotao = await verificar.boundingBox();
    const topo = (await area.boundingBox()).y;
    assert.ok(caixaFigura.height <= 800 * 0.44 + 1, p.title + ': figura com ' + Math.round(caixaFigura.height) + ' px');
    assert.ok(caixaBotao.y + caixaBotao.height - topo <= 800, p.title + ': a prática inteira até o botão tem ' + Math.round(caixaBotao.y + caixaBotao.height - topo) + ' px');
    for (const [nome, alvo] of [['título', area.getByRole('heading', { name: p.title, exact: true })], ['figura', figura], ['botão de verificar', verificar]]) {
      const aVista = await inteiroAVista(alvo);
      if (!aVista && pasta) await page.screenshot({ path: path.join(pasta, 'falha-' + rotuloCaso + '.png') });
      assert.equal(aVista, true, p.title + ' (' + rotuloCaso + '): ' + nome + ' fora da área visível do estúdio em 1280 × 800');
    }
    assert.ok(caixaBotao.x >= caixaFigura.x + caixaFigura.width - 1, p.title + ': comandos à direita da figura');
    // Trajetória errada, depois certa.
    await decidir(page, treino, false);
    await teclar(page, verificar);
    const total = (treino.itens ?? treino.etapas).length;
    await area.getByText('0 de ' + total, { exact: true }).waitFor();
    assert.equal(await area.locator('.kitp-item.is-erro').count(), total);
    assert.equal(await figura.locator('.lg35-erro').count(), total);
    await area.getByText('Gabarito:').first().waitFor();
    if (pasta && p.nodeId === 'r3' && k === 0) await page.screenshot({ path: path.join(pasta, 'nexo-lg35-r3-1280x800-corrigido-erro.png') });
    await decidir(page, treino, true);
    await figura.evaluate(el => el.closest('.kitp-practice').scrollIntoView({ block: 'start' }));
    if (pasta) await page.screenshot({ path: path.join(pasta, 'nexo-lg35-' + rotuloCaso + '-1280x800.png') });
    const depois = await verificar.boundingBox();
    process.stdout.write('  decidido: até o botão ' + Math.round(depois.y + depois.height - (await area.boundingBox()).y) + ' px\n');
    // Com todas as decisões tomadas (o estado mais alto da lista), tudo continua à vista.
    for (const [nome, alvo] of [['título', area.getByRole('heading', { name: p.title, exact: true })], ['figura', figura], ['botão de verificar', verificar]]) {
      assert.equal(await inteiroAVista(alvo), true, p.title + ': ' + nome + ' fora da área visível com as decisões tomadas');
    }
    await teclar(page, verificar);
    await area.getByText(total + ' de ' + total, { exact: true }).waitFor();
    assert.equal(await figura.locator('.lg35-ok').count(), total);
    process.stdout.write('1280×800 · ' + rotuloCaso + ' ' + treino.mecanica + ': figura ' + Math.round(caixaFigura.height) + ' px, até o botão ' + Math.round(caixaBotao.y + caixaBotao.height - topo) + ' px; errada 0/' + total + ', certa ' + total + '/' + total + '\n');
    }
  }
  assert.deepEqual(largo.erros, []);
  assert.deepEqual(largo.escritas, [], 'nenhuma gravação de estudo');
  await largo.context.close();

  // ---------- 390 × 844 (emulação): figura presa no topo ----------
  const estreito = await abrir({ width: 390, height: 844 });
  for (const p of LG35_PRACTICES) {
    const { page } = estreito;
    await tarefa(page).selectOption('revisao:lg-3-5:' + p.nodeId);
    const area = pratica(page);
    await area.getByRole('heading', { name: p.title, exact: true }).waitFor();
    await area.getByRole('button', { name: '2. Treinar e corrigir' }).click();
    for (const [k, treino] of treinosDa(p).entries()) {
    if (k > 0) await area.getByRole('group', { name: 'Casos de treino' }).getByRole('button', { name: 'Caso ' + (k + 1), exact: true }).click();
    await area.getByText(treino.caso).waitFor();
    const figura = area.locator('.kitp-bancada');
    const verificar = area.getByRole('button', { name: 'Verificar decisões' });
    await verificar.scrollIntoViewIfNeeded();
    const caixa = await figura.boundingBox();
    assert.ok(caixa.height <= 844 * 0.32 + 1, p.title + ': figura com ' + Math.round(caixa.height) + ' px em 390');
    assert.ok(caixa.y >= 0 && caixa.y + caixa.height <= 844, p.title + ': figura presa à vista enquanto se decide');
    assert.equal(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth), true, 'sem rolagem lateral');
    if (pasta && (p.nodeId === 'r3' || k > 0)) {
      await decidir(page, treino, true);
      // Fichas de associar só existem no r3; nos outros casos a captura vai até o botão de verificar.
      if (treino.mecanica === 'associar') await area.locator('.kitp-ficha--botao').nth(2).scrollIntoViewIfNeeded();
      else await verificar.scrollIntoViewIfNeeded();
      await page.screenshot({ path: path.join(pasta, 'nexo-lg35-' + p.nodeId + (k > 0 ? '-caso' + (k + 1) : '') + '-390.png') });
    }
    process.stdout.write('390×844 · ' + p.nodeId + ' caso ' + (k + 1) + ': figura presa, ' + Math.round(caixa.height) + ' px (' + Math.round(caixa.height / 8.44) + '% da janela)\n');
    }
  }
  assert.deepEqual(estreito.erros, []);
  assert.deepEqual(estreito.escritas, []);
  await estreito.context.close();
  process.stdout.write('LG 3.5: rota real conferida.\n');
} finally {
  await browser.close();
}
