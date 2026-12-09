// Conferência de um kit da produção em massa do NEXO antes de ligá-lo ao app.
//   node scripts/check-nexo-massa.mjs <topicId> --ramos   → lista os Tópicos diretos do Núcleo e os cartões de cada um
//   node scripts/check-nexo-massa.mjs <topicId>           → confere src/data/nexo-massa/<topicId>.json
//   node scripts/check-nexo-massa.mjs <topicId> --sem-pratica=r9,r10
//        → (auditoria 09/12) aceita esses Tópicos do mapa ainda sem prática; acusa se não existirem ou já tiverem prática
// Sai com código 1 se houver problema. Mesmas regras de tests/nexo-lg62-practices.test.mjs.
import { readFileSync, existsSync } from 'node:fs';
import { montarKitMassa, normalizarFonte, ramosDoKit } from '../src/lib/nexo/massa/kit-massa.js';
import { corrigir, destinosDo, modeloDaBancada, problemasDoModelo, respostaInicial } from '../src/lib/nexo/kit-practice-engine.js';
import { acesosEsperados } from '../src/lib/nexo/anatomy/kit-practice-bench.mjs';
import { lg38Bench, quebrarLinhas, LG38_CENA } from '../src/lib/nexo/anatomy/lg38-bench.mjs';
import process from 'node:process';
import console from 'node:console';

const args = process.argv.slice(2);
const semPraticaArg = args.find(arg => arg.startsWith('--sem-pratica='));
const semPratica = semPraticaArg ? semPraticaArg.slice('--sem-pratica='.length).split(',').filter(Boolean) : [];
const [topicId, modo] = args.filter(arg => arg !== semPraticaArg);
if (!topicId) { console.error('uso: node scripts/check-nexo-massa.mjs <topicId> [--ramos]'); process.exit(2); }
const subjectId = topicId.split('-')[0];
const pasta = `src/data/kits/${subjectId}/${topicId}`;
const ler = p => JSON.parse(readFileSync(p, 'utf8'));
const { mapa, cartoes } = normalizarFonte(ler(pasta + '/mapa.json'), ler(pasta + '/cartoes.json'));

const subarvore = ramo => {
  const ids = new Set([ramo.id]);
  const coletar = r => (r.f || []).forEach(f => { ids.add(f.id); coletar(f); });
  coletar(ramo);
  return ids;
};

if (modo === '--ramos') {
  console.log(`Kit ${topicId} · Núcleo: ${mapa.centro}`);
  for (const ramo of ramosDoKit(mapa)) {
    const ids = subarvore(ramo);
    const doRamo = cartoes.filter(card => ids.has(card.no));
    console.log(`\nnodeId "${ramo.id}" · ${ramo.t} · ${doRamo.length} cartões`);
    for (const card of doRamo) console.log(`  ${card.id} (nó ${card.no}) · ${String(card.pergunta).slice(0, 110)}`);
  }
  process.exit(0);
}

const arquivo = `src/data/nexo-massa/${topicId}.json`;
if (!existsSync(arquivo)) { console.error('Arquivo não encontrado: ' + arquivo); process.exit(1); }
const problemas = [];
const falha = msg => problemas.push(msg);
let def;
try { def = ler(arquivo); } catch (e) { console.error('JSON inválido: ' + e.message); process.exit(1); }

if (def.topicId !== topicId) falha('topicId do arquivo difere: ' + def.topicId);
if (def.subjectId !== subjectId) falha('subjectId deve ser ' + subjectId);
for (const campo of ['rotulo', 'kitTitulo', 'etiqueta']) if (!String(def[campo] ?? '').trim()) falha('falta ' + campo);
if (String(def.etiqueta ?? '').length > 32) falha('etiqueta longa (máx. 32): ' + def.etiqueta);
if (!Array.isArray(def.objetosReais) || def.objetosReais.length < 1) falha('objetosReais: liste ao menos 1 objeto do assunto que aparece na folha');

let kit;
try { kit = montarKitMassa(def, ler(pasta + '/mapa.json'), ler(pasta + '/cartoes.json')); } catch (e) { console.error('Não montou o kit: ' + e.stack); process.exit(1); }

const todosOsRamos = ramosDoKit(kit.mapa).map(r => r.id);
const obtidos = kit.practices.map(p => p.nodeId);
for (const id of semPratica) {
  if (!todosOsRamos.includes(id)) falha(`--sem-pratica: ${id} não é Tópico direto do mapa`);
  if (obtidos.includes(id)) falha(`--sem-pratica: ${id} já tem prática; tire-o da lista`);
}
const esperados = todosOsRamos.filter(id => !semPratica.includes(id));
if (esperados.join('|') !== obtidos.join('|')) falha(`nodeIds devem ser, nesta ordem: ${esperados.join(', ')} (veio: ${obtidos.join(', ')})`);

const pecas = modelo => modelo.itens ?? modelo.etapas ?? [];
const certa = modelo => (modelo.mecanica === 'ordenar' ? [...modelo.ordemCorreta] : Object.fromEntries(modelo.itens.map(i => [i.id, i.expected])));
const errada = modelo => (modelo.mecanica === 'ordenar' ? [...modelo.ordemCorreta.slice(1), modelo.ordemCorreta[0]]
  : Object.fromEntries(modelo.itens.map(i => [i.id, destinosDo(modelo).find(d => d.value !== i.expected).value])));
const litCount = svg => (svg.match(/data-lit=""/g) || []).length;

for (const a of kit.activities()) {
  const decisao = kit.recommend(a);
  if (decisao.status !== 'recommended') falha(`${a.nodeId}: validador recusou: ${decisao.reason}`);
}

for (const p of kit.practices) {
  const nome = `${p.nodeId} (${p.title})`;
  try {
    for (const campo of ['title', 'objetivo']) if (!String(p[campo] ?? '').trim()) falha(nome + ': falta ' + campo);
    if (!String(p.exemplo?.caso ?? '').trim() || !String(p.exemplo?.resumo ?? '').trim()) falha(nome + ': exemplo sem caso ou resumo');
    if (!Array.isArray(p.exemplo?.passos) || p.exemplo.passos.length < 2) falha(nome + ': exemplo com menos de 2 passos');
    for (const modelo of [p.treino, p.exemplo.modelo]) {
      if (!['comparar', 'classificar', 'ordenar'].includes(modelo.mecanica)) falha(nome + ': mecânica deve ser comparar, classificar ou ordenar');
      for (const prob of problemasDoModelo(modelo)) falha(nome + ': ' + prob);
      for (const d of destinosDo(modelo)) {
        if (!d.curto) falha(nome + ': destino sem curto: ' + d.value);
        else if (d.curto.length > 14) falha(nome + `: curto com mais de 14 caracteres: «${d.curto}»`);
      }
      for (const peca of pecas(modelo)) {
        const linhas = quebrarLinhas(peca.label);
        if (linhas.at(-1).endsWith('…')) falha(nome + `: período cortado na folha (máx. 3 linhas de 46 colunas, ~130 caracteres): ${peca.id}`);
      }
      const [, w, h] = lg38Bench(modelo, respostaInicial(modelo)).match(/viewBox="0 0 (\d+) (\d+)"/).map(Number);
      if (w / h < 1.3) falha(nome + `: folha alta demais (proporção ${(w / h).toFixed(2)}); encurte os períodos ou reduza o número de peças`);
    }
    if (!String(p.treino.instrucao ?? '').trim()) falha(nome + ': treino sem instrução');
    if (pecas(p.treino).length < 4) falha(nome + ': treino com menos de 4 decisões');
    if (pecas(p.treino).length > 7) falha(nome + ': treino com mais de 7 decisões');
    const doExemplo = new Set(pecas(p.exemplo.modelo).map(x => x.label));
    for (const peca of pecas(p.treino)) if (doExemplo.has(peca.label)) falha(nome + ': período do treino repete o exemplo: ' + peca.id);
    if (p.treino.caso === p.exemplo.caso) falha(nome + ': treino com o mesmo caso do exemplo');
    if (corrigir(p.exemplo.modelo, p.exemplo.passos.at(-1).resposta).allCorrect !== true) falha(nome + ': o último passo do exemplo não é a solução inteira');
    if (corrigir(p.exemplo.modelo, p.exemplo.passos[0].resposta).allCorrect !== false) falha(nome + ': o 1º passo do exemplo já é a solução');
    for (const passo of p.exemplo.passos) for (const campo of ['titulo', 'acao', 'efeito', 'porque']) if (!String(passo[campo] ?? '').trim()) falha(nome + `: passo sem ${campo}`);
    if (p.treino.itens) {
      const destinos = new Map(destinosDo(p.treino).map(d => [d.value, d]));
      for (const item of p.treino.itens) {
        const rot = String(destinos.get(item.expected)?.curto ?? '').toLowerCase();
        if (rot && item.label.toLowerCase().includes(rot)) falha(nome + `: o período ${item.id} traz o nome do gabarito («${rot}»)`);
      }
      const usados = new Set(p.treino.itens.map(i => i.expected));
      if (usados.size < 2) falha(nome + ': o treino usa um só destino');
    }
    const ok = corrigir(p.treino, certa(p.treino));
    if (!ok.allCorrect) falha(nome + ': gabarito do treino não fecha');
    const ruim = corrigir(p.treino, errada(p.treino));
    if (ruim.correct !== 0) falha(nome + ': trajetória errada acerta algo');
    for (const item of ruim.items) if (!item.expectedWhy || !item.chosenWhy) falha(nome + ': correção sem motivo em ' + item.id);
    if (corrigir(p.treino, respostaInicial(p.treino)).allCorrect) falha(nome + ': ordem inicial já é o gabarito');
    // Folha.
    const inicial = lg38Bench(p.treino, respostaInicial(p.treino));
    if (!inicial.includes('data-cena="' + LG38_CENA + '"')) falha(nome + ': folha sem cena');
    if (litCount(inicial) !== 0) falha(nome + ': folha acesa antes de decidir');
    const certo = lg38Bench(p.treino, certa(p.treino), { corrigido: true });
    if (litCount(certo) !== pecas(p.treino).length) falha(nome + ': folha certa não acende todas as linhas');
    for (const passo of p.exemplo.passos) {
      const svg = lg38Bench(p.exemplo.modelo, passo.resposta, { corrigido: true });
      if (litCount(svg) !== acesosEsperados(modeloDaBancada(p.exemplo.modelo, passo.resposta, { corrigido: true }))) falha(nome + ': passo do exemplo diverge da folha: ' + passo.titulo);
    }
  } catch (e) {
    falha(nome + ': erro ao conferir: ' + e.message);
  }
}

if (problemas.length) {
  console.log(`${topicId}: ${problemas.length} problema(s)`);
  for (const p of problemas) console.log(' - ' + p);
  process.exit(1);
}
console.log(`${topicId}: OK · ${kit.practices.length} práticas · ${kit.practices.reduce((n, p) => n + pecas(p.treino).length, 0)} decisões no treino`);
