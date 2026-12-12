import { analiseErros, janelaDe, MIN_RESPOSTAS_TOPICO, navegadorTopicos, wilson } from './navegador.js';
import { orientacaoEstudo, orientacaoProva } from './navegador-orientacao.js';
import { DATA_PROVA, ORIGEM_NAVEGADOR } from './navegador-planner.js';
import { distinctRoundQuestions, pickQuestionRound } from './study-session-rules.js';

export { availableNexoShortcutTopics as topicosComNexoNavegador } from './nexo/visual-revision-topics.js';

const DIA_MS = 86400000;
const asList = value => Array.isArray(value) ? value : [];
const dateOK = date => /^\d{4}-\d\d-\d\d$/.test(date ?? '') && !Number.isNaN(Date.parse(date + 'T12:00:00Z'))
  && new Date(date + 'T12:00:00Z').toISOString().slice(0, 10) === date;
const calendarioBrasilia = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit' });
const dia = value => typeof value !== 'string' ? '' : dateOK(value) ? value
  : Number.isFinite(Date.parse(value)) ? calendarioBrasilia.format(new Date(value)) : '';
const addDays = (date, n) => new Date(Date.parse(date + 'T12:00:00Z') + n * DIA_MS).toISOString().slice(0, 10);
const cap = (n, max) => Math.min(max, Math.max(0, Number(n) || 0));
const pares = list => new Map(list.map(item => [item.topico, item]));
const sameTopic = (t, id) => (t.topicId || t.raw?.topicId || t.raw?.topico) === id;
const ignorada = t => !!t.raw?.arquivadaEm;
const feita = t => t.status === 'done';
const diasMedicao = 2;

export const MIN_QUESTOES_COMPARACAO_NV = 5;

/** Do not suggest "new" questions already seen even in a simulado, a graded round, or older than the report window. */
function vistosNoEstudo(records, respostas) {
  const vistos = new Set(asList(respostas).map(row => row.itemId));
  for (const r of asList(records?.respostas)) {
    if (r.ultimaMarcada || asList(r.hist).length || Number(r.tentativas) > 0) vistos.add(r.qid ?? r.id);
  }
  for (const s of asList(records?.simulados)) for (const q of asList(s.itens)) if (q.marcada) vistos.add(q.qid);
  for (const r of asList(records?.rodadas)) for (const q of asList(r.itens)) if (q.marcada || q.m) vistos.add(q.qid ?? q.id);
  return vistos;
}

function primeiraValida(respostas, topicId, today) {
  const first = new Map();
  for (const row of asList(respostas).filter(r => dateOK(dia(r.data)) && dia(r.data) < today).sort((a, b) => Date.parse(a.data) - Date.parse(b.data))) {
    if (!first.has(row.itemId)) first.set(row.itemId, row);
  }
  return [...first.values()].filter(r => r.topico === topicId && ['C', 'E'].includes(r.resultado));
}

function quadro(rows) {
  const certas = rows.filter(r => r.resultado === 'C').length;
  return { n: rows.length, certas, acerto: rows.length ? certas / rows.length : null, intervalo: wilson(certas, rows.length) };
}

/** Compares logged first attempts around a completed revision; this is descriptive, not an effect attribution. */
export function medirAposRevisaoNavegador({ topicId, respostas, tasks, today }) {
  if (!dateOK(today)) return null;
  const realizada = asList(tasks).filter(t => !ignorada(t) && feita(t) && sameTopic(t, topicId) && t.type === 'revisao')
    .map(t => dia(t.raw?.concluidaEm || t.concluidaEm)).filter(d => dateOK(d) && d < today).sort().at(-1);
  if (!realizada || realizada < addDays(today, -14)) return null;
  const first = primeiraValida(respostas, topicId, today);
  const aPartir = addDays(realizada, diasMedicao);
  const antes = quadro(first.filter(r => dia(r.data) >= addDays(today, -14) && dia(r.data) < realizada));
  const depois = quadro(first.filter(r => dia(r.data) >= aPartir));
  const comparavel = antes.n >= MIN_QUESTOES_COMPARACAO_NV && depois.n >= MIN_QUESTOES_COMPARACAO_NV;
  return { realizada, aPartir, ate: addDays(today, -1), antes, depois, comparavel,
    delta: comparavel ? depois.acerto - antes.acerto : null };
}

// Incidência só é considerada com recorte explicitamente fornecido, fonte e n. Ausência fica neutra.
function incidenciaComFonte(incidencias, id) {
  const registro = incidencias instanceof Map ? incidencias.get(id) : Object.hasOwn(incidencias ?? {}, id) ? incidencias[id] : null;
  if (!Number.isInteger(registro?.itens) || !Number.isInteger(registro?.total) || registro.itens < 0 ||
      registro.total < 1 || registro.itens > registro.total || !/^https:\/\//i.test(registro.fonte ?? '')) return null;
  return { itens: registro.itens, total: registro.total, fonte: registro.fonte };
}

const acaoPara = (tipo, { subjectId, topicId, lista }) => tipo === 'questoes'
  ? { tipo, subjectId, topicId, questionIds: lista.slice(0, 8).map(q => q.id) }
  : { tipo, subjectId, topicId };

export function calcularPrioridadesNavegador({
  respostas = [], questions = [], records = {}, mindMaps = [], subjects = [], tasks = [], today,
  subjectId, topicId, nexoTopics = [], incidencias = {}, limite = 3,
}) {
  if (!dateOK(today)) return [];
  const janela = janelaDe(today);
  const analise = navegadorTopicos(respostas, today, janela);
  const erros = analiseErros(respostas, today, janela);
  const stats = pares(analise.topicos);
  const pareto = pares(erros.pareto);
  const mitigacao = pares(erros.mitigacao);
  const foco = new Set(erros.foco);
  const mapas = new Set(mindMaps.map(m => m.topicId));
  const nexo = new Set(nexoTopics);
  const vistos = vistosNoEstudo(records, respostas);
  const porTopico = new Map();
  for (const q of questions) {
    if (vistos.has(q.id) || q.statusConfronto === 'divergencia_bloqueada' || !['C', 'E'].includes(q.key)) continue;
    for (const id of new Set([q.topicId, ...asList(q.relatedTopicIds)].filter(Boolean))) {
      const group = porTopico.get(id) || [];
      group.push(q);
      porTopico.set(id, group);
    }
  }
  const candidatos = [];
  for (const materia of subjects) {
    if (subjectId && materia.id !== subjectId) continue;
    for (const t of materia.topics) {
      if (topicId && t.id !== topicId) continue;
      const statsDoTopico = stats.get(t.id);
      const n = statsDoTopico?.validas ?? 0;
      const e = statsDoTopico?.E ?? 0;
      const certeza = statsDoTopico?.certezaErros ?? 0;
      const suficiente = n >= MIN_RESPOSTAS_TOPICO;
      const taxaErro = n ? e / n : null;
      const baixoRisco = 1 - (statsDoTopico?.intervaloAcerto?.high ?? 1);
      const variacao = mitigacao.get(t.id)?.variacao ?? null;
      const emFoco = foco.has(t.id);
      const p = pareto.get(t.id);
      const incidencia = incidenciaComFonte(incidencias, t.id);
      const temMapa = mapas.has(t.id);
      const acaoRevisao = nexo.has(t.id) ? 'nexo' : temMapa ? 'mapa' : null;
      const elegiveis = pickQuestionRound(porTopico.get(t.id) || [], { subjectId: materia.id, topicId: t.id, filter: 'unseen' }, { unique: true });
      const lista = distinctRoundQuestions(elegiveis, { omitConflicts: true });
      const persistente = suficiente && (
        (certeza >= 2 && e >= 2) || (e >= 3 && (statsDoTopico.sinal === 'fraco' || taxaErro >= .35)) ||
        (e >= 2 && variacao !== null && variacao >= .1)
      );
      // If all actionable work is already on the schedule, still show the current recommendation;
      // the planner below will preserve the existing work instead of adding duplicates.
      if (!persistente && suficiente && !(emFoco && e >= 2 && taxaErro >= .2)) continue;
      if ((!persistente || !acaoRevisao) && !lista.length) continue;
      // Wilson avoids mistaking heavy training or 2/2 errors for confirmed weakness.
      const score = suficiente ? 100 + 60 * baixoRisco + 16 * taxaErro + 4 * Number(emFoco)
        + 3 * Math.min(3, certeza) + 4 * Math.max(0, variacao ?? 0) + (incidencia ? 6 * incidencia.itens / incidencia.total : 0)
        : 10 + 3 * Number(emFoco) + Math.min(4, n) + 2 * Math.min(2, certeza) + (incidencia ? 6 * incidencia.itens / incidencia.total : 0);
      const tipo = persistente ? 'recuperacao' : suficiente ? 'reforco' : 'diagnostico';
      const ids = { subjectId: materia.id, topicId: t.id, lista };
      const tipoAcao = persistente && acaoRevisao ? acaoRevisao : lista.length ? 'questoes' : acaoRevisao;
      const motivo = !suficiente ? `Amostra pequena: ${n}/${MIN_RESPOSTAS_TOPICO} respostas válidas. Faça questões nunca tentadas para diagnosticar.`
        : persistente ? (acaoRevisao ? 'Revise o conceito antes de medir novamente em questões que você nunca tentou.' : 'Não há mapa ou NEXO disponível: faça questões novas para localizar o erro.')
          : 'O assunto está no Pareto e tem erros em itens distintos. Reforce em questões novas.';
      const orientacao = statsDoTopico ? { prova: orientacaoProva(statsDoTopico), estudo: orientacaoEstudo(statsDoTopico) } : null;
      candidatos.push({
        topicId: t.id, subjectId: materia.id, titulo: t.title || t.titulo || t.id, materia: materia.name, tipo, score, motivo,
        acao: acaoPara(tipoAcao, ids), treino: lista.length ? acaoPara('questoes', ids) : null, revisao: acaoRevisao,
        orientacao,
        evidencias: { n, erros: e, taxaErro, certeza, totalCerteza: statsDoTopico?.certezaN ?? 0, suficiente,
          causaDominante: statsDoTopico?.causaDominante ?? null,
          intervaloAcerto: statsDoTopico?.intervaloAcerto ?? null,
          janela: { de: analise.de, ate: analise.ate },
          pareto: { de: erros.de, ate: erros.ate, foco: emFoco, erros: p?.erros ?? 0, totalErros: erros.totalErros }, incidencia },
      });
    }
  }
  return candidatos.sort((a, b) => b.score - a.score || a.topicId.localeCompare(b.topicId)).slice(0, Math.floor(cap(limite, 3)))
    .map(p => ({ ...p, medicao: medirAposRevisaoNavegador({ topicId: p.topicId, respostas, tasks, today }) }));
}

const etapasPara = p => [
  { tipo: 'questoes', etapa: 'exercicio', minutos: 20, rotulo: 'Exercício' },
  { tipo: 'revisao', etapa: 'revisao', minutos: 20, rotulo: 'Revisão' },
  { tipo: 'estudo', etapa: 'resumo', minutos: 15, rotulo: 'Resumo' },
  ...(p.tipo === 'recuperacao' ? [{ tipo: 'questoes', etapa: 'afericao', minutos: 20, rotulo: 'Aferição com questões novas' }] : []),
];
const legado = { questoes: 'exercicio', exercicio: 'exercicio', revisao: 'revisao', leitura: 'resumo', resumo: 'resumo' };
const etapaDe = t => t.raw?.etapaNavegador || legado[t.type];
const BASE_ID = 'qbasc-nv-foco-';

/** Preview only: never moves old tasks, and schedules the same topic on strictly different days. */
export function montarPlanoNavegador({ prioridades = [], tasks = [], archivedTasks = [], hours = [], today, provaEm = DATA_PROVA }) {
  if (!dateOK(today)) return { propostas: [], pendencias: [], vinculadas: [] };
  const agenda = asList(tasks).filter(t => !ignorada(t) && dateOK(t.date));
  const reservados = new Set([...asList(tasks), ...asList(archivedTasks)].map(t => t.id));
  const dias = Array.from({ length: 14 }, (_, i) => addDays(today, i)).filter(d => !dateOK(provaEm) || d < provaEm);
  const carga = new Map(dias.map(d => [d, agenda.filter(t => t.date === d).reduce((n, t) => n + cap(t.minutes, 1440), 0)]));
  const materias = new Map(dias.map(d => [d, new Set(agenda.filter(t => t.date === d).map(t => t.subjectId || t.subject))]));
  const propostas = [], pendencias = [], vinculadas = [];
  const curso = prioridades.map(p => ({ p, etapas: etapasPara(p), minimo: today, bloqueado: false }));
  for (let i = 0; i < 4; i++) {
    for (const c of curso) {
      const { p } = c;
      const etapa = c.etapas[i];
      if (!etapa || c.bloqueado) continue;
      const anteriores = agenda.filter(t => sameTopic(t, p.topicId) && etapaDe(t) === etapa.etapa &&
        (t.date >= today || (feita(t) && (i === 0 || t.date >= c.minimo) && t.date >= addDays(today, -7))))
        .sort((a, b) => a.date.localeCompare(b.date));
      const existente = anteriores.find(t => i === 0 || t.date >= c.minimo);
      if (existente) {
        vinculadas.push({ topicId: p.topicId, date: existente.date, etapa: etapa.etapa, id: existente.id });
        c.minimo = addDays(existente.date, 1);
        continue;
      }
      // An existing pending stage appears before a prerequisite or crowds the required spacing.
      const diaMaximo = agenda.filter(t => sameTopic(t, p.topicId) && t.date >= today && !feita(t) &&
        c.etapas.slice(i + 1).some(e => e.etapa === etapaDe(t)))
        .sort((a, b) => a.date.localeCompare(b.date))[0]?.date;
      const livres = dias.filter(d => d >= c.minimo && (!diaMaximo || d < diaMaximo) &&
        !agenda.some(t => t.date === d && sameTopic(t, p.topicId)) &&
        carga.get(d) + etapa.minutos <= Math.floor(cap(hours[new Date(d + 'T12:00:00Z').getUTCDay()], 24) * 60));
      const materia = p.subjectId || p.materia;
      const data = livres.find(d => !materias.get(d).has(materia) && !materias.get(d).has(p.materia)) || livres[0];
      if (!data || anteriores.some(t => !feita(t)) || ((etapa.etapa === 'exercicio' || etapa.etapa === 'afericao') && !p.treino)) {
        c.bloqueado = true;
        pendencias.push({ topicId: p.topicId, titulo: p.titulo, etapa: etapa.etapa,
          motivo: !p.treino ? 'Sem questões novas vinculadas.' : anteriores.length || diaMaximo ? 'As metas existentes não permitem esta sequência sem reagendar.' : 'Sem espaço no calendário antes da prova.' });
        continue;
      }
      const base = BASE_ID + today + '-' + p.topicId + '-' + etapa.etapa;
      let id = base;
      for (let n = 2; reservados.has(id); n++) id = base + '-' + n;
      reservados.add(id);
      propostas.push({ id,
        subjectId: p.subjectId, topicId: p.topicId, materia: p.materia, titulo: p.titulo, motivo: p.motivo, data, ...etapa });
      carga.set(data, carga.get(data) + etapa.minutos);
      materias.get(data).add(materia);
      c.minimo = addDays(data, 1);
    }
  }
  return { propostas: propostas.sort((a, b) => a.data.localeCompare(b.data)), pendencias, vinculadas };
}

export function registroMetaPrioridade(p, timestamp) {
  return {
    status: 'planejada', origem: ORIGEM_NAVEGADOR, etapaNavegador: p.etapa, criadoEm: timestamp, atualizadoEm: timestamp,
    titulo: p.rotulo + ': ' + p.titulo, materia: p.materia, tipo: p.tipo, data: p.data, minutos: p.minutos,
    topicId: p.topicId, topico: p.topicId, motivo: p.motivo,
  };
}
/** Supplements the existing ranking; never reclassifies question statistics or changes tasks. */
export function recomendarCognicao({ prioridades = [], evidence = [], subjects = [], now = new Date() }) {
  const rank = new Map(prioridades.map((p, i) => [p.topicId, { position: i, priority: p }]));
  const options = new Map(subjects.flatMap(s => s.topics.map(t => [t.id, { subjectId: s.id, title: t.title || t.id }])));
  const pesos = { corrigir: 7, pista: 7, evocar: 4, transferir: 4, revisar: 6, fonte: 1 };
  const list = evidence.flatMap(entry => {
    const topic = options.get(entry.topicId);
    if (!topic || !Object.hasOwn(pesos, entry.next) || (entry.dueAt && Date.parse(entry.dueAt) > +now && entry.next === 'revisar')) return [];
    const match = rank.get(entry.topicId);
    const score = pesos[entry.next] + (match ? Math.max(1, 4 - match.position) : 0);
    return [{ ...topic, ...entry, score, rankingReason: match?.priority.motivo ?? null }];
  });
  return list.sort((a, b) => b.score - a.score || a.topicId.localeCompare(b.topicId))[0] ?? null;
}
