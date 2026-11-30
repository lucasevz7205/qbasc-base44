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
      import NexoLp2Practice from './src/components/qb/architect/NexoLp2Practice.jsx';
      import { LP2_REVISION_ACTIVITIES } from './src/lib/nexo/lp-2-revision.js';
      const stages = KIT_PUZZLES.find(model => model.id === 'ti53-gendisc').stages;
      const app = document.getElementById('app');
      const lp = LP2_REVISION_ACTIVITIES.find(entry => entry.revision.association.id === app.dataset.fixture);
      const duplicates = { id:'duplicates', layout:'matrix', reviewTogether:true, instruction:'Textos iguais, peças distintas.',
        pieces: [{id:'first',label:'Mesmo texto'},{id:'second',label:'Mesmo texto'}],
        slots: [{id:'a',label:'Encaixe A',expected:'first',explanation:'Primeira peça.'},
                {id:'b',label:'Encaixe B',expected:'second',explanation:'Segunda peça.'}] };
      const long = { id:'long-tray', layout:'trajectory', reviewTogether:true, instruction:'Associe as fichas de teste.',
        pieces: Array.from({length:14},(_,i)=>({id:"piece-"+i,label:"Ficha "+String(i+1).padStart(2,"0")+" para associar no tabuleiro"})),
        slots: Array.from({length:14},(_,i)=>({id:"slot-"+i,label:"Destino "+String(i+1).padStart(2,"0"),expected:"piece-"+i,explanation:"Relação de teste."})) };
      createRoot(app).render(lp
        ? <NexoLp2Practice revision={lp.revision} reference={lp.revision.lesson.referencia} />
        : <NexoAssociationPuzzle puzzle={app.dataset.fixture === 'long' ? long : app.dataset.fixture === 'duplicates' ? duplicates : stages.find(stage => stage.id === 'aplicacao')} mode="train" />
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
      const mount = async fixture => {
        await page.goto('about:blank');
        await page.setContent('<meta name="viewport" content="width=device-width, initial-scale=1"><div id="app" data-fixture="' + fixture + '"></div>');
        await page.addStyleTag({ content: outputFiles.find(file => file.path.endsWith('.css')).text });
        await page.addScriptTag({ content: outputFiles.find(file => file.path.endsWith('.js')).text });
      };
      await mount('ti');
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

      assert.equal(await choose(/^Discriminativo$/).count(), 0);
      assert.equal(await choose(/^Generativo$/).count(), 0);
      await act(slot(/DALL·E produzindo/));
      if (width === 360) await act(page.getByRole('button', {name:'Retirar peça do encaixe em foco'}));
      else await slot(/DALL·E produzindo/).press('Delete');
      assert.equal(await choose(/^Discriminativo$/).count(), 1);
      await act(choose(/^Discriminativo$/));
      await act(slot(/Sistemas de recomendação/));
      assert.equal(await choose(/^Discriminativo$/).count(), 0);
      assert.equal(await choose(/^Generativo$/).count(), 1);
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
      await mount('duplicates');
      const twins = choose(/^Mesmo texto$/);
      await twins.first().waitFor();
      await act(twins.first());
      await act(slot(/Encaixe A/));
      assert.equal(await twins.count(), 1);
      assert.match(await slot(/Encaixe A/).innerText(), /Mesmo texto/);
      await act(twins.first());
      await act(slot(/Encaixe B/));
      assert.equal(await twins.count(), 0);
      await act(check);
      assert.match(await score.innerText(), /2\/2/);
      await act(slot(/Encaixe A/));
      await act(page.getByRole('button', { name: 'Retirar peça do encaixe em foco' }));
      assert.equal(await twins.count(), 1);
      assert.match(await slot(/Encaixe B/).innerText(), /Mesmo texto/);

      await mount('long');
      const tray = page.getByRole('region', {name:'Peças para encaixar'});
      await tray.waitFor();
      const trayBounds = await tray.boundingBox();
      const boardBounds = await page.getByRole('group', {name:'Tabuleiro de associações'}).boundingBox();
      assert.ok(width === 360 ? trayBounds.y + trayBounds.height <= boardBounds.y : trayBounds.x > boardBounds.x + boardBounds.width);
      const firstPiece = choose(/^Ficha 01/);
      await act(firstPiece);
      await tray.hover();
      await page.mouse.wheel(0,500);
      await page.waitForFunction(()=>document.querySelector('.nexo-piece-tray__scroll').scrollTop>200);
      assert.equal(await firstPiece.getAttribute('aria-pressed'),'true');
      assert.equal(await page.evaluate(()=>globalThis.scrollY),0);
      await page.mouse.wheel(0,-1000);
      await page.waitForFunction(()=>document.querySelector('.nexo-piece-tray__scroll').scrollTop===0);
      assert.equal(await firstPiece.getAttribute('aria-pressed'),'true');
      await tray.focus();
      await tray.press('PageDown');
      await page.waitForFunction(()=>document.querySelector('.nexo-piece-tray__scroll').scrollTop>0);
      await tray.press('Home');
      await page.waitForFunction(()=>document.querySelector('.nexo-piece-tray__scroll').scrollTop===0);
      assert.equal(await firstPiece.getAttribute('aria-pressed'),'true');
      await page.evaluate(()=>globalThis.scrollTo(0,340));
      const stickyTop = (await tray.boundingBox()).y;
      assert.ok(stickyTop>=0&&stickyTop<70, 'A bandeja permanece junto do tabuleiro ao rolar.');
      await act(slot(/^Destino 04/));
      assert.equal(await firstPiece.count(),0);
      assert.match(await slot(/^Destino 04/).innerText(),/Ficha 01/);
      await act(page.getByRole('button',{name:'Retirar peça do encaixe em foco'}));
      await firstPiece.waitFor();
      assert.equal(await page.evaluate(()=>document.documentElement.scrollWidth<=document.documentElement.clientWidth),true);
      process.stdout.write('Bandeja rolável, seleção preservada e encaixe testados em ' + width + ' px.\n');

      const panel = page.getByRole('complementary', {name:'Fonte do experimento'});
      const attempt = panel.getByRole('list', {name:'Análise dos seus encaixes'});
      await mount('lp-2-r1');
      assert.equal(await panel.isVisible(),false);
      const place = async (text, destination) => {
        await act(choose(text));
        await act(slot(destination));
      };
      await place(/^Antes de guardar o aparelho/, /^Receita culinária/);
      await place(/^Bolo de caneca/, /^Manual/);
      await place(/^A prefeitura abriu hoje/, /^Notícia/);
      await place(/^Atravessei a ponte/, /^Crônica/);
      assert.equal(await attempt.count(), 0);
      await act(check);
      assert.match(await score.innerText(), /2\/4/);
      assert.equal(await panel.isVisible(),true);
      const manual = attempt.getByRole('listitem').filter({hasText:/^Errado Receita culinária/});
      const recipe = attempt.getByRole('listitem').filter({hasText:/^Errado Manual/});
      assert.match(await manual.innerText(), /Gênero textual: Manual/);
      assert.match(await manual.innerText(), /O que você acertou: Tipo textual/);
      assert.match(await manual.innerText(), /desligue o cabo/);
      assert.match(await recipe.innerText(), /Gênero textual: Receita culinária/);
      assert.match(await recipe.innerText(), /Misture a farinha/);

      const narrative = [
        [/^Cheguei.*disse:.*O barco/, /^Narrador personagem · discurso direto/],
        [/^Cheguei.*disse que o barco/, /^Narrador personagem · discurso indireto/],
        [/^Leo chegou.*disse:.*O barco/, /^Foco observador no trecho · discurso direto/],
        [/^Leo chegou.*disse que o barco/, /^Foco observador no trecho · discurso indireto/],
      ];
      await mount('lp-2-r2');
      for (const [text, destination] of narrative) await place(text,destination);
      assert.equal(await attempt.count(), 0);
      await act(check);
      assert.match(await score.innerText(), /4\/4/);
      assert.equal(await associations('correct').count(), 4);
      assert.match(await attempt.innerText(), /Cheguei ao cais/);
      await act(page.getByRole('button', { name: 'Recomeçar' }));
      const mixed = [1,0,2,3];
      for (const [i, other] of mixed.entries()) await place(narrative[i][0],narrative[other][1]);
      await act(check);
      assert.match(await score.innerText(), /2\/4/);
      assert.equal(await associations('incorrect').count(), 2);
      assert.match(await attempt.innerText(), /O que você acertou: Foco narrativo/);
      assert.match(await attempt.innerText(), /Forma da fala: Discurso indireto/);
      assert.match(await attempt.innerText(), /já havia partido/);
      process.stdout.write('Bandeja e LP 2 verificados em ' + width + ' px.\n');
    } finally {
      await context.close();
    }
  }
} finally {
  await browser.close();
}
