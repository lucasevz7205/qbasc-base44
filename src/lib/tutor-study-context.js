const MAX_TOTAL_CHARS = 24000;
const BUDGETS = {
  subjectOverview: 2200,
  mapHierarchy: 9500,
  sources: 4800,
  questions: 4200,
  flashcards: 3000,
};

function cleanText(value, max = 320) {
  if (Array.isArray(value)) return cleanText(value.filter(Boolean).join(' '), max);
  if (typeof value !== 'string') return '';
  const text = value.replace(/\s+/g, ' ').trim();
  if (!text) return '';
  return text.length > max ? text.slice(0, max - 1).trimEnd() + '…' : text;
}

function fitLines(lines, budget) {
  const out = [];
  let used = 0;
  for (const line of lines) {
    if (!line) continue;
    const cost = line.length + 1;
    if (used + cost > budget) {
      const remaining = budget - used;
      if (remaining > 60) out.push(line.slice(0, remaining - 1).trimEnd() + '…');
      break;
    }
    out.push(line);
    used += cost;
  }
  return out;
}

function formatMapHierarchy(maps, concepts) {
  const lines = [];
  for (const map of maps) {
    if (!map?.nodes?.length) continue;
    lines.push(`Mapa: ${cleanText(map.title, 140)}`);
    const childrenByParent = new Map();
    for (const node of map.nodes) {
      const key = node.parent || '__root__';
      if (!childrenByParent.has(key)) childrenByParent.set(key, []);
      childrenByParent.get(key).push(node);
    }
    const visited = new Set();
    const walk = (parentKey, depth) => {
      for (const node of childrenByParent.get(parentKey) || []) {
        if (visited.has(node.id)) continue;
        visited.add(node.id);
        const indent = '  '.repeat(Math.min(depth, 5));
        const concept = concepts?.[node.id];
        const summary = cleanText(concept?.summary, 240);
        const prime = cleanText(concept?.prime, 90);
        const extras = [
          prime ? `ideia-chave: ${prime}` : '',
          summary,
        ].filter(Boolean).join(' — ');
        lines.push(`${indent}- ${cleanText(node.label, 140)}${extras ? `: ${extras}` : ''}`);
        walk(node.id, depth + 1);
      }
    };
    walk('__root__', 0);
  }
  return fitLines(lines, BUDGETS.mapHierarchy);
}

function formatSources(topic, maps, concepts) {
  const lines = [];
  const seen = new Set();
  const addLine = (label, body) => {
    const key = (label + '|' + body).slice(0, 120);
    if (seen.has(key)) return;
    seen.add(key);
    lines.push(body ? `- ${label}: ${body}` : `- ${label}`);
  };

  for (const mat of topic?.resources?.materials || []) {
    const title = cleanText(mat.titulo || mat.nome || mat.tipo || 'Material', 120);
    const body = cleanText(
      [mat.descricao, mat.conteudo, mat.resumo, mat.referenceText].filter(Boolean),
      520,
    );
    addLine(title, body);
  }

  for (const item of topic?.resources?.revision || []) {
    if (!item) continue;
    if (typeof item === 'string') {
      addLine('Revisão', cleanText(item, 260));
      continue;
    }
    const title = cleanText(item.k || item.titulo || item.conceito || item.q || item.pergunta || 'Ponto de revisão', 100);
    const main = cleanText(item.regra || item.explicacao || item.texto || item.resposta || item.a, 240);
    const trap = cleanText(item.trap || item.pegadinha, 120);
    const src = cleanText(item.src, 80);
    const body = [main, trap ? `Pegadinha: ${trap}` : '', src ? `Fonte: ${src}` : ''].filter(Boolean).join(' | ');
    addLine(title, body);
  }

  for (const map of maps) {
    for (const node of map.nodes || []) {
      for (const src of concepts?.[node.id]?.sources || []) {
        const label = cleanText(src?.label || src, 160);
        if (label) addLine(`Fonte (${cleanText(node.label, 60)})`, label);
      }
    }
  }

  return fitLines(lines, BUDGETS.sources);
}

function formatQuestions(questions) {
  if (!questions.length) return [];
  // Prioriza questões com erro ou no caderno de erros para cobrir pontos sensíveis primeiro.
  const prioritized = [...questions].sort((a, b) => {
    const score = q => (q.response?.noCaderno ? 3 : 0) + (q.response?.erros > 0 ? 2 : 0) + (q.trap?.code ? 1 : 0);
    return score(b) - score(a);
  });
  const lines = [];
  for (const q of prioritized) {
    const trap = q.trap?.code ? ` [${q.trap.code}${q.trap.name ? ' ' + q.trap.name : ''}]` : '';
    const basis = cleanText(q.basis, 100);
    const expl = cleanText(q.explanation, 220);
    const stmt = cleanText(q.statement, 240);
    lines.push(
      `- (${q.key}${trap}) ${stmt}`
      + (expl ? ` → Justificativa: ${expl}` : '')
      + (basis ? ` (Base: ${basis})` : ''),
    );
  }
  return fitLines(lines, BUDGETS.questions);
}

function formatFlashcards(cards) {
  if (!cards.length) return [];
  const lines = cards.map(c => {
    const front = cleanText(c.front, 160);
    const back = cleanText(c.back, 220);
    const basis = cleanText(c.basis, 80);
    return `- P: ${front} | R: ${back}${basis ? ` (${basis})` : ''}`;
  });
  return fitLines(lines, BUDGETS.flashcards);
}

function formatSubjectOverview(subject) {
  if (!subject?.topics?.length) return [];
  const lines = subject.topics.map(t => {
    const r = t.resources || {};
    const counts = [
      r.maps?.length ? `${r.maps.length} mapa` : '',
      r.questions ? `${r.questions}Q` : '',
      r.cards ? `${r.cards}C` : '',
    ].filter(Boolean).join(', ');
    return `- ${t.num} · ${cleanText(t.title, 110)}${counts ? ` (${counts})` : ''}`;
  });
  return fitLines(lines, BUDGETS.subjectOverview);
}

/**
 * Monta um dossiê estruturado e limitado do tópico e da matéria selecionados
 * (hierarquia do mapa mental, fontes/materiais, questões e flashcards) para
 * o Arquiteto percorrer todo o conteúdo durante a tutoria.
 */
export function buildTutorStudyContext(qbData, subject, topic) {
  if (!qbData || (!subject && !topic)) return '';
  const topicId = topic?.id;
  const subjectId = subject?.id || topic?.subjectId;

  const topicMaps = topicId
    ? (qbData.mindMaps || []).filter(m => m.topicId === topicId)
    : (qbData.mindMaps || []).filter(m => m.subjectId === subjectId).slice(0, 4);

  const topicQuestions = topicId
    ? (qbData.questionBank || []).filter(q => q.topicId === topicId || q.relatedTopicIds?.includes(topicId))
    : (qbData.questionBank || []).filter(q => q.subjectId === subjectId);

  const topicCards = topicId
    ? (qbData.flashcards || []).filter(c => c.topicId === topicId)
    : (qbData.flashcards || []).filter(c => c.subjectId === subjectId);

  const sections = [];

  const mapLines = formatMapHierarchy(topicMaps, qbData.concepts);
  if (mapLines.length) {
    sections.push(`### Hierarquia do Mapa Mental (${topicMaps.length} mapa${topicMaps.length === 1 ? '' : 's'})\n${mapLines.join('\n')}`);
  }

  const sourceLines = formatSources(topic, topicMaps, qbData.concepts);
  if (sourceLines.length) {
    sections.push(`### Fontes, Materiais e Revisão\n${sourceLines.join('\n')}`);
  }

  const questionLines = formatQuestions(topicQuestions);
  if (questionLines.length) {
    sections.push(`### Questões do Tópico (${topicQuestions.length} no banco, amostra priorizada)\n${questionLines.join('\n')}`);
  }

  const cardLines = formatFlashcards(topicCards);
  if (cardLines.length) {
    sections.push(`### Flashcards do Tópico (${topicCards.length} no baralho)\n${cardLines.join('\n')}`);
  }

  const subjectLines = formatSubjectOverview(subject);
  if (subjectLines.length) {
    sections.push(`### Estrutura da Matéria (${cleanText(subject.name, 100)})\n${subjectLines.join('\n')}`);
  }

  const full = sections.join('\n\n').trim();
  return full.length > MAX_TOTAL_CHARS ? full.slice(0, MAX_TOTAL_CHARS - 1).trimEnd() + '…' : full;
}
// Server caller supplies passages read from the account's acervo, not browser summaries or titles.
export function cognitionSourceContext(passages) {
  return passages.map(({ id, titulo, texto }) => ({
    id: String(id).slice(0, 220), title: cleanText(titulo, 140), text: cleanText(texto, 1600).normalize('NFC'),
  })).filter(entry => entry.text.length >= 40);
}
