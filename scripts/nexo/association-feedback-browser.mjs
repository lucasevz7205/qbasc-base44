/* global document, getComputedStyle */
import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import { join } from 'node:path';
import process from 'node:process';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.NEXO_PLAYWRIGHT || 'playwright');
const deps = process.env.NEXO_NODE_MODULES;
const { build } = require(deps ? join(deps, 'esbuild') : 'esbuild');
const { outputFiles } = await build({
  stdin: {
    contents: `
      import React from 'react';
      import { createRoot } from 'react-dom/client';
      import NexoAssociationPuzzle from './src/components/qb/architect/NexoAssociationPuzzle.jsx';
      import './src/components/qb/architect/nexo-experiments.css';
      import { KIT_PUZZLES } from './src/lib/nexo/kit-visuals.js';
      const stages = KIT_PUZZLES.find(model => model.id === 'ti53-gendisc').stages;
      createRoot(document.getElementById('app')).render(
        <NexoAssociationPuzzle puzzle={stages.find(stage => stage.id === 'aplicacao')} mode="train" />
      );
    `,
    resolveDir: process.cwd(),
    loader: 'jsx',
  },
  tsconfigRaw: { compilerOptions: { baseUrl: '.', paths: { '@/*': ['src/*'] } } },
  ...(deps ? { nodePaths: [deps] } : {}),
  bundle: true,
  write: false,
  outfile: 'feedback-fixture.js',
});
const browser = await chromium.launch({
  ...(process.env.NEXO_CHROMIUM ? { executablePath: process.env.NEXO_CHROMIUM } : { channel: 'msedge' }),
  headless: true,
  args: ['--disable-background-networking'],
});

try {
  for (const width of [360, 1360]) {
    const context = await browser.newContext({ viewport: { width, height: 850 }, hasTouch: width === 360 });
    try {
      const page = await context.newPage();
      await page.setContent('<meta name="viewport" content="width=device-width, initial-scale=1"><div id="app"></div>');
      await page.addStyleTag({ content: outputFiles.find(file => file.path.endsWith('.css')).text });
      await page.addScriptTag({ content: outputFiles.find(file => file.path.endsWith('.js')).text });
      const choose = (name) => page.getByRole('group', { name: 'Peças disponíveis' }).getByRole('button', { name });
      const slot = (name) => page.getByRole('group', { name: 'Tabuleiro de associações' }).getByRole('button', { name });
      const check = page.getByRole('button', { name: 'Conferir respostas' });
      const review = page.getByRole('region', { name: 'Resultado dos encaixes' });
      const associations = (state) => page.locator(`.nexo-puzzle-slot[data-state="${state}"]`);
      const act = (control) => width === 360 ? control.tap() : control.click();
      const fill = async (first, second) => {
        await act(choose(first));
        await act(slot(/Sistemas de recomendação/));
        await act(choose(second));
        await act(slot(/DALL·E produzindo/));
      };

      await check.waitFor();
      assert.equal(await check.isDisabled(), true);
      await fill(/^Generativo$/, /^Discriminativo$/);
      assert.equal(await review.count(), 0);
      assert.equal(await associations('neutral').count(), 2);
      await act(check);
      const score = review.getByRole('status');
      await score.waitFor();
      assert.match(await score.innerText(), /0\/2/);
      assert.equal(await score.locator('svg').count(), 1);
      const size = await score.locator('strong').evaluate(el => Number.parseFloat(getComputedStyle(el).fontSize));
      assert.ok(size >= 28);
      assert.equal(await associations('incorrect').getByText('Errado', { exact: true }).count(), 2);
      assert.equal(await associations('incorrect').locator('svg').count(), 2);
      const explanation = review.getByRole('listitem').filter({ hasText: /Sistemas de recomendação/ });
      assert.match(await explanation.innerText(), /Seu encaixe:\s*Generativo/);
      assert.match(await explanation.innerText(), /Encaixe esperado:\s*Discriminativo/);
      assert.match(await explanation.innerText(), /Pegadinha/);

      await act(choose(/^Discriminativo/));
      await act(slot(/Sistemas de recomendação/));
      assert.equal(await review.count(), 0);
      assert.equal(await associations('neutral').count(), 2);
      await act(choose(/^Generativo/));
      await act(slot(/DALL·E produzindo/));
      await act(check);
      assert.match(await score.innerText(), /2\/2/);
      assert.equal(await associations('correct').getByText('Certo', { exact: true }).count(), 2);
      assert.equal(await review.getByText('Encaixe esperado:', { exact: true }).count(), 0);
      assert.ok(await page.evaluate(() => document.documentElement.scrollWidth <= document.documentElement.clientWidth));
      await act(page.getByRole('button', { name: 'Recomeçar' }));
      assert.equal(await review.count(), 0);
      assert.equal(await check.isDisabled(), true);
      process.stdout.write('Feedback TI 5.3 verificado em ' + width + ' px.\n');
    } finally {
      await context.close();
    }
  }
} finally {
  await browser.close();
}
