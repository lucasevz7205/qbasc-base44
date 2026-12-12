import assert from 'node:assert/strict';
import { Buffer } from 'node:buffer';
import console from 'node:console';
import { createRequire } from 'node:module';
import process from 'node:process';
import { URL } from 'node:url';
import { examples } from '../../tests/fixtures/cognition.mjs';

const { chromium } = createRequire(import.meta.url)(process.env.COGNITION_PLAYWRIGHT || 'playwright');
const origin = 'http://127.0.0.1:' + (process.env.COGNITION_APP_PORT || 4195);
const fixture = 'http://127.0.0.1:' + (process.env.COGNITION_MOCK_PORT || 4194);
const launch = () => chromium.launch({ executablePath: process.env.COGNITION_CHROMIUM, headless:true,
  args:['--disable-background-networking','--disable-component-update','--no-zygote','--single-process','--disable-gpu'] });
let browser = await launch();
const invariants = async () => (await globalThis.fetch(fixture + '/fixture-invariants')).json();
const marker = 'Aprendizagem por evidências';
const errors = [];
const responses = [];
const baseHeaders = {
  'base44-app-id':'000000000000000000000001', 'base44-api-url':fixture,
  'base44-service-authorization':'Bearer cognition-service', 'x-data-env':'dev',
};
let readUrl;
async function open(width, actor='a') {
  const context = await browser.newContext({ viewport:{ width,height:900 }, serviceWorkers:'block', hasTouch:width<500 });
  await context.route('**/*', async route => {
    const req = route.request(), url = new URL(req.url());
    if (url.origin!==origin) return route.abort();
    if (url.pathname.startsWith('/_serverFn/')) {
      const decoded = Buffer.from(url.pathname.slice('/_serverFn/'.length),'base64url').toString();
      if (decoded.includes('readCognition') || (!readUrl && req.method()==='GET')) readUrl = req.url();
      return route.continue({ headers:{ ...req.headers(), ...baseHeaders, authorization:'Bearer cognition-user-'+actor } });
    }
    return route.continue();
  });
  await context.addInitScript(({actor,origin}) => {
    if (globalThis.location.origin === origin) globalThis.localStorage.setItem('base44_access_token','cognition-user-'+actor);
  }, {actor,origin});
  const page = await context.newPage();
  page.setDefaultTimeout(22000);
  page.on('pageerror', e=>errors.push(e.message));
  page.on('response', async res=>{
    if (!res.url().includes('/_serverFn/')) return;
    if (res.status() >= 400) responses.push([res.url(),res.status(),(await res.text().catch(()=> '')).slice(0,500)]);
  });
  return {context,page};
}

async function pick(page, topic) {
  await page.getByRole('button',{name:/^Matéria e assunto/}).first().click();
  const picker = page.getByRole('dialog', {name:'Selecionar matéria e assunto'});
  await picker.getByRole('combobox').fill(topic.replaceAll('-',' '));
  await picker.locator('[role="option"][data-topic-id="'+topic+'"]').click();
}
const button = (root, name) => root.getByRole('button',{name,exact:true});
const guide = page => page.getByRole('region',{name:marker}).first();
const fill = (root, text) => root.getByRole('textbox',{name:'Sua resposta à etapa'}).fill(text);
async function step(root,name,expected) {
  await button(root,name).click();
  await root.getByText(expected, {exact:typeof expected==='string'}).waitFor();
}
try {
  const before = (await invariants()).grade;
  const {context,page} = await open(1360);
  await page.goto(origin+'/tutor',{waitUntil:'domcontentloaded',timeout:90000});
  console.log('Entrada no Tutor carregada');
  for (const topic of ['lg-2','ti-5-1','cp-99']) {
    await pick(page,topic);
    const g = guide(page);
    await step(g,marker,'Ainda não avaliado');
    await step(g,'Estudar a base','Conteúdo visto');
    await step(g,'Evocar sem consulta',/Em suas palavras/);
    const [first,second] = examples[topic].answers;
    if (topic==='lg-2') {
      await fill(g,first);
      await step(g,'Conferir resposta','Compreensão parcial');
      await g.getByText(/Falta: organização linguística.*Pista:/).waitFor();
      await page.reload({ waitUntil:'domcontentloaded',timeout:90000 });
      await pick(page,topic);
      await step(g,marker,'Compreensão parcial');
      await fill(g,second);
      await step(g,'Conferir resposta','Resposta correta com ajuda');
      await step(g,'Evocar sem consulta',/Em suas palavras/);
    }
    await fill(g,first+'; '+second);
    await step(g,'Conferir resposta','Evocação independente');
    await step(g,'Aplicar em um caso novo',/Uma associação/);
    console.log('OK interface Arquiteto (1360 px): '+topic+' até caso novo');
  }
  const bankFree = guide(page);
  assert.equal(await bankFree.getByText(/Já está dominado/).count(),0);
  await pick(page,'da-99');
  const g = guide(page);
  await step(g,marker,'Ainda não avaliado');
  await step(g,'Estudar a base',/Não encontrei no acervo/);
  assert.equal(await g.getByText('Trecho conferido no acervo').count(),0);
  console.log('OK interface sem fonte: não atribui domínio nem cita fonte fictícia');

  await page.goto(origin+'/planejamento',{waitUntil:'domcontentloaded',timeout:90000});
  await button(page,'Expandir atalho do Navegador').click();
  await button(page,'O Navegador').click();
  const nav = page.getByRole('dialog',{name:'O Navegador'});
  const suggestion = nav.getByRole('region',{name:'Sugestão por evidências'});
  await suggestion.getByText(/45 min · um subtópico · intervalo separado/).waitFor();
  await suggestion.getByText(/Ranking atual:/).waitFor();
  await button(suggestion,'Retomar no Arquiteto').click();
  await guide(page).getByText(/Uma associação/).waitFor();
  console.log('OK Navegador → Arquiteto: retomada da pergunta, grade intacta');

  const denied = await context.request.get(readUrl,{headers:{...baseHeaders, 'x-tsr-serverFn':'true'}});
  assert.equal(denied.status(),401);
  await browser.close();
  browser = await launch();

  const mobile = await open(390,'b');
  await mobile.page.goto(origin+'/tutor',{waitUntil:'domcontentloaded',timeout:90000});
  await pick(mobile.page,'lg-2');
  await step(guide(mobile.page),marker,'Ainda não avaliado');
  await step(guide(mobile.page),'Estudar a base','Conteúdo visto');
  await button(mobile.page,'Expandir atalho do Navegador').click();
  await button(mobile.page,'O Navegador').click();
  const navMobile = mobile.page.getByRole('dialog',{name:'O Navegador'});
  await navMobile.getByText(/Ainda falta uma resposta independente/).waitFor();
  assert.equal(await navMobile.getByRole('textbox').count(),0);
  const fits = await mobile.page.evaluate(()=>globalThis.document.documentElement.scrollWidth<=globalThis.innerWidth);
  assert.equal(fits,true);
  console.log('OK 390 px: segundo aluno não vê histórico do primeiro');

  const after = await invariants();
  assert.deepEqual(after.grade,before);
  assert.deepEqual(after.planWriteAttempts,[]);
  assert.equal(new Set(after.rows.map(r=>r.owner_id)).size,2);
  assert.deepEqual(errors,[]);
  console.log('OK RPC sem login rejeitado e nenhuma escrita no planejamento');
  if (after.rejected.length) console.log('Chamadas de fundo bloqueadas no backend fictício:', JSON.stringify(after.rejected));
} catch(error) {
  console.error(error, responses.slice(-12));
  for (const ctx of browser.contexts()) for (const page of ctx.pages()) {
    console.error((await page.locator('body').innerText().catch(()=> '')).slice(0,5000));
  }
  throw error;
} finally {
  await browser.close().catch(() => {});
}
