import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import console from 'node:console';
import { createRequire } from 'node:module';
import { mkdir } from 'node:fs/promises';
import { join } from 'node:path';
import { URL } from 'node:url';
import process from 'node:process';
import { TI52_ACTIVITIES } from '../../src/lib/nexo/ti52-workbench.js';

const { chromium } = createRequire(import.meta.url)(process.env.NEXO_PLAYWRIGHT || 'playwright');
const origin = 'http://127.0.0.1:' + (process.env.NEXO_TEST_PORT || '4265');
const captures = process.env.NEXO_CAPTURE_DIR;
if (captures) await mkdir(captures, { recursive: true });
const fixtures = {
  edital: [{ id: 'ti-5-2', materia: 'Tecnologia da Informação e Dados', sigla: 'ti', num: '5.2', titulo: 'Aprendizado supervisionado, não supervisionado e por reforço' }],
  questoes: [{ id: 'fixture-ti52', topico: 'ti-5-2', enunciado: 'Questão fictícia de inicialização.', gabarito: 'C' }],
};
const browser = await chromium.launch({ executablePath: process.env.NEXO_CHROMIUM, headless: true, args: ['--disable-background-networking'] });
const exact = name => ({ name, exact: true });

async function run(width) {
  const touch = width < 500;
  const context = await browser.newContext({ viewport: { width, height: 850 }, hasTouch: touch, serviceWorkers: 'block', reducedMotion: 'reduce' });
  const writes = [], errors = [];
  try {
    await context.route('**/*', route => {
      const request = route.request();
      const url = new URL(request.url());
      if (url.origin !== origin) return route.abort();
      const json = value => route.fulfill({ status: 200, json: value });
      const handler = url.pathname.startsWith('/_serverFn/')
        ? Buffer.from(url.pathname.slice('/_serverFn/'.length), 'base64url').toString() : '';
      if (request.method() !== 'GET') {
        if (!url.pathname.endsWith('/analytics/track/batch') && !handler.includes('saveStudyClockRecords_')) writes.push(url.pathname);
        return route.abort();
      }
      if (handler.includes('canOpenAccountPilot_')) return json({ result: true });
      if (url.pathname.endsWith('/entities/User/me') || url.pathname.endsWith('/auth/me')) return json({ id: 'ti52-fixture', email: 'test@example.invalid', role: 'admin' });
      if (url.pathname.endsWith('/entities/ClaudeDocument')) {
        const { collection } = JSON.parse(url.searchParams.get('q') || '{}');
        return json((fixtures[collection] || []).map(row => ({ legacy_id: row.id, payload_json: JSON.stringify(row) })));
      }
      if (/\/api\/(apps|app-logs)\/|\/_serverFn\//.test(url.pathname)) return route.abort();
      return route.continue();
    });
    await context.addInitScript(() => globalThis.localStorage.setItem('base44_access_token', 'ti52-fixture-only'));
    const page = await context.newPage();
    page.on('pageerror', error => errors.push(error.message));
    page.setDefaultTimeout(20000);
    const click = async target => {
      if (!touch) return target.press('Enter');
      await target.evaluate(el => el.scrollIntoView({ block: 'center', inline: 'nearest' }));
      return target.tap();
    };
    await page.goto(origin + '/estudo', { waitUntil: 'domcontentloaded' });
    await click(page.getByRole('tab', exact('Materiais e revisão')));
    await click(page.getByRole('button', { name: /^Tópico do edital/ }));
    const picker = page.getByRole('dialog', exact('Selecionar tópico do edital'));
    await picker.getByRole('combobox').fill('5.2');
    await click(picker.locator('[role="option"][data-topic-id="ti-5-2"]'));
    await click(page.getByRole('button', exact('Prática visual NEXO')));
    const studio = page.getByRole('dialog', { name: /^O Arquiteto/ });
    const tasks = studio.getByRole('combobox', exact('Tarefa de estudo'));
    await tasks.locator('option').first().waitFor({ state: 'attached' });
    assert.deepEqual(await tasks.locator('option').evaluateAll(options => options.map(option => option.value)),
      Object.keys(TI52_ACTIVITIES).map(id => 'revisao:ti-5-2:' + id));
    const bench = studio.getByRole('region', exact('Bancada de aprendizado'));
    const demo = bench.locator('[data-ti52-model]');
    const mainButton = name => bench.getByRole('button', exact(name)).and(bench.locator('button:not([data-ti52-model] button)'));
    const comparison = bench.getByRole('status', exact('Efeito nesta bancada'));
    const explore = () => click(bench.getByRole('button', exact('Exploração livre')));
    const train = () => click(bench.getByRole('button', exact('Treino de avaliação')));
    const use = name => click(mainButton(name));
    const data = () => bench.locator('.ti52-readout').last().innerText();
    const assertVisibleAtChange = async control => {
      const [box, effect] = await Promise.all([control.boundingBox(), comparison.boundingBox()]);
      assert.ok(box && effect && effect.y < 850 && effect.y + effect.height > box.y && effect.x + effect.width <= width + 1,
        'O efeito não ficou visível junto ao controle a ' + width + ' px. ' + JSON.stringify({ box, effect }));
    };
    const toggleLive = async (before, after) => {
      const control = mainButton(before);
      await control.evaluate(el => el.scrollIntoView({ block: 'center', inline: 'nearest' }));
      await click(control);
      await assertVisibleAtChange(mainButton(after));
    };
    for (const [index, [id, item]] of Object.entries(TI52_ACTIVITIES).entries()) {
      if (touch) await tasks.selectOption('revisao:ti-5-2:' + id);
      else if (index) await tasks.press('ArrowDown');
      await bench.getByRole('heading', exact(item.title)).waitFor();
      assert.equal(await demo.evaluate(el => el.open), true);
      const demoEffect = demo.getByRole('status');
      const beforeText = await demoEffect.textContent();
      await click(demo.getByRole('button'));
      assert.notEqual(await demoEffect.textContent(), beforeText);
      assert.equal(await comparison.count(), 0);
      await click(demo.locator('summary'));
      assert.equal(await demo.evaluate(el => el.open), false);
      const variant = item.mode === 'compare' ? 'labeled' : item.mode;
      if (variant === 'labeled') {
        const evidence = bench.getByRole('group', exact('Exemplos que sustentam a previsão'));
        const submit = mainButton('Passar P pelo leitor');
        await use('Bandeja azul');
        assert.ok(await submit.isDisabled());
        await click(evidence.getByRole('button', exact('B')));
        await click(submit);
        assert.match(await data(), /previsão foi diferente.*Primeira tentativa.*a rever/);
        await use('Bandeja âmbar');
        await click(evidence.getByRole('button', exact('C')));
        assert.equal(await comparison.count(), 0);
        await click(submit);
        assert.match(await data(), /previsão bateu.*Nova tentativa.*a rever/);
        await expectText(comparison, /Bandeja âmbar/);
        await explore();
        await toggleLive('Retirar alvo da peça C', 'Repor alvo da peça C');
        await expectText(comparison, /Bandeja âmbar.*Bandeja azul.*A saída mudou/);
        if (captures && width === 390 && id === 'r2.1') await comparison.screenshot({ path: join(captures, 'TI52-alvos-antes-depois.png') });
        await train();
        assert.equal(await comparison.count(), 0);
        await use('Bandeja azul');
        await click(evidence.getByRole('button', exact('B')));
        await click(submit);
        assert.match(await data(), /Primeira tentativa.*correta/);
        if (id === 'r2.1') {
          await explore();
          await use('Valor numérico');
          await use('Repor alvo da peça C');
          await use('Retirar alvo da peça C');
          await expectText(comparison, /27 unidades.*26 unidades.*A saída mudou.*evidência mudou/);
          await bench.getByRole('slider', exact('Posição da peça P')).press('Home');
          await use('Repor alvo da peça C');
          await expectText(comparison, /16 unidades.*16 unidades.*A saída ficou igual/);
        }
      } else if (variant === 'groups') {
        if (item.projection) {
          await use('A e B seguem separados');
          await use('Alturas de A e B diferem por 6');
          assert.equal(await comparison.filter({ visible: true }).count(), 0);
          await use('Conferir previsão de A e B');
          assert.match(await data(), /previsão foi diferente.*a rever/);
          await use('A e B se ligam');
          await use('Larguras de A e B diferem por 2');
          await use('Conferir previsão de A e B');
          assert.match(await data(), /previsão bateu.*Nova tentativa.*a rever/);
          const visibleEffect = comparison.filter({ visible: true });
          await expectText(visibleEffect, /A · B · C.*A \+ B · C/s);
          if (captures && width === 390) await visibleEffect.screenshot({ path: join(captures, 'TI52-projecao-avaliacao.png') });
          await explore();
          await toggleLive('Olhar só a largura', 'Repor altura');
          await expectText(comparison.filter({ visible: true }), /Os grupos ficaram iguais/);
          await use('Repor altura');
          await bench.getByRole('slider', exact('Distância para ligar peças')).press('ArrowRight');
          await use('Olhar só a largura');
          await expectText(comparison.filter({ visible: true }), /A \+ B · C \+ D · E.*A \+ B \+ C \+ D \+ E/s);
          if (captures && width === 390) await comparison.filter({ visible: true }).screenshot({ path: join(captures, 'TI52-projecao-distancia-3.png') });
          await train();
          assert.match(await data(), /previsão bateu.*Nova tentativa.*a rever/);
          console.log(width + ' px · r3.2 · limiar, projeção, primeira tentativa e repetição verificados');
          continue;
        }
        const outlier = bench.getByRole('group', exact('Peça que deve ficar isolada'));
        const count = bench.getByRole('spinbutton', exact('Quantidade prevista de grupos'));
        await click(outlier.getByRole('button', exact('A')));
        await count.fill('2');
        assert.equal(await comparison.count(), 0);
        await use('Agrupar pelas medidas');
        assert.match(await data(), /previsão foi diferente.*a rever/);
        await click(outlier.getByRole('button', exact('E')));
        await count.fill('3');
        await use('Agrupar pelas medidas');
        assert.match(await data(), /previsão bateu.*Nova tentativa.*a rever/);
        await explore();
        await toggleLive('Olhar só a largura', 'Repor altura');
        await expectText(comparison, /Os grupos ficaram iguais/);
        await bench.getByRole('slider', exact('Distância para ligar peças')).press('ArrowRight');
        await expectText(comparison, /Mudaram de grupo/);
        if (captures && width === 390 && id === 'r3.2') await comparison.screenshot({ path: join(captures, 'TI52-medidas-antes-depois.png') });
        await train();
        assert.equal(await comparison.count(), 0);
        await click(outlier.getByRole('button', exact('Nenhuma')));
        await count.fill('1');
        await use('Agrupar pelas medidas');
        assert.match(await data(), /Primeira tentativa.*correta/);
      } else {
        const exercise = async () => {
          for (const route of ['Atalho', 'Rampa']) {
            await use('Testar ' + route);
            await use('Avançar uma etapa');
            await use('Avançar uma etapa');
          }
        };
        await exercise();
        assert.equal(await comparison.count(), 0);
        await use('Escolher Atalho');
        const field = bench.getByRole('spinbutton', exact('Saldo previsto da rota escolhida'));
        await field.fill('1');
        await use('Confirmar rota e saldo');
        assert.match(await data(), /previsão foi diferente.*a rever/);
        await use('Escolher Rampa');
        await field.fill(item.robot ? '6' : '5');
        await use('Confirmar rota e saldo');
        assert.match(await data(), /previsão bateu.*Nova tentativa.*a rever/);
        await explore();
        await toggleLive('Trocar a perda final por bônus', 'Restaurar perda ao fim do primeiro caminho');
        await expectText(comparison, /Rampa tem maior saldo.*Atalho tem maior saldo.*A rota indicada mudou/);
        if (captures && width === 390 && id === 'r4.1') await comparison.screenshot({ path: join(captures, 'TI52-recompensas-antes-depois.png') });
        await train();
        assert.equal(await comparison.count(), 0);
        await exercise();
        await use('Escolher Atalho');
        await field.fill(item.robot ? '7' : '8');
        await use('Confirmar rota e saldo');
        assert.match(await data(), /Primeira tentativa.*correta/);
      }
      if (item.mode === 'compare') {
        await use('Medidas sem etiquetas');
        await explore();
        assert.equal(await comparison.count(), 1);
        await use('Recompensas da trajetória');
        assert.equal(await comparison.count(), 1);
      }
      assert.ok(await bench.evaluate(el => el.scrollWidth <= el.clientWidth + 1));
      console.log(width + ' px · ' + id + ' · modelo, decisão, feedback, repetição e efeito verificados');
    }
    await click(studio.getByRole('button', exact('Ver treino anterior')));
    await studio.getByRole('region', exact('Guia de exploração')).waitFor();
    await click(studio.getByRole('button', exact('Voltar à bancada')));
    await bench.waitFor();
    assert.deepEqual(errors, []);
    assert.deepEqual(writes, []);
    const storage = await page.evaluate(() => [globalThis.localStorage, globalThis.sessionStorage]
      .flatMap(store => Object.keys(store)).filter(key => /ti52.*(?:attempt|judgment|score)/i.test(key)));
    assert.deepEqual(storage, []);
  } finally { await context.close(); }
}

async function expectText(locator, pattern) {
  assert.match((await locator.innerText()).replace(/\s+/g, ' '), pattern);
}

try {
  for (const width of process.env.NEXO_VIEWPORT ? [Number(process.env.NEXO_VIEWPORT)] : [390, 1360]) await run(width);
} finally { await browser.close(); }
