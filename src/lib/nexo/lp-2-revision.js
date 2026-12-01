import map from '../../data/kits/lp/lp-2/mapa.json' with { type: 'json' };

import { LP2_TOPIC } from './visual-revision-topics.js';

export { LP2_TOPIC };
const nodeId = suffix => 'kit-arr-lp-2-reconhecimento-de-tipos-e-generos-textua-2026-11-22-' + suffix;

const boards = {
  r1: {
    descendants: ['r1.1', 'r1.2', 'r1.3', 'r1.4'],
    instruction: 'Encaixe cada texto no quadro que reúne o gênero e a sequência predominante. Considere a finalidade e os traços do trecho inteiro.',
    cases: [
      ['Receita culinária · injunção', 'Bolo de caneca. Misture a farinha e o leite. Aqueça por um minuto e sirva.',
        'A receita ensina a preparar um alimento. Os imperativos “misture”, “aqueça” e “sirva” realizam essa finalidade.'],
      ['Manual · injunção', 'Antes de guardar o aparelho, desligue o cabo. Limpe a tampa com um pano seco.',
        'Os imperativos também orientam ações, mas a finalidade de ensinar a cuidar de um aparelho caracteriza o manual.'],
      ['Notícia · dissertação expositiva-informativa', 'A prefeitura abriu hoje a ponte do bairro Norte. A estrutura tem 40 metros e recebe pedestres e ciclistas.',
        'O lide informa um fato atual de interesse público. A medida da ponte é um traço descritivo a serviço da informação.'],
      ['Crônica · narração', 'Atravessei a ponte nova e o vento me roubou o chapéu. Corri atrás dele. Foi meu primeiro passeio guiado por um chapéu.',
        'A sucessão de ações sustenta a narração. O episódio cotidiano ganha um tratamento pessoal e humorístico, próprio da crônica.'],
    ],
    contrast: 'Os imperativos se mantêm na receita e no manual. Trocar o preparo de um alimento pelo cuidado de um aparelho muda o gênero e mantém a injunção.',
  },
  r2: {
    descendants: ['r2.1', 'r2.3a', 'r2.3b', 'r2.4a', 'r2.4b'],
    instruction: 'Encaixe os trechos pelo foco narrativo e pela forma de apresentar a fala. O mesmo acontecimento foi recontado de quatro maneiras.',
    cases: [
      ['Narrador personagem · discurso direto', 'Cheguei ao cais ao anoitecer. Lia me viu e disse: “O barco já partiu.”',
        '“Cheguei” e “me viu” põem o narrador na cena. A fala de Lia é reproduzida entre aspas.'],
      ['Narrador personagem · discurso indireto', 'Cheguei ao cais ao anoitecer. Lia me viu e disse que o barco já havia partido.',
        'A primeira pessoa mantém o narrador na cena. A oração com “que” incorpora a fala ao relato.'],
      ['Foco observador no trecho · discurso direto', 'Leo chegou ao cais ao anoitecer. Lia acenou para ele e disse: “O barco já partiu.”',
        'Neste trecho, o relato em terceira pessoa se limita às ações observáveis. A fala aparece entre aspas.'],
      ['Foco observador no trecho · discurso indireto', 'Leo chegou ao cais ao anoitecer. Lia acenou para ele e disse que o barco já havia partido.',
        'Neste trecho, o narrador relata de fora aquilo que se pode observar. A oração com “que” apresenta a fala de forma indireta.'],
    ],
    contrast: '“O barco já partiu” pode virar “disse que o barco já havia partido” sem mudar quem narra. Mudar “Cheguei” para uma ação de Leo, mantendo o relato externo e observável, muda o foco narrativo sem obrigar a mudar a modalidade de discurso.',
  },
  r3: {
    descendants: ['r3.1', 'r3.2', 'r3.3', 'r3.4'],
    instruction: 'Associe os quatro textos sobre a mesma sala ao quadro de tipologia e subtipo. Observe se cada texto caracteriza o espaço ou orienta uma ação e como faz isso.',
    cases: [
      ['Descrição objetiva', 'A sala tem duas janelas, oito cadeiras e uma mesa quadrada junto à porta.',
        'A sala aparece como quadro estático. Quantidade, forma e posição são características verificáveis.'],
      ['Descrição subjetiva', 'A sala era acolhedora, com uma luz que me parecia tímida e cadeiras de um azul alegre.',
        'A caracterização continua estática. “Me parecia tímida” e “azul alegre” trazem a impressão de quem descreve.'],
      ['Injunção coercitiva/normativa', 'Regulamento da sala. Mantenha a porta fechada durante a prova. A abertura sem autorização implica advertência.',
        '“Mantenha” prescreve uma ação. A obrigação e a advertência mostram o caráter vinculante da norma.'],
      ['Injunção instrucional/orientadora', 'Para abafar o barulho do corredor, mantenha a porta fechada. Se a sala esquentar, abra uma das janelas.',
        '“Mantenha” e “abra” orientam ações para alcançar um resultado prático. A finalidade é orientar o uso da sala.'],
    ],
    contrast: '“Mantenha a porta fechada” permanece nos dois textos injuntivos. A obrigação com advertência produz uma injunção normativa. A orientação para reduzir o barulho produz uma injunção instrucional.',
  },
  r4: {
    descendants: ['r4.2', 'r4.3', 'r4.4', 'r4.5'],
    instruction: 'Encaixe cada texto pelo tipo de dissertação e pela função do dado ou da definição. Todos tratam da mesma biblioteca.',
    cases: [
      ['Dissertação expositiva informativa · dado de atendimento', 'Em maio, 60% dos empréstimos da biblioteca ocorreram após as 17h. A contagem reúne todos os dias úteis do mês.',
        'O percentual é o próprio fato informado. A segunda frase delimita como o levantamento foi feito.'],
      ['Dissertação argumentativa · dado como evidência de uma tese', 'Em maio, 60% dos empréstimos da biblioteca ocorreram após as 17h. Portanto, a biblioteca deve reforçar o atendimento nesse horário.',
        'O mesmo percentual passa a sustentar uma tese sobre o atendimento. “Portanto” introduz a proposta defendida.'],
      ['Dissertação expositiva pura · definição e explicação', 'Renovação é a prorrogação do prazo de empréstimo. A operação mantém o exemplar com o mesmo leitor por mais um período.',
        'O texto define um conceito e explica seu funcionamento. A definição organiza a exposição.'],
      ['Dissertação argumentativa · princípio como base de uma proposta', 'Renovação é a prorrogação do prazo de empréstimo. Como o acesso ao acervo precisa ser compartilhado, a biblioteca deve impedir a renovação quando houver fila.',
        'A definição introduz o assunto. O princípio do acesso compartilhado funciona como premissa da proposta de limitar a renovação.'],
    ],
    contrast: 'Mantenha o dado de 60% e troque a explicação da contagem pela defesa de uma medida. O dado deixa de ser apenas informação e passa a funcionar como evidência da tese.',
  },
  r5: {
    descendants: ['r5.1', 'r5.2', 'r5.3a', 'r5.3b', 'r5.3c'],
    instruction: 'Reúna cada texto sobre a reforma da praça ao gênero e à sequência predominante. Observe como cada texto é composto e o que procura fazer na sua esfera de circulação.',
    cases: [
      ['Notícia · exposição informativa', 'A prefeitura reabriu nesta terça a praça do bairro Sul. A reforma incluiu vinte luminárias e uma rampa de acesso.',
        'O lide informa quem fez o quê, onde e quando. Os detalhes da reforma complementam o fato de interesse público.'],
      ['Editorial · argumentação', 'A reforma incluiu vinte luminárias e uma rampa de acesso. Este jornal defende que o mesmo padrão seja adotado nas próximas obras.',
        'A expressão “este jornal defende” identifica a posição institucional do veículo. Os dados dão contexto à proposta.'],
      ['Ata · narração', 'A presidência abriu a reunião às 14h. A relatora apresentou o projeto da praça. Em seguida, a comissão aprovou a proposta.',
        'O encadeamento temporal registra os acontecimentos da reunião, função da ata com base narrativa.'],
      ['Articulado de projeto de lei · injunção normativa', 'Art. 1º As reformas de praças municipais deverão prever iluminação e rota acessível. Art. 2º Esta Lei entra em vigor na data de sua publicação.',
        'A articulação em dispositivos dá forma legislativa à proposta. “Deverão prever” formula comando normativo.'],
    ],
    contrast: 'As vinte luminárias e a rampa aparecem na notícia e no editorial. Ao usar esses dados para defender uma posição institucional, o editorial muda a finalidade e a sequência predominante.',
  },
};

const kit = { titulo: 'Português 2 · Reconhecimento de tipos e gêneros textuais' };

export const LP2_REVISION_ACTIVITIES = Object.entries(boards).map(([key, board]) => {
  const branch = map.ramos.find(node => node.id === nodeId(key));
  const { id, t, x } = branch;
  return {
    subjectId: map.materia,
    topicId: LP2_TOPIC,
    nodeId: id,
    label: t,
    items: [],
    revision: {
      kit,
      lesson: { titulo: t, referencia: x.src, explicacao: board.contrast },
      association: {
        id: LP2_TOPIC + '-' + key,
        layout: 'matrix',
        reviewTogether: true,
        instruction: board.instruction,
        slots: board.cases.map(([label, , explanation], index) => ({
          id: 'quadro-' + index, label, expected: 'texto-' + index, explanation,
        })),
        pieces: board.cases.map(([, label], index) => ({ id: 'texto-' + index, label })),
      },
      descendants: board.descendants.map(nodeId),
    },
  };
});

const childrenOf = node => (node.f ?? []).flatMap(child => [child.id, ...childrenOf(child)]);
const nodesByTopic = new Map(map.ramos.map(branch => [branch.id, new Set([branch.id, ...childrenOf(branch)])]));

/** Map raw IDs to the IDs actually consumed by the app routes. Ignore ambiguous aliases. */
function lp2NodeLinks(data) {
  const rows = (data?.mindMaps ?? [])
    .filter(active => active.topicId === LP2_TOPIC && active.subjectId === map.materia)
    .flatMap(active => active.nodes.map(({ id }) => ({ id, raw: data.concepts?.[id]?.nexo?.rawId })));
  return rows.filter(row => row.raw && rows.filter(other => other.id === row.id || other.raw === row.raw).length === 1);
}

/** Resolve the selected Núcleo topic even when entry came from an effective-map descendant. */
export function lp2BoardNode(node, data) {
  if (!node) return null;
  const raw = lp2NodeLinks(data).find(row => row.id === node)?.raw ?? node;
  return [...nodesByTopic].find(([, ids]) => ids.has(raw))?.[0] ?? null;
}

/** Use existing app routes and C/E bank, never embed alternatives in practice. */
export function lp2RevisionTargets(node, data) {
  const root = lp2BoardNode(node, data);
  if (!root) return null;
  const links = lp2NodeLinks(data);
  const link = links.find(row => row.raw === root);
  if (!link) return null;
  const nodeIds = new Set(links.filter(row => nodesByTopic.get(root).has(row.raw)).map(row => row.id));
  const questionIds = [...new Set((data?.questionBank ?? [])
    .filter(q => q.topicId === LP2_TOPIC && q.subjectId === map.materia && nodeIds.has(q.node) && q.id)
    .map(q => q.id))];
  return {
    map: { topicId: LP2_TOPIC, node: link.id },
    questions: questionIds.length
      ? { topicId: LP2_TOPIC, subjectId: map.materia, questionIds, filter: 'all' }
      : null,
  };
}

export function shuffleLp2Pieces({ pieces, slots }, random = Math.random) {
  const shuffled = [...pieces];
  for (let index = shuffled.length - 1; index > 0; index--) {
    const other = Math.floor(random() * (index + 1));
    [shuffled[index], shuffled[other]] = [shuffled[other], shuffled[index]];
  }
  // Keep a failed positional submission even when the shuffle produces the key.
  if (slots.every((entry, index) => entry.expected === shuffled[index].id)) {
    [shuffled[0], shuffled[1]] = [shuffled[1], shuffled[0]];
  }
  return shuffled;
}
