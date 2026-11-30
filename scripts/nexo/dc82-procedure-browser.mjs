/* global document, localStorage */
import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import { mkdir } from 'node:fs/promises';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import process from 'node:process';
import { URL } from 'node:url';
import { DC82_ACTIVITIES, DC82_TOPIC } from '../../src/lib/nexo/dc82-procedures.js';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.NEXO_PLAYWRIGHT || 'playwright');
const browser = await chromium.launch({
  ...(process.env.NEXO_CHROMIUM ? { executablePath: process.env.NEXO_CHROMIUM } : { channel: 'msedge' }),
  headless: true, args: ['--disable-background-networking', '--disable-gpu'],
});
const origin = 'http://127.0.0.1:' + (process.env.NEXO_TEST_PORT || '4222');
const captureDir = process.env.NEXO_CAPTURE_DIR;
if (captureDir) await mkdir(captureDir, { recursive: true });
const missing = process.env.NEXO_DC82_MAP === 'missing';
const unmapped = process.env.NEXO_DC82_MAP === 'unmapped';
const admin = { id: 'dc82-anatomy-fixture', full_name: 'Conta fictícia', email: 'dc82@example.invalid', role: 'admin' };
const records = {
  edital: [{ id: DC82_TOPIC, materia: 'Direito Constitucional', sigla: 'dc', num: '8.2', titulo: 'Regimento Comum · Sessões solenes e matérias legislativas' }],
  questoes: [{ id: 'dc82-only-fixture', cap: DC82_TOPIC, enunciado: 'Item fictício de teste.', gabarito: 'C' }],
};
const stored = process.env.NEXO_DC82_MAP === 'stored';
const labEntry = stored || missing || unmapped;
const beforeFix = process.env.NEXO_DC82_EXPECT_BLOCKED === '1';
if (labEntry) {
  records.edital.push({ id: 'dc-7-1', materia: 'Direito Constitucional', sigla: 'dc', num: '7.1', titulo: 'RICD: disposições preliminares e órgãos da Câmara' });
  records.edital.push({ id: 'rf-1-2', materia: 'Reconhecimento de Fala', sigla: 'rf', num: '1.2', titulo: 'Modelos de fala end-to-end' });
}
if (stored) {
  records.revisao = [{ id: DC82_TOPIC + '.mapa', topico: DC82_TOPIC, root: {
    titulo: 'Regimento Comum · mapa cadastrado da conta fictícia',
    children: DC82_ACTIVITIES.map(({ nodeId, label, revision }) => ({
      id: ['r2', 'r4', 'r5'].includes(nodeId) ? undefined : 'dc82-' + nodeId,
      titulo: ({
        r2: 'Abertura do período legislativo',
        r4: 'Recepção a Chefe de Estado estrangeiro — arts. 68–71',
        r5: 'Proposta de Emenda à Constituição — arts. 72–85',
      })[nodeId] ?? label,
      x: 'Nó fictício para reproduzir o formato salvo.', src: revision.lesson.referencia,
    })),
  } }];
}
if (missing || unmapped) records.revisao = [{
  id: DC82_TOPIC + '.mapa',
  topico: DC82_TOPIC,
  root: unmapped ? { centro: 'Mapa da conta sem tópicos publicados', ramos: [] } : null,
}];
const exact = name => ({ name, exact: true });

async function run(width, keyboard) {
  const errors = [], writes = [];
  const context = await browser.newContext({
    viewport: { width, height: width > 500 ? 960 : 844 }, hasTouch: width < 500,
    reducedMotion: keyboard ? 'reduce' : 'no-preference', serviceWorkers: 'block',
  });
  try {
    await context.route('**/*', async route => {
      const request = route.request();
      const url = new URL(request.url());
      if (url.origin !== origin) return route.abort();
      const handler = url.pathname.startsWith('/_serverFn/')
        ? Buffer.from(url.pathname.slice('/_serverFn/'.length), 'base64url').toString('utf8') : '';
      const json = value => route.fulfill({ status: 200, json: value });
      if (request.method() !== 'GET') {
        if (!url.pathname.endsWith('/analytics/track/batch') && !handler.includes('saveStudyClockRecords_')) writes.push(url.pathname);
        return route.abort();
      }
      if (handler.includes('canOpenAccountPilot_')) return json({ result: true });
      if (url.pathname.endsWith('/entities/User/me') || url.pathname.endsWith('/auth/me')) return json(admin);
      if (url.pathname.endsWith('/entities/ClaudeDocument')) {
        const collection = JSON.parse(url.searchParams.get('q') || '{}').collection;
        return json((records[collection] ?? []).map(row => ({ legacy_id: row.id, payload_json: JSON.stringify(row) })));
      }
      if (/\/api\/(apps|app-logs)\/|\/_serverFn\//.test(url.pathname)) return route.abort();
      return route.continue();
    });
    await context.addInitScript(({ labEntry, accountId }) => {
      localStorage.setItem('base44_access_token', 'dc82-anatomy-only-fixture');
      if (labEntry) localStorage.setItem('qbasc-studio-ponto:v1:' + JSON.stringify([accountId]), JSON.stringify({
        tool: 'visual-lab', subjectId: 'dc', topicId: 'dc-7-1', pilotTask: 'revisao:rf-1-2:r1',
      }));
    }, { labEntry, accountId: admin.id });
    const page = await context.newPage();
    page.setDefaultTimeout(30000);
    page.on('pageerror', error => errors.push(error.message));
    const use = async (control, key = 'Enter') => {
      await control.waitFor();
      if (keyboard) {
        await control.focus();
        await page.keyboard.press(key);
      } else if (width < 500) await control.tap();
      else await control.click();
    };
    await page.goto(origin + (labEntry ? '/' : '/estudo'), { waitUntil: 'domcontentloaded' });
    const scope = page.getByRole('dialog', { name: /^O Arquiteto/ });
    if (labEntry) {
      await use(page.getByRole('toolbar', exact('Controles globais')).getByRole('button', exact('O Arquiteto')));
      const lab = scope.getByRole('tab', exact('Laboratório Visual'));
      await lab.waitFor();
      if (await lab.getAttribute('aria-selected') !== 'true') await use(lab);
      await use(scope.getByRole('button', { name: /^Matéria e assunto/ }));
    } else {
      await use(page.getByRole('tab', exact('Materiais e revisão')));
      await use(page.getByRole('button', { name: /^Tópico do edital/ }));
    }
    const picker = page.getByRole('dialog', exact(labEntry ? 'Selecionar matéria e assunto' : 'Selecionar tópico do edital'));
    const search = picker.getByRole('combobox');
    await search.fill('Regimento Comum');
    const option = picker.locator('[role="option"][data-topic-id="dc-8-2"]');
    await option.waitFor();
    if (keyboard) await search.press('Enter');
    else await use(option);
    if (!labEntry) await use(page.getByRole('button', exact('Prática visual NEXO')));
    const tasks = scope.getByRole('combobox', exact('Tarefa de estudo'));
    await tasks.waitFor();
    const taskIds = DC82_ACTIVITIES.map(activity => 'revisao:dc-8-2:' + activity.nodeId);
    assert.equal(await tasks.inputValue(), taskIds[0]);
    assert.deepEqual(await tasks.locator('option').evaluateAll(options => options.map(option => option.value)), taskIds);
    if (beforeFix) {
      await tasks.selectOption('revisao:dc-8-2:r5');
      await scope.getByText(/Modelo e prática visual indisponíveis. O Tópico de DC 8.2 precisa estar vinculado/).waitFor();
      assert.equal(await scope.getByRole('region', exact('Percurso regimental')).count(), 0);
      assert.deepEqual(writes, []);
      process.stdout.write('PR #60 reproduz o bloqueio da foto com mapa Base44 salvo e título normalizado diferente.\n');
      return;
    }
    const orientation = scope.locator('summary').filter({ hasText: 'Como o mapa vira treino' });
    await use(orientation);
    await scope.getByText(unmapped ? 'Guia geral da hierarquia' : 'Núcleo e Tópico no mapa deste exercício', { exact: true }).waitFor();
    await use(orientation);

    const captured = new Set();
    for (const [index, activity] of DC82_ACTIVITIES.entries()) {
      if (index && keyboard) {
        await tasks.focus();
        await page.keyboard.press('ArrowDown');
        assert.equal(await tasks.inputValue(), taskIds[index]);
      } else await tasks.selectOption(taskIds[index]);
      const procedure = activity.revision.dc82Procedure;
      if (unmapped || (stored && activity.nodeId === 'r2')) {
        await scope.getByText(/Percurso do kit de DC 8.2.*vínculo com o mapa desta conta não foi confirmado/).waitFor();
      }
      if (stored && ['r4', 'r5'].includes(activity.nodeId)) {
        await use(orientation);
        const label = activity.nodeId === 'r4' ? 'Recepção a Chefe de Estado estrangeiro — arts. 68–71'
          : 'Proposta de Emenda à Constituição — arts. 72–85';
        await scope.getByText(label, { exact: true }).waitFor();
        await use(orientation);
      }
      if (procedure.archive) {
        const view = scope.getByRole('region', exact('Vigência dos dispositivos'));
        for (const entry of procedure.archive) {
          const control = view.getByRole('button', exact('Art. ' + entry.id + ' ' + entry.status));
          await use(control);
          assert.equal(await control.getAttribute('aria-pressed'), 'true');
          const status = view.locator('.nexo-dc82-effect');
          await status.getByText(entry.detail, { exact: true }).waitFor();
          if (captureDir && activity.nodeId === 'r8' && entry.id === '90') {
            await page.screenshot({ path: join(captureDir, 'DC82-vigencia-' + width + '.png') });
            captured.add('vigência');
          }
        }
      } else {
        const view = scope.getByRole('region', exact('Percurso regimental'));
        const track = view.getByRole('list', exact('Etapas do percurso'));
        const facts = { ...procedure.initial };
        for (const [i, step] of procedure.steps.entries()) {
          const station = track.getByRole('button', exact(step.label));
          if (i) {
            await use(view.getByRole('button', exact('Próxima etapa')));
            assert.ok(await view.getByRole('heading', exact(step.label)).evaluate(el => el === document.activeElement));
          }
          assert.equal(await station.getAttribute('aria-current'), 'step');
          const status = view.locator('.nexo-dc82-effect');
          await status.getByText(step.resolve(facts).label, { exact: true }).waitFor();
          for (const control of step.controls) {
            if (control.kind === 'toggle') {
              const input = view.getByRole('checkbox', exact(control.label));
              await use(input, 'Space');
              facts[control.id] = !facts[control.id];
              assert.equal(await input.isChecked(), facts[control.id]);
            } else if (control.kind === 'number') {
              const input = view.getByRole('slider', exact(control.label));
              if (keyboard) {
                await input.focus();
                await page.keyboard.press('End');
              } else await input.fill(String(control.max));
              facts[control.id] = control.max;
              assert.equal(await input.getAttribute('aria-valuetext'), facts[control.id] + ' ' + control.unit);
            } else {
              const input = view.getByRole('combobox', exact(control.label));
              const [value] = control.options.at(-1);
              if (keyboard) await input.press('End');
              else await input.selectOption(value);
              facts[control.id] = value;
            }
            const expected = step.resolve(facts);
            await status.getByText(expected.label, { exact: true }).waitFor();
            assert.equal(await status.getAttribute('data-tone'), expected.tone);
          }
          if (captureDir && activity.nodeId === 'r7' && step.id === 'parecer') {
            await page.screenshot({ path: join(captureDir, 'DC82-parecer-oral-' + width + '.png') });
            captured.add('parecer oral');
          }
          const layout = await view.evaluate(el => {
            const { right } = el.getBoundingClientRect();
            return { clientWidth: el.clientWidth, scrollWidth: el.scrollWidth,
              overflow: [...el.querySelectorAll('*')].filter(child => child.getBoundingClientRect().right > right + 1)
                .slice(0, 12).map(child => [child.tagName, child.className, child.getBoundingClientRect().right]) };
          });
          assert.ok(layout.scrollWidth <= layout.clientWidth + 1,
            'percurso transborda a ' + width + ' · ' + activity.nodeId + '/' + step.id + ' · ' + JSON.stringify(layout));
          assert.equal(await view.getByRole('radio').count(), 0);
        }
        const previous = view.getByRole('button', exact('Etapa anterior'));
        await use(previous);
        assert.ok(await track.getByRole('button', exact(procedure.steps.at(-2).label)).evaluate(
          element => element.getAttribute('aria-current') === 'step'));
      }
    }
    if (captureDir) assert.equal(captured.size, 2);
    assert.deepEqual(errors, []);
    assert.deepEqual(writes, []);
    process.stdout.write(width + ' px · ' + (keyboard ? 'teclado' : 'toque') + ' · ' + (missing ? 'Laboratório com mapa próprio nulo' : unmapped ? 'Laboratório com mapa sem vínculo' : stored ? 'Laboratório e mapa salvo' : 'Materiais e revisão') + ' · 8 Tópicos, percursos, condições, vigência e fontes\n');
  } finally {
    await context.close();
  }
}

try {
  for (const width of (process.env.NEXO_VIEWPORT ? [Number(process.env.NEXO_VIEWPORT)] : [360, 390, 1360])) {
    await run(width, width > 500);
  }
} finally {
  await browser.close();
}
