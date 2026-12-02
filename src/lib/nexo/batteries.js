// Baterias do NEXO: treino organizado pela hierarquia do mapa.
// Cada ramo de nível 2 (filho direto do centro) tem uma bateria. A bateria traz um caso
// para cada nó de nível 3 em diante daquele ramo, e ao menos um cenário: o mesmo caso
// com uma condição alterada que muda o gabarito.
//
// Os casos ficam em `bateria.json`, ao lado do `mapa.json` do tópico. O carregador de kits
// só lê mapa, cartoes e itens, então o banco de questões não enxerga este arquivo.
// As tentativas usam uma chave própria do navegador e só acrescentam registros: nenhuma
// resposta nem status de outra atividade é lido, alterado ou apagado aqui.
import { mechanismForKey } from '../cebraspe-v1-taxonomy.js';
import { questionQualityProblems } from '../item-quality.js';
import rf15Mapa from '../../data/kits/rf/rf-1-5/mapa.json' with { type: 'json' };
import rf15Bateria from '../../data/kits/rf/rf-1-5/bateria.json' with { type: 'json' };
import rf16Mapa from '../../data/kits/rf/rf-1-6/mapa.json' with { type: 'json' };
import rf16Bateria from '../../data/kits/rf/rf-1-6/bateria.json' with { type: 'json' };
import rf17Mapa from '../../data/kits/rf/rf-1-7/mapa.json' with { type: 'json' };
import rf17Bateria from '../../data/kits/rf/rf-1-7/bateria.json' with { type: 'json' };
import ti11Mapa from '../../data/kits/ti/ti-1-1/mapa.json' with { type: 'json' };
import ti11Bateria from '../../data/kits/ti/ti-1-1/bateria.json' with { type: 'json' };
import cp10Mapa from '../../data/kits/cp/cp-10/mapa.json' with { type: 'json' };
import cp10Bateria from '../../data/kits/cp/cp-10/bateria.json' with { type: 'json' };

export const BATTERY_VERSION = 'nexo-bateria-1';
export const batteryStorageKey = accountId => 'qbasc:' + BATTERY_VERSION + ':' + accountId;

// Kits com bateria publicada. Cada entrada liga o mapa canônico ao seu arquivo de casos.
export const BATTERY_KITS = Object.freeze([
  { subjectId: 'rf', rotulo: 'RF 1.5', mapa: rf15Mapa, bateria: rf15Bateria },
  { subjectId: 'rf', rotulo: 'RF 1.6', mapa: rf16Mapa, bateria: rf16Bateria },
  { subjectId: 'rf', rotulo: 'RF 1.7', mapa: rf17Mapa, bateria: rf17Bateria },
  { subjectId: 'ti', rotulo: 'TI 1.1', mapa: ti11Mapa, bateria: ti11Bateria },
  { subjectId: 'cp', rotulo: 'CP 10', mapa: cp10Mapa, bateria: cp10Bateria },
]);

// ---------- Hierarquia do mapa ----------

// Sufixo curto do id (`…-r2.1` → `r2.1`), usado só em rótulos e ids de tarefa.
export const idCurto = id => /(?:^|-)(r\d+(?:\.\d+)*)$/.exec(id)?.[1] ?? id;

// Nós de nível 3 em diante de um ramo de nível 2, na ordem do mapa.
export function nosInferiores(ramo) {
  const nos = [];
  const descer = (pai, nivel) => (pai.f ?? []).forEach(filho => {
    nos.push({ id: filho.id, titulo: filho.t, nivel, paiId: pai.id, node: filho });
    descer(filho, nivel + 1);
  });
  descer(ramo, 3);
  return nos;
}

// Texto do nó em que um caso pode se apoiar.
export function textoDoNo(node) {
  const x = node?.x ?? {};
  return [node?.t, node?.n, x.e, x.ex, x.trap].filter(Boolean).join('\n');
}

// ---------- Texto e novidade ----------

const plano = texto => String(texto ?? '').normalize('NFD').replace(/[̀-ͯ]/g, '')
  .toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const palavras = texto => plano(texto).split(' ').filter(Boolean);

// Sequências de `n` palavras seguidas, para detectar trecho copiado.
export function sequencias(texto, n) {
  const lista = palavras(texto);
  const saida = new Set();
  for (let i = 0; i + n <= lista.length; i += 1) saida.add(lista.slice(i, i + n).join(' '));
  return saida;
}

function trechoCopiado(texto, corpus, n) {
  for (const sequencia of sequencias(texto, n)) if (corpus.has(sequencia)) return sequencia;
  return null;
}

export const enunciadoDoCaso = caso => [caso.caso, caso.assertiva].filter(Boolean).join(' ');

// ---------- Validação ----------

const CAMPOS_DE_TEXTO = ['caso', 'comando', 'assertiva', 'trechoDecisivo', 'correcaoMinima', 'comentario', 'teseGerador', 'ref'];
const COPIA_DE_CASO = 7; // palavras seguidas iguais às de um exemplo do material ou de outra atividade
const COPIA_DE_ASSERTIVA = 9;

// Devolve a lista de problemas de uma bateria frente ao mapa (vazia quando está de acordo).
// `textosExistentes`: enunciados de itens do kit e textos das demais atividades do tópico.
export function problemasDaBateria({ mapa, bateria, textosExistentes = [] }) {
  const problemas = [];
  const acusar = (id, mensagem) => problemas.push(id + ': ' + mensagem);
  if (bateria?.topico !== mapa?.topico) return ['bateria e mapa são de tópicos diferentes'];
  const casos = Array.isArray(bateria.casos) ? bateria.casos : [];
  const ramos = new Map(mapa.ramos.map(ramo => [ramo.id, ramo]));
  const nosPorRamo = new Map(mapa.ramos.map(ramo => [ramo.id, new Map(nosInferiores(ramo).map(no => [no.id, no]))]));
  const porId = new Map();
  for (const caso of casos) {
    if (typeof caso.id !== 'string' || !caso.id.startsWith('bateria:' + mapa.topico + ':')) problemas.push('id fora do padrão: ' + caso.id);
    else if (porId.has(caso.id)) problemas.push('id repetido: ' + caso.id);
    porId.set(caso.id, caso);
  }

  const exemplosDoMaterial = new Set();
  for (const ramo of mapa.ramos) {
    for (const node of [ramo, ...nosInferiores(ramo).map(no => no.node)]) {
      for (const sequencia of sequencias(node.x?.ex, COPIA_DE_CASO)) exemplosDoMaterial.add(sequencia);
    }
  }
  const outrasAtividades = new Set(), outrasAssertivas = new Set();
  for (const texto of textosExistentes) {
    for (const sequencia of sequencias(texto, COPIA_DE_CASO)) outrasAtividades.add(sequencia);
    for (const sequencia of sequencias(texto, COPIA_DE_ASSERTIVA)) outrasAssertivas.add(sequencia);
  }

  const casosVistos = new Map();
  for (const caso of casos) {
    const id = caso.id;
    const no = nosPorRamo.get(caso.ramo)?.get(caso.no);
    if (!ramos.has(caso.ramo)) acusar(id, 'ramo não é um nível 2 do mapa: ' + caso.ramo);
    else if (!no) acusar(id, 'nó não é descendente do ramo no mapa: ' + caso.no);
    for (const campo of CAMPOS_DE_TEXTO) {
      if (typeof caso[campo] !== 'string' || !caso[campo].trim()) acusar(id, 'campo vazio: ' + campo);
    }
    if (!['C', 'E'].includes(caso.gabarito)) acusar(id, 'gabarito deve ser C ou E');
    else if (!mechanismForKey(caso.mecanismo, caso.gabarito)) acusar(id, 'mecanismo ' + caso.mecanismo + ' não combina com o gabarito ' + caso.gabarito);
    if (caso.origem !== 'inédito Claude') acusar(id, 'origem deve ser "inédito Claude"');
    if (typeof caso.fonteVerificada !== 'boolean') acusar(id, 'fonteVerificada deve ser true ou false');
    if (palavras(caso.caso).length < 20) acusar(id, 'caso sem contexto concreto (menos de 20 palavras)');
    const tamanho = palavras(caso.assertiva).length;
    if (tamanho < 12 || tamanho > 45) acusar(id, 'assertiva com ' + tamanho + ' palavras (esperado: 12 a 45)');

    const qualidade = questionQualityProblems({
      statement: enunciadoDoCaso(caso), key: caso.gabarito, explanation: caso.comentario, basis: caso.ref,
      mecanismo: caso.mecanismo, correcaoMinima: caso.correcaoMinima, trechoDecisivo: caso.trechoDecisivo,
    });
    for (const problema of qualidade.problems) acusar(id, 'portão de qualidade: ' + problema.code);
    if (no && caso.trechoDecisivo && !plano(textoDoNo(no.node)).includes(plano(caso.trechoDecisivo))) {
      acusar(id, 'trechoDecisivo não está literalmente no texto do nó ' + caso.no);
    }

    const copiaDoMaterial = trechoCopiado(caso.caso, exemplosDoMaterial, COPIA_DE_CASO);
    if (copiaDoMaterial) acusar(id, 'caso repete exemplo do material: «' + copiaDoMaterial + '»');
    const copiaDeAtividade = trechoCopiado(caso.caso, outrasAtividades, COPIA_DE_CASO);
    if (copiaDeAtividade) acusar(id, 'caso repete outra atividade ou item do kit: «' + copiaDeAtividade + '»');
    const copiaDeAssertiva = trechoCopiado(caso.assertiva, outrasAssertivas, COPIA_DE_ASSERTIVA);
    if (copiaDeAssertiva) acusar(id, 'assertiva repete outra atividade ou item do kit: «' + copiaDeAssertiva + '»');

    const base = caso.varianteDe ? porId.get(caso.varianteDe) : null;
    if (caso.varianteDe) {
      if (!base || base.varianteDe) acusar(id, 'varianteDe não aponta para um caso-base');
      else {
        if (base.ramo !== caso.ramo || base.no !== caso.no) acusar(id, 'cenário em nó diferente do caso-base');
        if (plano(base.assertiva) !== plano(caso.assertiva)) acusar(id, 'cenário deve manter a assertiva do caso-base');
        if (base.gabarito === caso.gabarito) acusar(id, 'cenário não muda o gabarito do caso-base');
        if (plano(base.caso) === plano(caso.caso)) acusar(id, 'cenário não altera a situação do caso-base');
      }
      if (typeof caso.cenario?.condicaoAlterada !== 'string' || !caso.cenario.condicaoAlterada.trim()) acusar(id, 'cenário sem condicaoAlterada');
    } else {
      if (caso.cenario != null) acusar(id, 'caso-base deve ter cenario nulo');
      const chave = plano(caso.caso);
      if (casosVistos.has(chave)) acusar(id, 'mesma situação do caso ' + casosVistos.get(chave));
      casosVistos.set(chave, id);
      const copiaDeOutroCaso = casos.find(outro => outro !== caso && !outro.varianteDe && outro.id < id &&
        trechoCopiado(caso.caso, sequencias(outro.caso, COPIA_DE_ASSERTIVA), COPIA_DE_ASSERTIVA));
      if (copiaDeOutroCaso) acusar(id, 'contexto repetido do caso ' + copiaDeOutroCaso.id);
    }
  }

  // Cobertura: nenhum nó inferior sem caso-base; toda bateria com ao menos um cenário.
  for (const ramo of mapa.ramos) {
    const nos = nosPorRamo.get(ramo.id);
    if (!nos.size) continue;
    const doRamo = casos.filter(caso => caso.ramo === ramo.id);
    for (const no of nos.values()) {
      if (!doRamo.some(caso => caso.no === no.id && !caso.varianteDe)) problemas.push(ramo.id + ': nó sem caso: ' + no.id);
    }
    if (!doRamo.some(caso => caso.varianteDe)) problemas.push(ramo.id + ': bateria sem cenário');
  }

  // Equilíbrio do gabarito nos casos-base, para o padrão de resposta não entregar o item.
  const bases = casos.filter(caso => !caso.varianteDe);
  const certos = bases.filter(caso => caso.gabarito === 'C').length;
  if (bases.length >= 6 && (certos < bases.length * 0.35 || certos > bases.length * 0.65)) {
    problemas.push('gabaritos desequilibrados nos casos-base: ' + certos + ' C em ' + bases.length);
  }
  return problemas;
}

// ---------- Baterias prontas para o catálogo ----------

// Casos de um ramo na ordem do mapa; cada cenário vem logo depois do seu caso-base.
export function casosDoRamo(ramo, casos) {
  const doRamo = casos.filter(caso => caso.ramo === ramo.id);
  return nosInferiores(ramo).flatMap(no => doRamo.filter(caso => caso.no === no.id && !caso.varianteDe)
    .flatMap(base => [base, ...doRamo.filter(caso => caso.varianteDe === base.id)])
    .map(caso => ({ ...caso, noTitulo: no.titulo, noNivel: no.nivel })));
}

export const batteryTaskId = (topicId, ramoId) => 'bateria:' + topicId + ':' + idCurto(ramoId);

function montarBaterias({ subjectId, rotulo, mapa, bateria }) {
  return mapa.ramos.flatMap(ramo => {
    const casos = casosDoRamo(ramo, bateria.casos);
    if (!casos.length) return [];
    const modelId = batteryTaskId(mapa.topico, ramo.id);
    return [{
      subjectId, topicId: mapa.topico, nodeId: ramo.id, modelId,
      label: 'Bateria · ' + ramo.t,
      battery: { id: modelId, kit: rotulo, nucleo: mapa.centro, ramoId: ramo.id, ramoTitulo: ramo.t,
        nos: nosInferiores(ramo).length, casos },
      items: [],
    }];
  });
}

export const BATTERY_ACTIVITIES = BATTERY_KITS.flatMap(montarBaterias);

export const BATTERY_TASKS = BATTERY_ACTIVITIES.map(activity => ({
  id: activity.modelId, modelId: activity.modelId, title: activity.label, group: activity.battery.kit,
}));

// A bateria vem do kit canônico checado em teste; só exige que o tópico esteja no edital da conta.
export function recommendBattery(activity, subjects) {
  const { subjectId, topicId, battery } = activity;
  if (!subjects?.some(subject => subject.id === subjectId && subject.topics?.some(topic => topic.id === topicId))) {
    return { status: 'review', reason: 'O tópico não está disponível no edital desta conta.' };
  }
  return {
    status: 'recommended',
    model: { title: activity.label },
    reference: battery.kit + ' · ' + battery.ramoTitulo,
    sourceOrigin: 'curated-kit',
    reason: 'Um caso para cada nó abaixo deste ramo do mapa. O mapa salvo não foi alterado.',
    orientation: { nucleus: battery.nucleo, topic: battery.ramoTitulo },
  };
}

// ---------- Tentativas (somente acréscimo) ----------

const CASE_IDS = new Set(BATTERY_ACTIVITIES.flatMap(activity => activity.battery.casos.map(caso => caso.id)));
const tentativaValida = entrada => entrada && ['C', 'E'].includes(entrada.marked) && Number.isFinite(Date.parse(entrada.at));

// Lê o histórico do navegador. Entradas desconhecidas ou malformadas são ignoradas na leitura,
// mas continuam guardadas: `submitBatteryAttempt` devolve só o que deve ser acrescentado.
export function readBatteryAttempts(storage, key) {
  let bruto = {};
  try { bruto = JSON.parse(storage.getItem(key) || '{}') || {}; } catch { bruto = {}; }
  const tentativas = {};
  for (const id of CASE_IDS) {
    const lista = Array.isArray(bruto[id]) ? bruto[id].filter(tentativaValida) : [];
    if (lista.length) tentativas[id] = lista.map(({ marked, at }) => ({ marked, at }));
  }
  return tentativas;
}

// Acrescenta uma tentativa ao fim do histórico do caso. Nunca remove nem reescreve as anteriores.
export function submitBatteryAttempt(tentativas, caseId, marked, now) {
  if (!CASE_IDS.has(caseId) || !['C', 'E'].includes(marked) || !Number.isFinite(now?.getTime?.())) {
    throw new Error('Tentativa inválida.');
  }
  return { ...tentativas, [caseId]: [...(tentativas[caseId] ?? []), { marked, at: now.toISOString() }] };
}

// Grava preservando o que já estava na chave, inclusive ids que esta versão não conhece.
export function saveBatteryAttempt(storage, key, caseId, marked, now) {
  let bruto = {};
  try { bruto = JSON.parse(storage.getItem(key) || '{}') || {}; } catch { bruto = {}; }
  const atualizado = submitBatteryAttempt(readBatteryAttempts(storage, key), caseId, marked, now);
  const anteriores = Array.isArray(bruto[caseId]) ? bruto[caseId] : [];
  storage.setItem(key, JSON.stringify({ ...bruto, [caseId]: [...anteriores, atualizado[caseId].at(-1)] }));
  return atualizado;
}

// Resultado da rodada atual: `desde` marca o início da rodada (refazer a bateria não apaga o histórico).
export function resultadoDaBateria(battery, tentativas, desde = null) {
  const corte = desde ? Date.parse(desde) : -Infinity;
  const linhas = battery.casos.map(caso => {
    const ultima = (tentativas[caso.id] ?? []).filter(tentativa => Date.parse(tentativa.at) >= corte).at(-1) ?? null;
    return { id: caso.id, marked: ultima?.marked ?? null, ok: ultima ? ultima.marked === caso.gabarito : null };
  });
  const julgados = linhas.filter(linha => linha.marked);
  return { linhas, total: linhas.length, julgados: julgados.length, acertos: julgados.filter(linha => linha.ok).length };
}
