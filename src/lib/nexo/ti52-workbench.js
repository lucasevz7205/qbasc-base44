// Tiny deterministic models used by the TI 5.2 workbench. The same calculations
// feed the drawing, the live readout and the comparison, not simulated answers.
const sample = (id, x, y, label, value) => ({ id, x, y, label, value });

export const PARCELS = [
  sample('A', 1, 2, 'blue', 12), sample('B', 2, 3, 'blue', 16),
  sample('C', 5, 7, 'amber', 32), sample('D', 6, 8, 'amber', 35),
  sample('E', 9, 1, 'amber', 44),
];
export const PROBE = sample('P', 4, 6);

export const TI52_ACTIVITIES = {
  'r1.1': { mode: 'compare', title: 'A mesma bancada, três maneiras de aprender' },
  'r2.1': { mode: 'labeled', title: 'Calibrar o separador com exemplos' },
  'r3.1': { mode: 'groups', title: 'Descobrir grupos sem etiquetas' },
  'r3.2': { mode: 'groups', title: 'Medir o efeito de tirar uma característica', projection: true },
  'r4.1': { mode: 'reward', title: 'Acompanhar o retorno de uma rota' },
  'r4.2': { mode: 'reward', title: 'Ajustar a rota de um robô de entrega', robot: true },
  'r5.1': { mode: 'compare', title: 'Trocar o que orienta o aprendizado' },
  'r5.2': { mode: 'compare', title: 'O mesmo ingrediente, três formas de aprender', kitchen: true },
};

export const LABELS = { blue: 'Bandeja azul', amber: 'Bandeja âmbar' };

export function labeledPrediction(rows, probe, output = 'class') {
  if (output === 'number') {
    const known = rows.filter(row => Number.isFinite(row.value)).sort((a, b) => a.x - b.x);
    if (known.length < 2) return null;
    const bound = known.findIndex(row => row.x >= probe.x);
    const i = bound < 0 ? known.length - 1 : Math.max(1, bound);
    const [a, b] = known.slice(i - 1, i + 1);
    if (a.x === b.x) return null;
    return { output: Math.round(a.value + (probe.x - a.x) * (b.value - a.value) / (b.x - a.x)), evidence: [a.id, b.id] };
  }
  const neighbor = rows.filter(row => Object.hasOwn(LABELS, row.label)).sort((a, b) =>
    Math.abs(a.x - probe.x) - Math.abs(b.x - probe.x) || a.id.localeCompare(b.id))[0];
  return neighbor ? { output: neighbor.label, evidence: [neighbor.id] } : null;
}

export function unlabeledGroups(rows, axes, reach) {
  if (!axes.length) return [];
  const left = new Set(rows);
  const groups = [];
  for (const row of rows) {
    if (!left.delete(row)) continue;
    const group = [row];
    for (let i = 0; i < group.length; i++) {
      for (const candidate of left) {
        const distance = Math.hypot(...axes.map(axis => group[i][axis] - candidate[axis]));
        if (distance <= reach) {
          left.delete(candidate);
          group.push(candidate);
        }
      }
    }
    groups.push(group.map(part => part.id));
  }
  return groups;
}

export const ROUTE_NAMES = { shortcut: 'Atalho', ramp: 'Rampa' };
export function routeSignals(route, { robot = false, safer = false } = {}) {
  if (route === 'shortcut') return [robot ? 4 : 5, safer ? 3 : -4];
  if (route === 'ramp') return [-1, robot ? 7 : 6];
  return [];
}

export function evaluateRoutes(config) {
  const sums = Object.fromEntries(Object.keys(ROUTE_NAMES).map(route =>
    [route, routeSignals(route, config).reduce((a, b) => a + b, 0)]));
  return { sums, preferred: sums.shortcut === sums.ramp ? null : sums.shortcut > sums.ramp ? 'shortcut' : 'ramp' };
}
