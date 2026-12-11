export const GAN_NODE_LIMIT = 3;

export function buildGanSource({ chosen, nodes, concepts, node, subjectName, count = GAN_NODE_LIMIT, dificuldades, keyMix }) {
  const byId = new Map(nodes.map(entry => [entry.id, entry]));
  const lineage = new Set([node.id]);
  const path = [node.label];
  for (let parent = byId.get(node.parent); parent && !lineage.has(parent.id); parent = byId.get(parent.parent)) {
    lineage.add(parent.id);
    path.unshift(parent.label);
  }
  const concept = concepts[node.id] || {};
  const sources = (Array.isArray(concept.sources) ? concept.sources : [])
    .map(source => typeof source === 'object' ? source?.label : source).filter(Boolean);
  const context = [
    concept.summary && `Resumo do nó (${node.label}): ${concept.summary}`,
    concept.example && `Exemplo do nó: ${concept.example}`,
    sources.length && `Fontes vinculadas: ${sources.join('; ')}`,
  ].filter(Boolean);
  const scopedNodes = [node, ...nodes.filter(n => n.id !== node.id && (lineage.has(n.id) || n.parent === node.id))];
  return {
    topicId: chosen.topicId,
    topicTitle: chosen.title.slice(0, 300),
    subjectName: (subjectName || chosen.subjectName || 'Matéria').slice(0, 200),
    targetNodeId: node.id,
    targetNodeLabel: node.label.slice(0, 240),
    targetNodePath: path.slice(-12).map(label => label.slice(0, 240)),
    count,
    ...(dificuldades ? { dificuldades } : {}),
    ...(keyMix ? { keyMix } : {}),
    mapa: {
      id: chosen.id,
      title: chosen.title.slice(0, 300),
      nodes: scopedNodes.slice(0, 100).map(n => ({
        id: n.id, parent: n.parent || null, label: n.label.slice(0, 240),
        summary: (concepts[n.id]?.summary || '').slice(0, 1500),
        example: (concepts[n.id]?.example || '').slice(0, 1000),
      })),
    },
    sourceContext: context.join('\n\n').slice(0, 7500),
  };
}

export function buildGanQuestionRecord(item, { chosen, node, queue = false }) {
  const statusLabel = item.revisaoManual ? "Aprovada em revisão manual"
    : item.statusConfronto === "refinada_gan" ? "Refinada pela GAN" : "Aprovada no teste cego";
  const scoreLabel = Number.isFinite(item.ganScore) ? `Score GAN ${item.ganScore}%` : "";
  const judgments = item.gabaritoGerador && item.gabaritoDiscriminador
    ? ` · Gerador: ${item.gabaritoGerador} × Discriminador Cego: ${item.gabaritoDiscriminador}` : '';
  const trap = {
    name: `${item.mecanismo} — ${item.mecanismoNome} (${statusLabel}${judgments})`,
    description: [
      item.correcaoMinima && `Ponto decisivo / correção mínima: ${item.correcaoMinima}`,
      item.teseGerador && `Tese avaliada: ${item.teseGerador}`,
      item.criticaAdversaria && `Parecer do Discriminador Cego: ${item.criticaAdversaria}`,
    ].filter(Boolean).join(" · "),
  };
  const explanation = [
    item.comentario,
    item.criticaAdversaria ? `Auditoria cega${scoreLabel ? " · " + scoreLabel : ""}: ${item.criticaAdversaria}` : "",
  ].filter(Boolean).join("\n\n");
  const tags = [
    item.nodeTitle || node.label,
    `${item.mecanismo} · ${item.mecanismoNome}`,
    statusLabel,
    scoreLabel,
    item.provedorDiscriminador === 'gemini' && 'Geração e revisão pelo Gemini',
    item.provedorDiscriminador === 'base44' && 'Geração e revisão pela Base44',
    item.provedorGerador === 'gpt' && 'Geração e revisão pelo GPT',
  ].filter(Boolean);
  return {
    id: item.id,
    code: item.code,
    ano: "GAN · CEBRASPE",
    cap: chosen.topicId,
    capNome: chosen.title,
    topico: chosen.topicId,
    tema: item.tema || node.label,
    enunciado: item.enunciado,
    gabarito: item.gabarito,
    ...(item.dificuldade ? { dificuldade: item.dificuldade } : {}),
    comentario: explanation,
    ref: item.trechoDecisivo ? `Trecho decisivo: ${item.trechoDecisivo}` : `Conceito: ${item.nodeTitle || node.label}`,
    origem: queue ? 'GAN · Mapa Mental · fila do Arquiteto' : 'GAN · Mapa Mental',
    mapaNoId: item.mapaNoId || node.id,
    mecanismo: item.mecanismo,
    mecanismoNome: item.mecanismoNome,
    correcaoMinima: item.correcaoMinima,
    trechoDecisivo: item.trechoDecisivo,
    ...(item.revisaoManual ? { revisaoManual: item.revisaoManual, gabaritoGerador: item.gabaritoGerador,
      gabaritoDiscriminador: item.gabaritoDiscriminador, veredictoDiscriminador: item.veredictoDiscriminador } : {}),
    criticaAdversaria: item.criticaAdversaria,
    ...(item.fundamentacaoCega ? { fundamentacaoCega: item.fundamentacaoCega } : {}),
    statusConfronto: item.statusConfronto,
    ganScore: item.ganScore,
    ...(item.provedorGerador ? { provedorGerador: item.provedorGerador } : {}),
    ...(item.provedorDiscriminador ? { provedorDiscriminador: item.provedorDiscriminador } : {}),
    tags,
    trap,
  };
}

export function centralGanRound(nodes, root, questions, perNode = GAN_NODE_LIMIT) {
  const byId = new Map(nodes.map(n => [n.id, n]));
  const candidates = nodes.filter(n => n.id !== root);
  const limit = Math.max(1, Math.min(GAN_NODE_LIMIT, Math.floor(Number(perNode) || GAN_NODE_LIMIT)));
  if (!candidates.length) {
    const rootNode = byId.get(root);
    return rootNode ? [{ target: rootNode, count: limit }] : [];
  }
  const counts = new Map();
  for (const q of questions || []) {
    const id = q.node || q.mapaNoId;
    if (byId.has(id)) counts.set(id, (counts.get(id) || 0) + 1);
  }
  return [...candidates]
    .sort((a, b) => (counts.get(a.id) || 0) - (counts.get(b.id) || 0))
    .map(target => ({ target, count: limit }));
}