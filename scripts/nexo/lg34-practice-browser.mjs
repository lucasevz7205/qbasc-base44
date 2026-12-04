// Confere a rota real das práticas do LG 3.4 (Tutor → Laboratório Visual → LG 3.4) com dados de
// teste: conta fictícia, nenhuma escrita (só GET passa). Percorre exemplo, trajetória errada e
// trajetória certa das seis práticas, por clique e por teclado, em 1280 × 800 e em 390 × 844
// (emulação de viewport, não aparelho real). `NEXO_SHOTS=<pasta>` grava as capturas da prática.
import console from 'node:console';
import { URL } from 'node:url';
import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import { createRequire } from 'node:module';
import path from 'node:path';
import process from 'node:process';
import { LG34_PRACTICES, casosDoTreino } from '../../src/lib/nexo/lg34-practices.js';
import { parseTexto } from '../../src/lib/nexo/anatomy/lg34-folha.mjs';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.NEXO_PLAYWRIGHT || 'playwright');
const browser = await chromium.launch({
  ...(process.env.NEXO_CHROMIUM ? { executablePath: process.env.NEXO_CHROMIUM } : { channel: 'msedge' }),
  headless: true,
  args: ['--disable-background-networking'],
});
const origin = 'http://127.0.0.1:' + (process.env.NEXO_TEST_PORT || '4193');
const shots = process.env.NEXO_SHOTS;
const admin = { id: 'lg-qa-ficticio', full_name: 'Teste Fictício', email: 'qa@example.invalid', role: 'admin' };
const rows = {
  edital: [{ id: 'lg-3-4', materia: 'Linguística', sigla: 'lg', num: '3.4', titulo: 'Relações coesivas: referência, substituição, elipse, repetição' }],
  questoes: [{ id: 'fixture-lg', cap: 'lg-3-4', enunciado: 'Item fictício.', gabarito: 'C' }],
};

const gabarito = caso => caso.decisoes.map(d => [d, d.tipo === 'ligar' ? d.expected : d.expected]);
const errada = caso => caso.decisoes.map(d => {
  if (d.tipo === 'forma') return [d, d.options.find(o => o.value !== d.expected).value];
  return [d, [parseTexto(caso.texto).find(s => s.tipo === 'alvo' && !d.expected.includes(s.id)).id]];
});

async function conferir(width, height) {
  const context = await browser.newContext({ viewport: { width, height }, serviceWorkers: 'block' });
  await context.route('**/*', async route => {
    const req = route.request();
    const url = new URL(req.url());
    if (url.origin !== origin || req.method() !== 'GET') return route.abort();
    if (url.pathname.startsWith('/_serverFn/')) {
      const handler = Buffer.from(url.pathname.slice('/_serverFn/'.length), 'base64url').toString('utf8');
      // No servidor de desenvolvimento o id traz o nome da função; no build ele é um hash, e
      // `NEXO_BUILD=1` libera a consulta de acesso (única função GET da tela) com o dado fictício.
      if (handler.includes('canOpenAccountPilot_') || process.env.NEXO_BUILD) return route.fulfill({ status: 200, json: { result: true } });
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
  await context.addInitScript(() => globalThis.localStorage.setItem('base44_access_token', 'lg-qa-only'));
  const page = await context.newPage();
  page.setDefaultTimeout(20000);
  const errors = [];
  page.on('pageerror', error => errors.push(error.message));

  await page.goto(origin + '/tutor', { waitUntil: 'domcontentloaded' });
  await page.getByRole('tab', { name: 'Laboratório Visual' }).click();
  const tasks = page.getByRole('combobox', { name: 'Tarefa de estudo', exact: true });
  await tasks.waitFor();
  if (!(await tasks.locator('option').evaluateAll(options => options.some(row => row.value === 'revisao:lg-3-4:r1')))) {
    await page.getByRole('button', { name: /^Matéria e assunto/ }).click();
    const chooser = page.getByRole('dialog', { name: 'Selecionar matéria e assunto' });
    await chooser.getByRole('combobox').fill('lg 3.4');
    await chooser.locator('[role="option"][data-topic-id="lg-3-4"]').click();
  }

  const pratica = page.locator('.lg34-practice');
  const folha = pratica.locator('.lg34-folha');
  const botao = name => pratica.getByRole('button', { name, exact: true });
  const foto = async nome => {
    if (!shots) return;
    await pratica.evaluate(el => el.scrollIntoView({ block: 'start' }));
    await page.screenshot({ path: path.join(shots, nome + '-' + width + 'x' + height + '.png') });
  };
  // Figura condensada: folha e botão de verificar na mesma tela, sem rolar.
  const mesmaTela = async (alvo, rotulo) => {
    await pratica.evaluate(el => el.scrollIntoView({ block: 'start' }));
    const figura = await pratica.locator('.lg34-figura').boundingBox();
    const comando = await alvo.boundingBox();
    if (width >= 1000) {
      assert.ok(figura.height <= height * 0.44 + 12, 'figura alta demais: ' + figura.height);
      assert.ok(comando.x >= figura.x + figura.width, 'comandos não estão à direita da figura');
      assert.ok(Math.max(figura.y + figura.height, comando.y + comando.height) - Math.min(figura.y, comando.y) <= height, 'figura e botão não cabem juntos');
    } else {
      assert.ok(figura.height <= height * 0.32 + 12, 'figura alta demais: ' + figura.height);
      await alvo.scrollIntoViewIfNeeded();
      const presa = await pratica.locator('.lg34-figura').boundingBox();
      const depois = await alvo.boundingBox();
      if (shots) await page.screenshot({ path: path.join(shots, 'lg34-r1-rolado-' + rotulo + '-' + width + 'x' + height + '.png') });
      assert.ok(presa.y >= -1 && presa.y + presa.height <= depois.y + 1 && depois.y + depois.height <= height, 'folha e comando não ficaram juntos na tela: ' + JSON.stringify([presa, depois]));
    }
  };
  const responder = async (decisoes, teclado) => {
    for (const [d, valor] of decisoes) {
      if (d.tipo === 'forma') {
        const opcao = pratica.getByRole('group', { name: d.label, exact: true }).getByRole('button', { name: d.options.find(o => o.value === valor).label, exact: true });
        if (teclado) { await opcao.focus(); await page.keyboard.press('Enter'); } else await opcao.click();
        continue;
      }
      const marcar = pratica.locator('.lg34-marcar').nth(d.numero);
      if (teclado) { await marcar.focus(); await page.keyboard.press('Enter'); } else await marcar.click();
      for (const alvo of valor) {
        const trecho = folha.locator('button[data-seg="' + alvo + '"]');
        if (teclado) { await trecho.focus(); await page.keyboard.press('Enter'); } else await trecho.click();
      }
    }
  };
  const numerar = decisoes => { let n = 0; return decisoes.map(([d, v]) => [{ ...d, numero: d.tipo === 'ligar' ? n++ : -1 }, v]); };

  for (const dados of LG34_PRACTICES) {
    await tasks.selectOption('revisao:lg-3-4:' + dados.nodeId);
    await pratica.getByRole('heading', { name: dados.title, exact: true }).waitFor();
    assert.equal(await pratica.getByRole('radio').count(), 0, 'sem múltipla escolha');

    // Explorar: exemplo resolvido, passo a passo, por teclado; o resumo só no fim.
    await pratica.getByText('Exemplo resolvido.').waitFor();
    assert.equal(await pratica.getByText('Resumo:').count(), 0);
    if (dados.nodeId === 'r1') { await mesmaTela(botao('Próximo passo'), 'explorar'); await foto('lg34-r1-explorar'); }
    for (let n = 1; n < dados.exemplo.passos.length; n += 1) {
      await botao('Próximo passo').focus();
      await page.keyboard.press('Enter');
      await pratica.getByText(dados.exemplo.passos[n].efeito, { exact: true }).waitFor();
    }
    await pratica.getByText('Resumo:').waitFor();
    await botao('Passo anterior').click();
    assert.equal(await pratica.getByText('Resumo:').count(), 0);

    // Treinar: caso inédito, sem gabarito antecipado.
    await botao('2. Treinar e corrigir').click();
    const [caso] = casosDoTreino(dados);
    await pratica.getByText(caso.caso, { exact: false }).waitFor();
    assert.equal(await folha.locator('[data-seg].is-ok, [data-seg].is-erro, .lg34-fio.is-ok, .lg34-fio.is-erro').count(), 0, 'nada conferido antes de verificar');
    assert.equal(await folha.locator('.lg34-fio').count(), 0, 'folha sem fios antes de decidir');
    await botao('Verificar decisões').click();
    await pratica.getByText(/Falta decidir/).waitFor();
    assert.equal(await pratica.locator('.lg34-item').count(), 0);

    // Trajetória errada, por clique.
    await responder(numerar(errada(caso)), false);
    if (dados.nodeId === 'r1') { await mesmaTela(botao('Verificar decisões'), 'treinar'); await foto('lg34-r1-treinar'); }
    assert.equal(await folha.locator('[data-seg].is-ok, [data-seg].is-erro, .lg34-fio.is-ok, .lg34-fio.is-erro').count(), 0);
    await botao('Verificar decisões').click();
    await pratica.getByText('0 de ' + caso.decisoes.length, { exact: true }).waitFor();
    assert.equal(await pratica.locator('.lg34-item.is-erro').count(), caso.decisoes.length);
    assert.equal(await pratica.getByText('Gabarito:').count(), caso.decisoes.length);
    assert.equal(await pratica.locator('.lg34-item.is-erro .lg34-icone').first().textContent(), '✕');
    if (dados.nodeId === 'r1') await foto('lg34-r1-correcao-erro');

    // Trajetória certa, por teclado.
    await botao('Recomeçar o caso').click();
    assert.equal(await pratica.locator('.lg34-item').count(), 0);
    await responder(numerar(gabarito(caso)), true);
    await botao('Verificar decisões').focus();
    await page.keyboard.press('Enter');
    await pratica.getByText(caso.decisoes.length + ' de ' + caso.decisoes.length, { exact: true }).waitFor();
    assert.equal(await pratica.locator('.lg34-item.is-ok').count(), caso.decisoes.length);
    assert.equal(await pratica.getByText('Gabarito:').count(), 0);
    if (dados.nodeId === 'r1') await foto('lg34-r1-correcao-acerto');

    // Variante para a retomada: outro texto, de novo sem correção à vista.
    await botao('Outro caso').click();
    await pratica.getByText(casosDoTreino(dados)[1].caso, { exact: false }).waitFor();
    assert.equal(await pratica.locator('.lg34-item').count(), 0);
    assert.equal(await page.locator('body').evaluate(body => body.scrollWidth <= body.clientWidth), true, 'sem rolagem horizontal');
    console.log(width + 'px', dados.nodeId, 'exemplo, erro, acerto e variante conferidos');
  }
  assert.deepEqual(errors, []);
  await context.close();
}

try {
  await conferir(1280, 800);
  await conferir(390, 844);
} finally {
  await browser.close();
}
