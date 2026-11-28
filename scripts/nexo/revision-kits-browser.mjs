import assert from 'node:assert/strict';
import { createRequire } from 'node:module';
import process from 'node:process';

const require = createRequire(import.meta.url);
const { chromium } = require(process.env.NEXO_PLAYWRIGHT || 'playwright');
const executablePath = process.env.NEXO_CHROMIUM;
const browser = await chromium.launch(executablePath ? { executablePath } : {});
const origin = 'http://127.0.0.1:4180';
try {
  for (const width of [1360, 360]) {
    const page = await browser.newPage({ viewport: { width, height: 820 } });
    page.setDefaultTimeout(8000);
    await page.route('**/*', route => route.request().url().startsWith(origin + '/') ? route.continue() : route.abort());
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.goto(origin + '/kits-complemento/nexo-revisao-2026-11-28/');
    const button = name => page.getByRole('button', { name, exact: true });
    const panel = page.getByRole('complementary', { name: 'Material e fonte' });
    const source = panel.getByText('Fonte do nó', { exact: true });
    const semPistas = async () => {
      await panel.getByText('Disponível após a correção.').waitFor();
      assert.equal(await source.count(), 0);
      assert.equal(await panel.getByRole('link').count(), 0);
    };
    const confira = async alternativa => {
      assert.equal(await button('Conferir resposta').isDisabled(), true);
      await button(alternativa).focus();
      await page.keyboard.press('Enter');
      await semPistas();
      await button('Conferir resposta').click();
      await page.getByText(/Você acertou\./).waitFor();
      await source.waitFor();
    };
    await source.waitFor();
    if (width === 1360) {
      const left = await page.locator('.workspace section').boundingBox();
      assert.ok((await panel.boundingBox()).x >= left.x + left.width);
    }
    await button('O mínimo não foi completado').click();
    await page.getByRole('status').getByText(/a sessão não se realiza/).waitFor();
    await button('Abrir a Ordem do Dia após o expediente').click();
    await button('Examinar matéria em discussão ou retomar a votação').click();
    await button('Examinar a modalidade de votação').click();
    await button('Examinar a ordem de votação').click();
    await button('Uma Casa rejeitou a matéria').click();
    await page.getByRole('status').getByText(/rejeita a matéria/).waitFor();
    await button('Verificar redação final e destino do texto').click();
    await button('Matéria de competência exclusiva do Congresso').click();
    await page.getByRole('status').getByText(/Presidente do Senado/).waitFor();
    await page.getByLabel('Nó do mapa').selectOption('r2.1');
    await button('Posse presidencial').click();
    await page.getByRole('heading', { name: /Posse do Presidente/ }).waitFor();
    await button('Modo guiado').click();
    await semPistas();
    await confira('1º Secretário.');
    await button('Reiniciar').click();
    await semPistas();
    await page.getByLabel('Nó do mapa').selectOption('r1.1');
    await confira('Aguardar a complementação do quórum por até 30 minutos.');
    await button('Próxima prática').click();
    await semPistas();
    await confira('Concluir a votação em curso.');
    await page.getByLabel('Kit', { exact: true }).selectOption('rf-1-2');
    await page.getByLabel('Nó do mapa').selectOption('r2.3');
    await button('Retirar brancos').click();
    await page.getByRole('status').getByText('Texto produzido · SESSÃO', { exact: true }).waitFor();
    await button('Caminho 2').click();
    await button('Retirar brancos').click();
    await page.getByRole('status').getByText('Texto produzido · SESÃO', { exact: true }).waitFor();
    await button('Treino livre').click();
    assert.equal(await page.getByRole('button', { name: 'Retirar brancos' }).count(), 0);
    await semPistas();
    await confira('CAASA');
    await page.getByLabel('Escolher prática').selectOption('1');
    await semPistas();
    await confira('BOOA');
    await page.getByLabel('Kit', { exact: true }).selectOption('ti-5-2');
    await button('Explorar recompensas').click();
    await page.getByRole('heading', { name: 'Agente, recompensa e política' }).waitFor();
    await button('Item D0').click();
    const d0 = await page.locator('.workspace section > p').textContent();
    await semPistas();
    await confira('Certo');
    await button('Item D+7').click();
    const d7 = await page.locator('.workspace section > p').textContent();
    assert.notEqual(d0, d7);
    await semPistas();
    await confira('Errado');
    assert.equal(await page.locator('body').evaluate(body => body.scrollWidth <= body.clientWidth), true);
    assert.deepEqual(errors, []);
    await page.close();
    process.stdout.write('Kits de revisão verificados em ' + width + ' px.\n');
  }
} finally {
  await browser.close();
}
