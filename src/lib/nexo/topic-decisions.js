function validScenario(decision) {
  if (!decision || ['choices', 'options', 'answer', 'opcoes', 'correta'].some(key => Object.hasOwn(decision, key))) return false;
  if (typeof decision.question !== 'string' || !decision.question.trim()) return false;
  const tables = [decision.conditions, decision.inputs, decision.destinations];
  if (tables.some(table => !table || Array.isArray(table) || Object.entries(table).length < 2 ||
    Object.entries(table).some(([id, label]) => !/^[a-z0-9_-]+$/.test(id) || typeof label !== 'string' || !label.trim()))) return false;
  const targets = new Set();
  for (const condition of Object.keys(decision.conditions)) {
    for (const input of Object.keys(decision.inputs)) {
      const edge = decision.routes?.[condition]?.[input];
      if (!edge || !Object.hasOwn(decision.destinations, edge.target) || typeof edge.explanation !== 'string' || !edge.explanation.trim()) return false;
      targets.add(edge.target);
    }
  }
  return targets.size === Object.keys(decision.destinations).length;
}

export function resolveTopicDecision(entries, nodeId, links) {
  const key = nodeId.split('-').at(-1);
  const entry = entries[key];
  if (!validScenario(entry) || !Array.isArray(entry.nodes) || !entry.nodes.length) return null;
  const { nodes, ...decision } = entry;
  const sources = nodes.map(suffix => links.find(({ node }) =>
    node.id === suffix || node.id.endsWith('-' + suffix))?.node);
  if (sources.some(source => !source)) throw new Error(`Decisão sem fonte: ${nodeId}`);
  return { ...decision, sources };
}


const CONDITION = 'scenario-condition';
const INPUT = 'scenario-input';
const OUTPUT = 'scenario-output';

export function buildScenarioBoard(puzzle, decision, { unlabelledFragments = false } = {}) {
  if (!validScenario(decision)) throw new Error('Cenário associativo inválido.');
  const rows = [
    [CONDITION, '1. Condição do cenário', decision.conditions, 'Condição'],
    [INPUT, '2. Dado que varia', decision.inputs, 'Dado'],
    [OUTPUT, `3. Resultado · ${decision.question}`, decision.destinations, 'Resultado'],
  ];
  const pieces = rows.flatMap(([slot, , data, kind]) => Object.entries(data).map(([id, label]) => ({ id: `${slot}-${id}`, label: unlabelledFragments ? label : kind + ': ' + label })));
  const slots = rows.map(([id, label, data]) => ({ id, label, accepts: Object.keys(data).map(key => `${id}-${key}`) }));
  const total = puzzle.slots.length + slots.length;
  const extras = puzzle.pieces.length + pieces.length - total;
  const instruction = puzzle.instruction + (unlabelledFragments
    ? ' Complete os ' + puzzle.slots.length + ' primeiros alvos para conferir o aquecimento. Depois, use mais 3 fragmentos no cenário: uma condição, um dado e o resultado que decorre dos dois. Se fizer as duas partes, use ' + total + ' fragmentos no total; ' + extras + ' sobram. A correção dos encaixes só aparece quando você confere cada parte.'
    : ' Para concluir o cenário, encaixe uma condição, um dado e o resultado que a combinação produz.');
  return { ...puzzle, layout: 'ladder', instruction,
    ...(unlabelledFragments ? { reviewTogether: true, deferPlacementCheck: true } : {}),
    pieces: [...puzzle.pieces, ...pieces], slots: [...puzzle.slots, ...slots],
    connection: { inputs: [CONDITION, INPUT], output: OUTPUT } };
}

export function evaluateTopicDecision(decision, placements, { deferPlacementCheck = false } = {}) {
  const read = slot => {
    const id = placements?.[slot];
    return typeof id === 'string' && id.startsWith(`${slot}-`) ? id.slice(slot.length + 1) : undefined;
  };
  const condition = read(CONDITION), input = read(INPUT), outcome = read(OUTPUT);
  if (deferPlacementCheck) {
    if (![CONDITION, INPUT, OUTPUT].every(slot => placements?.[slot])) return null;
    const roles = [
      [condition, decision.conditions, 'Condição do cenário'],
      [input, decision.inputs, 'Dado que varia'],
      [outcome, decision.destinations, 'Resultado'],
    ];
    const misplaced = roles.filter(([key, table]) => key === undefined || !Object.hasOwn(table, key))
      .map(([, , label]) => label);
    if (misplaced.length) return { correct: false, misplaced };
  }
  const route = decision.routes[condition]?.[input];
  if (!route || !Object.hasOwn(decision.destinations, outcome)) return null;
  return { correct: route.target === outcome, destination: decision.destinations[route.target], explanation: route.explanation };
}


export function orderTopicPieces(pieces, seed) {
  const ordered = [...pieces];
  let state = seed >>> 0;
  for (let i = ordered.length - 1; i > 0; i--) {
    state = (state + 0x6d2b79f5) >>> 0;
    let draw = Math.imul(state ^ (state >>> 15), state | 1);
    draw ^= draw + Math.imul(draw ^ (draw >>> 7), draw | 61);
    const fraction = ((draw ^ (draw >>> 14)) >>> 0) / 2 ** 32;
    const j = Math.floor(fraction * (i + 1));
    [ordered[i], ordered[j]] = [ordered[j], ordered[i]];
  }
  return ordered;
}
