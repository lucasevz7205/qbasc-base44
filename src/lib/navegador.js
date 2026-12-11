import { dailyQuestionPerformance } from './daily-question-performance.js';
import { ERROR_ORIGINS } from './question-feedback.js';

const formatter = new Intl.DateTimeFormat('sv-SE', { timeZone: 'America/Sao_Paulo', year: 'numeric', month: '2-digit', day: '2-digit' });
const day = value => {
  if (typeof value === 'string' && /^\d{4}-\d{2}-\d{2}$/.test(value)) return value;
  if (!value || !Number.isFinite(Date.parse(value))) return '';
  return formatter.format(new Date(value));
};
const delta = (d, days) => new Date(Date.parse(d + 'T12:00:00Z') + 86400000 * days).toISOString().slice(0, 10);
const monthStart = (d, back = 0) => {
  const [y, m] = d.split('-').map(Number);
  const index = y * 12 + (m - 1) - back;
  return Math.floor(index / 12) + '-' + String(index % 12 + 1).padStart(2, '0') + '-01';
};
/** Janelas de análise: semanal (7 + 7 dias) ou mensal (mês anterior e o anterior a ele), sempre até a véspera de `today`. */
export function janelaDe(today, tipo = 'semanal') {
  if (tipo === 'mensal') { const first = monthStart(today); return { start: monthStart(first, 2), cut: monthStart(first, 1), end: first }; }
  return { start: delta(today, -14), cut: delta(today, -7), end: today };
}
/** Data de referência do relatório devido: último sábado (semanal) ou dia 1 (mensal) até `today`. */
export function referenciaDe(today, tipo = 'semanal') {
  if (tipo === 'mensal') return monthStart(today);
  const weekday = new Date(today + 'T12:00:00Z').getUTCDay();
  return delta(today, -((weekday + 1) % 7));
}
const asList = value => Array.isArray(value) ? value : [];
const mark = value => String(value ?? '').trim().toUpperCase();
const exactTime = value => typeof value === 'string' && /T.*(?:Z|[+-]\d{2}:\d{2})$/i.test(value) ? Date.parse(value) : NaN;
const outcomes = { correct: 'C', wrong: 'E', blank: 'B' };
const knownOfficial = /(?:cebraspe|cespe|prova\s+real|oficial)/i;
const notOfficial = /n[ãa]o\s+oficial/i;
const invented = /in[eé]dit|sint[eé]tic|autor(?:al)?/i;
const gradeOrigin = origin => !origin ? undefined : invented.test(origin) ? 'inédito'
  : notOfficial.test(origin) ? undefined : knownOfficial.test(origin) ? 'oficial' : undefined;

// Limiares são hipóteses a calibrar com o histórico real (parecer de 27/11/2026, seção 5).
export const MIN_RESPOSTAS_TOPICO = 8;
export const MIN_RESPOSTAS_CONFIANCA = 20;
export const LIMIAR_FORTE = 0.7;
export const MIN_RESPOSTAS_DISCIPLINA = 30;
export const MIN_COMPARACAO = 20;
export const CAUSAS = Object.freeze(Object.keys(ERROR_ORIGINS));

/** Intervalo de Wilson (95%) para uma proporção k/n. */
export function wilson(k, n, z = 1.96) {
  if (!n) return null;
  const p = k / n, d = 1 + z * z / n, c = p + z * z / (2 * n);
  const m = z * Math.sqrt(p * (1 - p) / n + z * z / (4 * n * n));
  return { low: Math.max(0, (c - m) / d), high: Math.min(1, (c + m) / d) };
}

// Simulados vivem em coleção própria e não passam pelo histórico das questões.
function simuladoAttempts(simulados, meta, limits) {
  const out = [];
  for (const s of asList(simulados)) {
    if (s?.tipo !== 'obj') continue;
    const date = day(s.inicio) || day(s.data);
    const timestamp = exactTime(s.inicio);
    for (const item of asList(s.itens)) {
      if (!item?.qid) continue;
      const answer = mark(item.marcada) || 'B';
      const key = mark(item.gabarito || meta.get(item.qid)?.key);
      const result = answer === 'B' ? 'blank'
        : (answer === 'C' || answer === 'E') && (key === 'C' || key === 'E') ? (answer === key ? 'correct' : 'wrong') : null;
      if (!date) { limits.tentativasSemData++; continue; }
      if (!result) { limits.simuladoSemGabarito++; continue; }
      out.push({ qid: item.qid, result, date, confidence: undefined, timestamp, context: 'simulado' });
    }
  }
  return out;
}

export function navegadorExport(records, questions, today, { desde } = {}) {
  const meta = new Map(questions.map(q => [q.id, q]));
  const raw = Object.fromEntries(questions.map(q => [q.id, { gabarito: q.key ?? q.raw?.gabarito }]));
  const answers = Object.fromEntries(asList(records?.respostas).map(r => [r.qid ?? r.id, r]));
  const { attemptTimeline, aggregateOnly } = dailyQuestionPerformance({
    answers, questions: raw, rounds: asList(records?.rodadas), day, includeTimeline: true,
  });
  const limits = { tentativasSemData: 0, tentativasSemHorario: 0, simuladoSemGabarito: 0 };
  // Tentativas do histórico sem data válida não entram em nenhuma conta; aqui ao menos são contadas.
  for (const r of asList(records?.respostas)) {
    for (const h of asList(r?.hist)) if (h && mark(h.m) && !day(h.em)) limits.tentativasSemData++;
  }
  const history = new Map();
  let unknownTime = 0;
  const begin = desde || delta(today, -14);
  const causaPorTentativa = new Map();
  for (const j of asList(records?.justificativas)) {
    if (j?.qid && CAUSAS.includes(j.origem)) causaPorTentativa.set(j.qid + '|' + Date.parse(j.tentativaEm), j.origem);
  }
  for (const a of [...attemptTimeline, ...simuladoAttempts(records?.simulados, meta, limits)]) {
    const b = history.get(a.qid) || [];
    b.push(a);
    history.set(a.qid, b);
  }
  const respostas = [];
  for (const [id, entries] of history) {
    const attempts = entries.filter(a => a.date < today);
    if (!attempts.some(a => a.date >= begin)) continue;
    attempts.sort((a,b) => a.date.localeCompare(b.date) || a.timestamp - b.timestamp);
    const first = attempts[0];
    const sameDay = attempts.filter(a => a.date === first.date);
    // Uma tentativa histórica sem horário não pode ganhar precedência inventada.
    if (sameDay.some(a => !Number.isFinite(a.timestamp)) ||
        sameDay.some(a => a !== first && a.timestamp === first.timestamp && (a.result !== first.result || a.confidence !== first.confidence))) {
      unknownTime++;
      continue;
    }
    const q = meta.get(id);
    const mechanism = q?.raw?.mecanismo;
    const nodeRef = typeof q?.node === 'string' && q.node.trim() ? q.node.trim() : undefined;
    const temaRef = typeof q?.raw?.tema === 'string' && q.raw.tema.trim() ? q.raw.tema.trim() : undefined;
    for (const a of attempts) {
      if (a.date < begin && a !== first) continue;
      if (!Number.isFinite(a.timestamp)) { limits.tentativasSemHorario++; continue; }
      respostas.push({
        data: new Date(a.timestamp).toISOString(), itemId: id, topico: q?.topicId || 'sem-tópico',
        resultado: outcomes[a.result], confianca: a.confidence,
        origem: gradeOrigin(q?.origin),
        mecanismo: typeof mechanism === 'string' && /^(?:F(?:10|[1-9])|V[0-4])$/.test(mechanism) ? mechanism : undefined,
        ...(nodeRef ? { no: nodeRef } : {}),
        ...(temaRef ? { tema: temaRef } : {}),
        ...(a.context === 'simulado' ? { contexto: 'simulado' } : {}),
        ...(a.result === 'wrong' && causaPorTentativa.has(id + '|' + a.timestamp) ? { causa: causaPorTentativa.get(id + '|' + a.timestamp) } : {}),
      });
    }
  }
  const aggregateCount = Object.entries(aggregateOnly).reduce((n,[d,c]) => n + (d >= begin && d < today ? c : 0), 0);
  return { versao: 1, fonte: 'QBAsc', respostas, limites: { itensSemOrdemConfirmada: unknownTime, tentativasApenasEmTotais: aggregateCount, ...limits } };
}

function summary(rows) {
  const C = rows.filter(r => r.resultado === 'C').length;
  const E = rows.filter(r => r.resultado === 'E').length;
  const confident = rows.filter(r => r.confianca === 3 && r.resultado !== 'B');
  return { n: rows.length, C, E, B: rows.length - C - E, liquida: C - E,
    certezaN: confident.length, certezaErros: confident.filter(r => r.resultado === 'E').length };
}

// Primeira tentativa de cada item nos 14 dias que terminam ontem. Repetições são só contadas.
export function primeiras(respostas, today, janela = janelaDe(today)) {
  const { start, cut } = janela;
  const seen = new Set();
  const current = [], previous = [];
  let repetidas = 0;
  for (const r of [...respostas].sort((a,b) => Date.parse(a.data) - Date.parse(b.data))) {
    const d = day(r.data);
    if (!d || d >= today) continue;
    if (seen.has(r.itemId)) { if (d >= start) repetidas++; continue; }
    seen.add(r.itemId);
    if (d >= start) (d >= cut ? current : previous).push(r);
  }
  return { start, cut, current, previous, repetidas };
}

export function navegadorSemanal(respostas, today, janela = janelaDe(today)) {
  const { start, cut, current, previous, repetidas } = primeiras(respostas, today, janela);
  const groups = new Map();
  for (const r of current) {
    if (r.resultado !== 'E' || r.topico === 'sem-tópico') continue;
    const signal = groups.get(r.topico) || { topico:r.topico, erros:0, certeza:0 };
    signal.erros++;
    if (r.confianca === 3) signal.certeza++;
    groups.set(r.topico, signal);
  }
  const priorities = [...groups.values()].filter(x => x.certeza || x.erros >= 2)
    .sort((a,b) => b.certeza - a.certeza || b.erros - a.erros || a.topico.localeCompare(b.topico)).slice(0,3);
  const split = rows => Object.fromEntries(['oficial', 'inédito', 'não informado'].map(o => [o, summary(rows.filter(r => (r.origem || 'não informado') === o))]));
  const contextos = rows => ({ treino: summary(rows.filter(r => r.contexto !== 'simulado')), simulado: summary(rows.filter(r => r.contexto === 'simulado')) });
  return { atual: {...summary(current), de:cut, ate:delta(janela.end,-1), origens:split(current), contextos:contextos(current)},
    anterior: {...summary(previous), de:start, ate:delta(cut,-1), origens:split(previous), contextos:contextos(previous)}, repetidas, priorities };
}

function countRows(rows) {
  const C = rows.filter(r => r.resultado === 'C').length;
  const E = rows.filter(r => r.resultado === 'E').length;
  const answered = rows.filter(r => r.resultado !== 'B');
  const certeza = answered.filter(r => r.confianca === 3);
  return {
    n: rows.length, C, E, B: rows.length - C - E,
    certezaN: certeza.length, certezaErros: certeza.filter(r => r.resultado === 'E').length,
    semConfianca: answered.filter(r => ![1, 2, 3].includes(r.confianca)).length,
    simulado: rows.filter(r => r.contexto === 'simulado').length,
    causas: Object.fromEntries(CAUSAS.map(c => [c, rows.filter(r => r.resultado === 'E' && r.causa === c).length])),
  };
}

/** Completa contagens com taxas, intervalo e causa dominante. Serve a linhas brutas e a contagens salvas. */
export function finishStats(base) {
  const validas = base.C + base.E;
  const errosComCausa = Object.values(base.causas || {}).reduce((a, b) => a + b, 0);
  const [topCausa, topN] = Object.entries(base.causas || {}).sort((a, b) => b[1] - a[1])[0] || [null, 0];
  const causaDominante = !base.E ? null : errosComCausa >= 2 && topN / errosComCausa > 0.5 ? topCausa : 'indeterminada';
  return {
    ...base, validas,
    taxaErro: validas ? base.E / validas : null,
    acerto: validas ? base.C / validas : null,
    intervaloAcerto: wilson(base.C, validas),
    errosComCausa, causaDominante,
  };
}

const topicStats = rows => finishStats(countRows(rows));

function sinalDe(s, geral, minimo) {
  if (s.validas < minimo) return 'insuficiente';
  const erroMin = 1 - s.intervaloAcerto.high;
  return geral.taxaErro !== null && erroMin > geral.taxaErro ? 'fraco' : s.intervaloAcerto.low > LIMIAR_FORTE ? 'forte' : 'sem-sinal';
}
/** Mesmo critério de sinal do Navegador, aplicado a contagens já somadas de certas e erradas. */
export function sinalDeContagem(certas, erradas, taxaErroGeral = null, minimo = MIN_RESPOSTAS_TOPICO) {
  return sinalDe(finishStats({ C: certas, E: erradas }), { taxaErro: taxaErroGeral }, minimo);
}
const porRisco = (a, b) => (b.intervaloAcerto ? 1 - b.intervaloAcerto.high : 0) - (a.intervaloAcerto ? 1 - a.intervaloAcerto.high : 0)
  || b.E - a.E || String(a.topico ?? a.id).localeCompare(String(b.topico ?? b.id));

/** Tabela por tópico sobre as primeiras tentativas da janela (treino e simulado). */
export function navegadorTopicos(respostas, today, janela = janelaDe(today)) {
  const { start, current, previous } = primeiras(respostas, today, janela);
  const rows = [...previous, ...current];
  const geral = topicStats(rows);
  const byTopic = new Map();
  let semTopico = 0;
  for (const r of rows) {
    if (r.topico === 'sem-tópico') { semTopico++; continue; }
    byTopic.set(r.topico, [...(byTopic.get(r.topico) || []), r]);
  }
  const topicos = [...byTopic].map(([topico, group]) => {
    const s = topicStats(group);
    return { topico, ...s, sinal: sinalDe(s, geral, MIN_RESPOSTAS_TOPICO) };
  }).sort(porRisco);
  const calibracao = [1, 2, 3].map(nivel => {
    const x = summary(rows.filter(r => r.confianca === nivel && r.resultado !== 'B'));
    return { nivel, n: x.n, acerto: x.n ? x.C / x.n : null, amostraPequena: x.n < MIN_RESPOSTAS_CONFIANCA };
  });
  return { de: start, ate: delta(janela.end, -1), geral, topicos, semTopico, calibracao };
}

/** Agrega os tópicos por matéria do edital (subjects: [{ id, name, short, topics: [{ id }] }]). */
export function navegadorDisciplinas(resultado, subjects) {
  const owner = new Map(subjects.flatMap(s => s.topics.map(t => [t.id, s])));
  const groups = new Map();
  for (const t of resultado.topicos) {
    const subject = owner.get(t.topico);
    if (!subject) continue;
    const g = groups.get(subject.id) || { id: subject.id, nome: subject.name, short: subject.short, base: { n: 0, C: 0, E: 0, B: 0, certezaN: 0, certezaErros: 0, semConfianca: 0, simulado: 0, causas: Object.fromEntries(CAUSAS.map(c => [c, 0])) }, topicos: 0 };
    for (const k of ['n', 'C', 'E', 'B', 'certezaN', 'certezaErros', 'semConfianca', 'simulado']) g.base[k] += t[k];
    for (const c of CAUSAS) g.base.causas[c] += t.causas?.[c] || 0;
    g.topicos++;
    groups.set(subject.id, g);
  }
  return [...groups.values()].map(({ base, ...g }) => {
    const s = finishStats(base);
    return { ...g, ...s, sinal: sinalDe(s, resultado.geral, MIN_RESPOSTAS_DISCIPLINA) };
  }).sort(porRisco);
}

/** Compara as duas janelas; só conclui quando ambas têm volume mínimo. */
export function compararJanelas(semanal) {
  const { atual, anterior } = semanal;
  const conclusivo = atual.n >= MIN_COMPARACAO && anterior.n >= MIN_COMPARACAO;
  return { conclusivo, minimo: MIN_COMPARACAO, nAtual: atual.n, nAnterior: anterior.n };
}

/** Documento compacto para salvar: só contagens e códigos; textos e taxas são recalculados ao exibir. */
export function gerarRelatorio({ respostas, today, tipo = 'semanal' }) {
  const referencia = referenciaDe(today, tipo);
  const janela = janelaDe(referencia, tipo);
  const semanal = navegadorSemanal(respostas, referencia, janela);
  const topicos = navegadorTopicos(respostas, referencia, janela);
  const compacto = s => ({ n: s.n, C: s.C, E: s.E, B: s.B, liquida: s.liquida, certezaN: s.certezaN, certezaErros: s.certezaErros,
    simulado: s.contextos?.simulado.n || 0, de: s.de, ate: s.ate });
  return {
    versao: 1, id: tipo + '-' + referencia, tipo, referencia, gerado: today,
    periodo: { de: janela.start, ate: delta(janela.end, -1) },
    placar: { atual: compacto(semanal.atual), anterior: compacto(semanal.anterior), repetidas: semanal.repetidas },
    semTopico: topicos.semTopico,
    topicos: topicos.topicos.slice(0, 80).map(t => [t.topico, t.C, t.E, t.B, t.certezaN, t.certezaErros, t.semConfianca, t.simulado, ...CAUSAS.map(c => t.causas[c])]),
  };
}

/** Reconstrói as estatísticas completas a partir do documento salvo. */
export function expandirRelatorio(doc, subjects = []) {
  const topicos = asList(doc?.topicos).map(row => {
    const [topico, C, E, B, certezaN, certezaErros, semConfianca, simulado, ...causas] = row;
    return { topico, ...finishStats({ n: C + E + B, C, E, B, certezaN, certezaErros, semConfianca, simulado,
      causas: Object.fromEntries(CAUSAS.map((c, i) => [c, causas[i] || 0])) }) };
  });
  const base = { n: 0, C: 0, E: 0, B: 0, certezaN: 0, certezaErros: 0, semConfianca: 0, simulado: 0, causas: Object.fromEntries(CAUSAS.map(c => [c, 0])) };
  for (const t of topicos) {
    for (const k of ['n', 'C', 'E', 'B', 'certezaN', 'certezaErros', 'semConfianca', 'simulado']) base[k] += t[k];
    for (const c of CAUSAS) base.causas[c] += t.causas[c];
  }
  const geral = finishStats(base);
  const lista = topicos.map(t => ({ ...t, sinal: sinalDe(t, geral, MIN_RESPOSTAS_TOPICO) })).sort(porRisco);
  const { atual, anterior } = doc.placar;
  return { ...doc, geral, topicos: lista, disciplinas: navegadorDisciplinas({ topicos: lista, geral }, subjects),
    comparacao: compararJanelas({ atual, anterior }) };
}

// Erros e recuperação: todas as tentativas da janela atual, não só a primeira.
// Recuperação só conta acerto posterior ao erro em pelo menos 2 dias; repetir no mesmo dia gera memória, não aprendizado.
export const DIAS_RECUPERACAO = 2;
export const META_ACERTO = 0.8;

export function analiseErros(respostas, today, janela = janelaDe(today)) {
  const { start, cut, end } = janela;
  const inWindow = respostas.filter(r => { const d = day(r.data); return d && d >= start && d < end && d < today; });
  const current = inWindow.filter(r => day(r.data) >= cut);
  // Pareto: erros de todas as tentativas da janela atual, por assunto, por dano líquido (erro com certeza pesa 2) e por mecanismo/causa.
  const porTopico = new Map();
  const porMecanismo = new Map();
  const porCausa = new Map();
  for (const r of current) {
    if (r.resultado !== 'E' || r.topico === 'sem-tópico') continue;
    const isCerteza = r.confianca === 3 ? 1 : 0;
    const pesoDano = 1 + isCerteza;
    const g = porTopico.get(r.topico) || { topico: r.topico, erros: 0, certeza: 0, dano: 0, _mecs: new Map(), _causas: new Map() };
    g.erros++;
    g.certeza += isCerteza;
    g.dano += pesoDano;
    if (r.mecanismo) {
      g._mecs.set(r.mecanismo, (g._mecs.get(r.mecanismo) || 0) + 1);
      const m = porMecanismo.get(r.mecanismo) || { codigo: r.mecanismo, erros: 0, certeza: 0, dano: 0, topicosSet: new Set() };
      m.erros++;
      m.certeza += isCerteza;
      m.dano += pesoDano;
      m.topicosSet.add(r.topico);
      porMecanismo.set(r.mecanismo, m);
    }
    if (r.causa && CAUSAS.includes(r.causa)) {
      g._causas.set(r.causa, (g._causas.get(r.causa) || 0) + 1);
      const c = porCausa.get(r.causa) || { codigo: r.causa, erros: 0, certeza: 0, dano: 0, topicosSet: new Set() };
      c.erros++;
      c.certeza += isCerteza;
      c.dano += pesoDano;
      c.topicosSet.add(r.topico);
      porCausa.set(r.causa, c);
    }
    porTopico.set(r.topico, g);
  }
  const topEntry = map => {
    const [k, n] = [...map.entries()].sort((a, b) => b[1] - a[1] || String(a[0]).localeCompare(String(b[0])))[0] || [null, 0];
    return [k, n];
  };
  const topicosBase = [...porTopico.values()].map(({ _mecs, _causas, ...g }) => {
    const [mecanismoDominante, mecanismoErros] = topEntry(_mecs);
    const [causaDominante, causaErros] = topEntry(_causas);
    return {
      ...g,
      mecanismoDominante,
      mecanismoErros,
      causaDominante,
      causaErros,
    };
  });
  const totalErros = topicosBase.reduce((a, g) => a + g.erros, 0);
  const totalDano = topicosBase.reduce((a, g) => a + g.dano, 0);
  let acumulado = 0;
  const pareto = [...topicosBase].sort((a, b) => b.erros - a.erros || b.certeza - a.certeza || a.topico.localeCompare(b.topico))
    .map(g => { acumulado += g.erros; return { ...g, fracao: g.erros / totalErros, acumulada: acumulado / totalErros }; });
  // Conjunto que cobre 80% dos erros: é onde a meta de acerto é medida.
  const foco = new Set();
  for (const g of pareto) { foco.add(g.topico); if (g.acumulada >= META_ACERTO) break; }
  // Pareto ponderado pelo dano na nota líquida (erro com certeza = 2, erro comum = 1).
  let acumDano = 0;
  const paretoDano = [...topicosBase].sort((a, b) => b.dano - a.dano || b.certeza - a.certeza || b.erros - a.erros || a.topico.localeCompare(b.topico))
    .map(g => {
      acumDano += g.dano;
      return {
        ...g,
        fracao: totalDano ? g.dano / totalDano : 0,
        acumulada: totalDano ? acumDano / totalDano : 0,
        fracaoErros: totalErros ? g.erros / totalErros : 0,
      };
    });
  const focoDano = new Set();
  for (const g of paretoDano) { focoDano.add(g.topico); if (g.acumulada >= META_ACERTO) break; }
  // Pareto transversal de mecanismos de armadilha (F1–F10 / V1–V4) e de causas de erro.
  const totalErrosMecanismo = [...porMecanismo.values()].reduce((a, m) => a + m.erros, 0);
  let acumMec = 0;
  const paretoMecanismos = [...porMecanismo.values()]
    .sort((a, b) => b.dano - a.dano || b.erros - a.erros || a.codigo.localeCompare(b.codigo))
    .map(({ topicosSet, ...m }) => {
      acumMec += m.erros;
      return {
        ...m,
        topicos: [...topicosSet],
        fracao: totalErrosMecanismo ? m.erros / totalErrosMecanismo : 0,
        acumulada: totalErrosMecanismo ? acumMec / totalErrosMecanismo : 0,
      };
    });
  const focoMecanismos = [];
  for (const m of paretoMecanismos) { focoMecanismos.push(m.codigo); if (m.acumulada >= META_ACERTO) break; }
  const totalErrosCausa = [...porCausa.values()].reduce((a, c) => a + c.erros, 0);
  let acumCausa = 0;
  const paretoCausas = [...porCausa.values()]
    .sort((a, b) => b.dano - a.dano || b.erros - a.erros || a.codigo.localeCompare(b.codigo))
    .map(({ topicosSet, ...c }) => {
      acumCausa += c.erros;
      return {
        ...c,
        topicos: [...topicosSet],
        fracao: totalErrosCausa ? c.erros / totalErrosCausa : 0,
        acumulada: totalErrosCausa ? acumCausa / totalErrosCausa : 0,
      };
    });
  const focoCausas = [];
  for (const c of paretoCausas) { focoCausas.push(c.codigo); if (c.acumulada >= META_ACERTO) break; }
  // Recuperação: cada erro da janela atual, e se o mesmo item foi acertado depois, com pelo menos 2 dias de intervalo.
  const porItem = new Map();
  for (const r of inWindow) { const b = porItem.get(r.itemId) || []; b.push(r); porItem.set(r.itemId, b); }
  let errosComRetorno = 0, recuperados = 0;
  for (const r of current) {
    if (r.resultado !== 'E') continue;
    const minDay = delta(day(r.data), DIAS_RECUPERACAO);
    const later = (porItem.get(r.itemId) || []).filter(x => day(x.data) >= minDay && x.resultado !== 'B');
    if (!later.length) continue;
    errosComRetorno++;
    if (later.some(x => x.resultado === 'C')) recuperados++;
  }
  // Meta: acerto em primeiras tentativas da janela atual, só nos assuntos do foco.
  const seen = new Set();
  const primeirasAtuais = [];
  for (const r of [...inWindow].sort((a, b) => Date.parse(a.data) - Date.parse(b.data))) {
    if (seen.has(r.itemId)) continue;
    seen.add(r.itemId);
    if (day(r.data) >= cut) primeirasAtuais.push(r);
  }
  const focoRows = primeirasAtuais.filter(r => foco.has(r.topico) && r.resultado !== 'B');
  const acertoFoco = focoRows.length ? focoRows.filter(r => r.resultado === 'C').length / focoRows.length : null;
  // Mitigação: taxa de erro em primeiras tentativas por assunto, comparando as duas janelas.
  const primeirasAnteriores = [];
  seen.clear();
  for (const r of [...inWindow].sort((a, b) => Date.parse(a.data) - Date.parse(b.data))) {
    if (seen.has(r.itemId)) continue;
    seen.add(r.itemId);
    if (day(r.data) < cut) primeirasAnteriores.push(r);
  }
  const taxaPorTopico = rows => {
    const m = new Map();
    for (const r of rows) {
      if (r.resultado === 'B' || r.topico === 'sem-tópico') continue;
      const g = m.get(r.topico) || { validas: 0, E: 0 };
      g.validas++; if (r.resultado === 'E') g.E++;
      m.set(r.topico, g);
    }
    return m;
  };
  const antes = taxaPorTopico(primeirasAnteriores), agora = taxaPorTopico(primeirasAtuais);
  const mitigacao = pareto.map(g => {
    const a = antes.get(g.topico), b = agora.get(g.topico);
    const taxaAntes = a && a.validas >= MIN_RESPOSTAS_TOPICO ? a.E / a.validas : null;
    const taxaAgora = b && b.validas >= MIN_RESPOSTAS_TOPICO ? b.E / b.validas : null;
    return { topico: g.topico, taxaAntes, taxaAgora, variacao: taxaAntes !== null && taxaAgora !== null ? taxaAgora - taxaAntes : null };
  });
  return {
    de: cut, ate: delta(end, -1), totalErros, totalDano, pareto, foco: [...foco],
    paretoDano, focoDano: [...focoDano],
    paretoMecanismos, focoMecanismos, totalErrosMecanismo,
    paretoCausas, focoCausas, totalErrosCausa,
    recuperacao: { diasMinimos: DIAS_RECUPERACAO, errosComRetorno, recuperados, taxa: errosComRetorno ? recuperados / errosComRetorno : null },
    meta: { alvo: META_ACERTO, acertoFoco, nFoco: focoRows.length, atingiu: acertoFoco === null ? null : acertoFoco >= META_ACERTO },
    mitigacao,
  };
}

const normMicro = s => String(s || '')
  .normalize('NFD')
  .replace(/[\u0300-\u036f]/g, '')
  .toLowerCase()
  .replace(/\s+/g, ' ')
  .trim();

const limparRotuloSubtopico = s => {
  const raw = String(s || '').trim();
  if (!raw) return '';
  const partes = raw.split(/\s+(?:-|–|—|·)\s+/);
  const candidato = partes.length >= 2 && partes[0].length <= 48 ? partes.slice(1).join(' — ').trim() : raw;
  return candidato.slice(0, 120);
};

/**
 * Análise micro dentro de cada assunto: agrupa tentativas válidas por nó do mapa mental ou tema/subtópico
 * para revelar pontos fracos concentrados — inclusive os mascarados por uma média geral boa no assunto.
 */
export function analiseMicroSubtopicos(respostas, today, {
  janela = janelaDe(today),
  mapNodes = [],
  mindMaps = [],
  questions = [],
  topicosAnalise = null,
} = {}) {
  const { current, previous } = primeiras(respostas, today, janela);
  const rows = [...previous, ...current];
  const nodeById = new Map(asList(mapNodes).filter(n => n?.id).map(n => [n.id, n]));
  const rootIds = new Set(asList(mindMaps).map(m => m?.id).filter(Boolean));
  const macroStats = new Map();
  if (topicosAnalise?.topicos) {
    for (const t of topicosAnalise.topicos) macroStats.set(t.topico, t);
  } else {
    const porMacro = new Map();
    for (const r of rows) {
      if (r.topico === 'sem-tópico' || r.resultado === 'B') continue;
      const g = porMacro.get(r.topico) || { C: 0, E: 0 };
      if (r.resultado === 'C') g.C++;
      else if (r.resultado === 'E') g.E++;
      porMacro.set(r.topico, g);
    }
    for (const [topico, g] of porMacro) {
      const validas = g.C + g.E;
      macroStats.set(topico, { validas, acerto: validas ? g.C / validas : null });
    }
  }

  const grupos = new Map();
  for (const r of rows) {
    if (r.topico === 'sem-tópico' || r.resultado === 'B') continue;
    const temNoEspecifico = Boolean(r.no && !rootIds.has(r.no) && nodeById.has(r.no));
    const nodeObj = temNoEspecifico ? nodeById.get(r.no) : null;
    const temaLimpo = limparRotuloSubtopico(r.tema);
    const subtopico = (nodeObj?.label || temaLimpo || '').trim();
    if (!subtopico) continue;
    const microKey = temNoEspecifico ? `node:${r.no}` : `tema:${normMicro(subtopico)}`;
    const chave = `${r.topico}|${microKey}`;
    const g = grupos.get(chave) || {
      topico: r.topico,
      nodeId: temNoEspecifico ? r.no : null,
      subtopico: subtopico.slice(0, 120),
      validas: 0,
      C: 0,
      E: 0,
      certezaN: 0,
      certezaErros: 0,
      dano: 0,
      _mecs: new Map(),
      _causas: new Map(),
      _itensVistos: new Set(),
    };
    g.validas++;
    if (r.itemId) g._itensVistos.add(r.itemId);
    if (r.resultado === 'C') {
      g.C++;
      if (r.confianca === 3) g.certezaN++;
    } else if (r.resultado === 'E') {
      g.E++;
      const isCerteza = r.confianca === 3 ? 1 : 0;
      if (isCerteza) { g.certezaN++; g.certezaErros++; }
      g.dano += 1 + isCerteza;
      if (r.mecanismo) g._mecs.set(r.mecanismo, (g._mecs.get(r.mecanismo) || 0) + 1);
      if (r.causa && CAUSAS.includes(r.causa)) g._causas.set(r.causa, (g._causas.get(r.causa) || 0) + 1);
    }
    grupos.set(chave, g);
  }

  const ativos = asList(questions).filter(q => ['C', 'E'].includes(q?.key) && q?.statusConfronto !== 'divergencia_bloqueada');
  const topMap = map => ([...map.entries()].sort((a, b) => b[1] - a[1] || String(a[0]).localeCompare(String(b[0])))[0]?.[0] || null);

  const candidatos = [];
  for (const { _mecs, _causas, _itensVistos, ...g } of grupos.values()) {
    if (!(g.E >= 2 || (g.E >= 1 && g.certezaErros >= 1 && g.validas >= 2))) continue;
    const acerto = g.validas ? g.C / g.validas : null;
    const taxaErro = g.validas ? g.E / g.validas : null;
    const macro = macroStats.get(g.topico);
    const acertoTopico = macro?.acerto ?? null;
    const validasTopico = macro?.validas ?? g.validas;
    // Ponto fraco mascarado: o assunto macro parece bem (>= 65%), mas este subtópico concentra erro ou erro com certeza.
    const mascarado = Boolean(
      acertoTopico !== null &&
      acertoTopico >= 0.65 &&
      validasTopico > g.validas &&
      acerto !== null &&
      acerto <= 0.6 &&
      (acertoTopico - acerto >= 0.15 || g.certezaErros >= 1),
    );
    const subNorm = normMicro(g.subtopico);
    let questoesDisponiveis = 0;
    let questoesNovas = 0;
    if (ativos.length) {
      for (const q of ativos) {
        if (q.topicId !== g.topico && !asList(q.relatedTopicIds).includes(g.topico)) continue;
        const bateNo = Boolean(g.nodeId && q.node === g.nodeId);
        const bateTema = !g.nodeId && normMicro(limparRotuloSubtopico(q.raw?.tema)) === subNorm;
        if (!bateNo && !bateTema) continue;
        questoesDisponiveis++;
        const jaViu = _itensVistos.has(q.id) || Boolean(q.response?.ultimaMarcada || asList(q.response?.hist).length || Number(q.response?.tentativas) > 0);
        if (!jaViu) questoesNovas++;
      }
    }
    candidatos.push({
      ...g,
      acerto,
      taxaErro,
      acertoTopico,
      validasTopico,
      mascarado,
      mecanismoDominante: topMap(_mecs),
      causaDominante: topMap(_causas),
      questoesDisponiveis,
      questoesNovas,
    });
  }

  candidatos.sort((a, b) =>
    (b.dano + (b.mascarado ? 2 : 0)) - (a.dano + (a.mascarado ? 2 : 0)) ||
    b.certezaErros - a.certezaErros ||
    b.E - a.E ||
    (a.acerto ?? 1) - (b.acerto ?? 1) ||
    a.topico.localeCompare(b.topico) ||
    a.subtopico.localeCompare(b.subtopico),
  );

  return {
    pontosFracosMicro: candidatos.slice(0, 15),
    totalAnalisados: grupos.size,
    mascaradosCount: candidatos.filter(c => c.mascarado).length,
  };
}

/** Filtra questões do banco para um treino micro em um subtópico/nó específico, priorizando inéditas. */
export function filtrarQuestoesMicro(questionBank = [], { topicId, nodeId, subtopico } = {}) {
  const subNorm = normMicro(limparRotuloSubtopico(subtopico));
  const matches = asList(questionBank).filter(q => {
    if (!q?.id) return false;
    if (topicId && q.topicId !== topicId && !asList(q.relatedTopicIds).includes(topicId)) return false;
    if (nodeId && q.node === nodeId) return true;
    if (subNorm) {
      const temaQ = normMicro(limparRotuloSubtopico(q.raw?.tema));
      if (temaQ && (temaQ === subNorm || temaQ.includes(subNorm) || subNorm.includes(temaQ))) return true;
      if (Array.isArray(q.tags) && q.tags.some(t => normMicro(t).includes(subNorm))) return true;
    }
    return false;
  });
  const unseen = matches.filter(q => !(q.response?.ultimaMarcada || asList(q.response?.hist).length || Number(q.response?.tentativas) > 0));
  return unseen.length ? unseen : matches;
}

/** Filtra flashcards para revisão micro em um subtópico/nó específico. */
export function filtrarCartoesMicro(flashcards = [], { topicId, nodeId, subtopico } = {}) {
  const subNorm = normMicro(limparRotuloSubtopico(subtopico));
  return asList(flashcards).filter(c => {
    if (!c?.id) return false;
    if (topicId && c.topicId !== topicId) return false;
    if (nodeId && c.node === nodeId) return true;
    if (subNorm) {
      const temaC = normMicro(limparRotuloSubtopico(c.tema));
      if (temaC && (temaC === subNorm || temaC.includes(subNorm) || subNorm.includes(temaC))) return true;
    }
    return false;
  });
}