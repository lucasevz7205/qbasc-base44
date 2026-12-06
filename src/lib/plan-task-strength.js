import { LIMIAR_FORTE, MIN_RESPOSTAS_DISCIPLINA, MIN_RESPOSTAS_TOPICO, sinalDeContagem } from './navegador.js';

const normalize = value => String(value ?? '').normalize('NFD')
  .replace(/\p{M}/gu, '').toLowerCase().replace(/[^a-z0-9]+/g, ' ').trim();
const parts = num => String(num ?? '').split('.').map(part => parseInt(part, 10)).filter(Number.isFinite);
const compare = (a, b) => {
  for (let i = 0; i < Math.max(a.length, b.length); i++) {
    if (a[i] === undefined) return -1;
    if (b[i] === undefined) return 1;
    if (a[i] !== b[i]) return a[i] - b[i];
  }
  return 0;
};
const sum = (topics, field) => topics.reduce((total, topic) => total + (Number(topic[field]) || 0), 0);

// "LG 6.1", "LG 7.2–7.3", "LG 4–8", "RF 4" ou só a sigla ("LG"), no primeiro trecho do título.
const CODE = /^([A-Za-z]{2,3})(?:\s+(\d+(?:\.\d+)*)(?:\s*[–—-]\s*(\d+(?:\.\d+)*))?)?$/;

/**
 * Assuntos a que a meta se refere: um assunto, uma faixa de assuntos ou a matéria inteira.
 * Devolve null quando a meta não aponta para nada mensurável (ex.: "Após bloco 1 · Recuperação ativa").
 */
export function planTaskScope(task, subjects = []) {
  if (!task) return null;
  const sigla = subject => String(subject.short || subject.id || '').toUpperCase();
  const explicit = [task.topicId, task.raw?.topicId, task.raw?.topico].filter(id => typeof id === 'string' && id);
  for (const id of explicit) {
    for (const subject of subjects) {
      const topic = (subject.topics || []).find(item => item.id === id);
      if (topic) return { scope: 'topic', subject, topics: [topic], label: (sigla(subject) + ' ' + topic.num).trim() };
    }
  }
  const segments = String(task.title ?? '').split(/\s*·\s*/).map(segment => segment.trim()).filter(Boolean);
  if (segments.length > 1 && /^\d+$/.test(segments[0])) segments.shift();
  const code = segments[0]?.match(CODE);
  const coded = code ? subjects.find(subject => [subject.short, subject.id].some(name => normalize(name) && normalize(name) === normalize(code[1]))) : null;
  if (coded && code[2]) {
    const from = parts(code[2]), to = parts(code[3] ?? code[2]);
    const topics = (coded.topics || []).filter(topic => {
      const num = parts(topic.num);
      return num.length && compare(num.slice(0, from.length), from) >= 0 && compare(num.slice(0, to.length), to) <= 0;
    });
    // Código que não existe no edital não vira a matéria inteira: fica sem força.
    return topics.length ? { scope: topics.length === 1 ? 'topic' : 'topics', subject: coded, topics, label: segments[0] } : null;
  }
  const subject = coded || subjects.find(item => item.id === task.subjectId)
    || subjects.find(item => [item.id, item.name].some(name => normalize(name) && normalize(name) === normalize(task.subject)));
  return subject ? { scope: 'subject', subject, topics: subject.topics || [], label: subject.name } : null;
}

/** Taxa de erros geral (erradas / válidas) nos assuntos informados; null sem respostas. */
export function overallErrorRate(subjects = []) {
  const topics = subjects.flatMap(subject => subject.topics || []);
  const correct = sum(topics, 'correct'), wrong = sum(topics, 'wrong');
  return correct + wrong ? wrong / (correct + wrong) : null;
}

/**
 * Força do estudante no que a meta cobre, pelo mesmo sinal do Navegador (intervalo de Wilson).
 * Um assunto pede 8 respostas válidas; vários assuntos, 8 por assunto até o piso da matéria (30).
 */
export function planTaskStrength(task, subjects = [], taxaErroGeral = null) {
  const target = planTaskScope(task, subjects);
  if (!target) return null;
  const correct = sum(target.topics, 'correct'), wrong = sum(target.topics, 'wrong');
  const valid = correct + wrong;
  const minimo = target.scope === 'subject' ? MIN_RESPOSTAS_DISCIPLINA
    : Math.min(MIN_RESPOSTAS_DISCIPLINA, MIN_RESPOSTAS_TOPICO * target.topics.length);
  return {
    scope: target.scope, label: target.label, subjectId: target.subject.id, topicIds: target.topics.map(topic => topic.id),
    correct, wrong, valid, accuracy: valid ? (correct / valid) * 100 : null, minimo,
    sinal: sinalDeContagem(correct, wrong, taxaErroGeral, minimo),
  };
}

/** Força de cada meta, por id. `overall` define a média geral de erros (padrão: os mesmos assuntos). */
export function planTaskStrengths(tasks = [], subjects = [], overall = subjects) {
  const taxaErroGeral = overallErrorRate(overall);
  const cache = new Map();
  const out = new Map();
  for (const task of tasks) {
    const key = JSON.stringify([task.topicId, task.raw?.topicId, task.raw?.topico, task.subjectId, task.subject, task.title]);
    if (!cache.has(key)) cache.set(key, planTaskStrength(task, subjects, taxaErroGeral));
    const strength = cache.get(key);
    if (strength) out.set(task.id, strength);
  }
  return out;
}

const NOMES = { forte: 'Forte', fraco: 'Ponto fraco', 'sem-sinal': 'Sem sinal claro' };
const CURTOS = { forte: 'Forte', fraco: 'Fraco', 'sem-sinal': 'Sem sinal' };
const PORQUES = {
  forte: `mesmo no pior caso do intervalo de confiança, o acerto fica acima de ${Math.round(LIMIAR_FORTE * 100)}%`,
  fraco: 'mesmo no melhor caso do intervalo de confiança, a taxa de erros fica acima da sua média geral',
  'sem-sinal': 'o intervalo de confiança ainda não separa este resultado nem para forte nem para ponto fraco',
};

/** Texto do selo (`short`) e a explicação completa (`detail`) de uma força calculada. */
export function describeStrength(strength) {
  const alvo = strength.scope === 'subject' ? 'Matéria ' + strength.label : strength.label;
  if (!strength.valid) return { short: 'Sem respostas', detail: alvo + ': nenhuma resposta válida ainda.' };
  const pct = Math.round(strength.accuracy) + '%';
  const contagem = pct + ' de acertos em ' + strength.valid + (strength.valid === 1 ? ' resposta válida' : ' respostas válidas');
  if (!NOMES[strength.sinal]) {
    const faltam = Math.max(1, strength.minimo - strength.valid);
    return { short: pct + ' · amostra ' + strength.valid + '/' + strength.minimo,
      detail: `${alvo}: ${contagem}. Amostra insuficiente: ${faltam === 1 ? 'falta 1 resposta' : 'faltam ' + faltam + ' respostas'} para avaliar.` };
  }
  return { short: CURTOS[strength.sinal] + ' · ' + pct, detail: `${alvo}: ${contagem}. ${NOMES[strength.sinal]}: ${PORQUES[strength.sinal]}.` };
}
