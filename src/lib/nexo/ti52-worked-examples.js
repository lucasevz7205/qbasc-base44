import { LABELS, labeledPrediction, unlabeledGroups } from './ti52-workbench.js';

export const TI52_OBJECTIVES = {
  'r1.1': 'Distinga se a máquina aprende com alvos, sem etiquetas ou com recompensas depois de agir.',
  'r2.1': 'Preveja uma categoria e um valor numérico. Compare o que muda quando um exemplo deixa de ter alvo.',
  'r3.1': 'Preveja quais peças formam grupos quando você só conhece suas medidas.',
  'r3.2': 'Compare os grupos com e sem altura. No pré-treino de linguagem, distinga autossupervisão de agrupamento.',
  'r4.1': 'Compare o saldo final de duas rotas. A maior recompensa imediata pode indicar a rota errada.',
  'r4.2': 'Observe quando uma recompensa diferente muda a rota escolhida pelo robô.',
  'r5.1': 'Compare o papel do alvo, da semelhança e da recompensa na saída da mesma bancada.',
  'r5.2': 'Distinga prever uma característica, aproximar ingredientes e escolher um preparo pelo retorno que ele dá.',
};

const demonstrationRows = [
  { id: 'U', x: 1, y: 8, label: 'blue', value: 5 },
  { id: 'V', x: 5, y: 8, label: 'amber', value: 13 },
  { id: 'W', x: 8, y: 1, label: 'blue', value: 29 },
];
const groupRows = [{ id: 'U', x: 1, y: 8 }, { id: 'V', x: 2, y: 8 }, { id: 'W', x: 3, y: 1 }];
const probe = { x: 4 };

const describe = (result, output) => ({
  value: output === 'class' ? LABELS[result.output] : result.output + ' unidades',
  evidence: 'Exemplos usados: ' + result.evidence.join(' e '),
});

function supervised(output) {
  return {
    title: output === 'class' ? 'Que etiqueta ensina a classe de Q?' : 'Quais valores ensinam a estimativa de Q?',
    scenario: 'Demonstração com peças U, V e W e uma peça Q. No treino abaixo, a peça e os dados são outros.',
    action: 'Use “Retirar alvo” na demonstração de V. No desafio, o controle equivalente é “Retirar alvo da peça C”.',
    before: { caption: 'V com alvo', ...describe(labeledPrediction(demonstrationRows, probe, output), output) },
    after: { caption: 'V sem alvo', ...describe(labeledPrediction(demonstrationRows.filter(row => row.id !== 'V'), probe, output), output) },
    why: output === 'class' ? 'O separador copia a classe do vizinho com rótulo mais próximo. Retirar um rótulo muda quais exemplos podem ensinar.'
      : 'O leitor estima o valor entre os vizinhos conhecidos. Retirar V muda os dois pontos que sustentam a estimativa.',
    control: 'Retirar alvo de V',
  };
}

function grouped() {
  const describeGroups = axes => unlabeledGroups(groupRows, axes, 2).map(group => group.join(' + ')).join(' · ');
  return {
    title: 'Qual grupo muda quando a altura sai?',
    scenario: 'Na demonstração, U e V estão no alto e W está embaixo. As larguras das três peças são próximas.',
    action: 'Use “Olhar só a largura” e compare os grupos nas duas caixas.',
    before: { caption: 'Largura e altura', value: describeGroups(['x', 'y']), evidence: 'W está isolada.' },
    after: { caption: 'Só largura', value: describeGroups(['x']), evidence: 'W passa a ficar com U e V.' },
    why: 'Sem a altura, a distância que separava W desaparece. Grupos vêm das medidas, sem uma classe fornecida.',
    control: 'Olhar só a largura',
  };
}

function rewarded() {
  return {
    title: 'A recompensa final pode trocar a rota',
    scenario: 'Na demonstração, Ponte começa com +6 e Trilha começa com +2.',
    action: 'Use “Trocar a perda final por bônus” e compare o saldo final de cada caminho.',
    before: { caption: 'Com perda', value: 'Trilha vence', evidence: 'Ponte +6 −5 = +1 · Trilha +2 +2 = +4' },
    after: { caption: 'Com bônus', value: 'Ponte vence', evidence: 'Ponte +6 +1 = +7 · Trilha +2 +2 = +4' },
    why: 'A escolha considera o saldo ao final. O primeiro ganho e o caminho Trilha ficaram iguais.',
    control: 'Trocar a perda final por bônus',
  };
}

const classic = {
  title: 'Qual peça representa o alvo conhecido?',
  scenario: 'Exemplo separado: uma equipe registra a duração real de viagens passadas.',
  action: 'Selecione “duração registrada” na bandeja e escolha o destino “Alvo conhecido”.',
  before: { caption: 'Peça na bandeja', value: 'Duração registrada', evidence: 'É um número medido depois da viagem.' },
  after: { caption: 'Peça no quadro', value: 'Alvo conhecido', evidence: 'A duração real ensina o valor que a previsão deve aproximar.' },
  why: 'A ocorrência anterior tem uma resposta objetiva. Isso distingue o alvo de uma recompensa recebida depois de escolher uma rota.',
  control: 'Posicionar no modelo',
};

export function ti52WorkedModel(mode, output) {
  if (mode === 'classic') return classic;
  return mode === 'groups' ? grouped() : mode === 'reward' ? rewarded() : supervised(output);
}

export function ti52ChangedMembers(before, after) {
  const memberships = groups => new Map(groups.flatMap(group => group.map(id => [id, [...group].sort().join(',')])));
  const old = memberships(before);
  const next = memberships(after);
  return [...next].filter(([id, group]) => old.get(id) !== group).map(([id]) => id);
}
