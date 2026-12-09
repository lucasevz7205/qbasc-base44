import mapa from '../../data/kits/pl/pl-3-1/mapa.json' with { type: 'json' };
import { rccn } from '../../../kits-complemento/nexo-revisao-2026-11-28/pl-3-1.js';

import { PL31_RCCN_SOURCE, PL31_SECTION_SCENES } from './pl31-section-scenes.js';

const yesNo = [['sim', 'Sim'], ['nao', 'Não']];
const voteResults = [['sim', 'Favorável'], ['nao', 'Contrário']];

const general = {
  prompt: 'Monte o caminho de um projeto sujeito a sanção. Há quórum para abrir e deliberar, a Comissão Mista não arguiu inconstitucionalidade e a votação dispensa quórum especial. Não há pedido de mudança do processo, destaque nem substitutivo. Se o projeto passar, as emendas aprovadas exigirão redação final. Use o resultado do projeto em cada Casa para decidir o último passo.',
  controls: [
    { id: 'camara', label: 'Resultado na Câmara', options: voteResults },
    { id: 'senado', label: 'Resultado no Senado', options: voteResults },
  ],
  initial: { camara: 'sim', senado: 'sim' },
  pieces: {
    rejeitar: ['r1.3', 'Registrar a rejeição da matéria.', 'Art. 43, § 1º. O voto contrário de qualquer das Casas rejeita a matéria.'],
    ordem: ['r1.2', 'Passar à Ordem do Dia ao término do expediente.', 'Art. 32. A pauta vem depois do expediente.'],
    modalidade: ['r1.4', 'Aplicar o processo simbólico à votação.', 'Arts. 44 e 45. O caso segue a regra geral do processo simbólico.'],
    abrir: ['r1.1', 'Abrir a sessão com o mínimo em cada Casa e ler o expediente.', 'Arts. 28 a 30. O mínimo de abertura é de um sexto da composição de cada Casa.'],
    finalizar: ['r1.6', 'Votar as emendas. Remeter o texto à Comissão Mista para redação final e, após a aprovação definitiva, enviar os autógrafos à sanção.', 'Arts. 49, 51 e 52. De volta à Mesa, a redação é lida, discutida e votada antes da remessa do projeto definitivo.'],
    discutir: ['r1.3', 'Discutir juntos o projeto e suas emendas.', 'Arts. 36 e 37. A discussão conjunta antecede a votação no turno único.'],
    votar: ['r1.5', 'Votar primeiro o projeto, começando pela Câmara e computando os votos por Casa.', 'Arts. 43 e 49. Há primeiro a votação do projeto nas condições do caso. Uma rejeição também encerra a apreciação das emendas.'],
  },
  sequence: ({ camara, senado }) => [
    'abrir', 'ordem', 'discutir', 'modalidade', 'votar',
    camara === 'sim' && senado === 'sim' ? 'finalizar' : 'rejeitar',
  ],
};

const ceremonyControls = [
  { id: 'tipo', label: 'Finalidade da convocação', options: [
    ['inauguracao', 'Inauguração da sessão legislativa'],
    ['posse', 'Posse presidencial'],
    ['recepcao', 'Recepção de Chefe de Estado estrangeiro'],
  ] },
  { id: 'variante', options: yesNo, labels: {
    inauguracao: 'O enviado quer assistir à sessão?',
    posse: 'Será concedida a palavra ao Presidente da República?',
    recepcao: 'O visitante quer usar da palavra?',
  } },
];

const solemn = {
  prompt: 'A Mesa precisa organizar uma solenidade com poucos congressistas presentes. Monte o roteiro da abertura ao encerramento de acordo com a finalidade da convocação e o segundo dado do caso. Escolha apenas as peças que entram nessa cerimônia.',
  controls: ceremonyControls,
  initial: { tipo: 'recepcao', variante: 'sim' },
  pieces: {
    ler: ['r2.2', 'O 1º Secretário lê a Mensagem. Encerrada a leitura, encerra-se a sessão.', 'Arts. 55, 58 e 59. Na inauguração, a leitura da Mensagem cabe ao 1º Secretário. A solenidade termina sem oradores designados.'],
    receber: ['r2.4', 'Três Senadores e três Deputados conduzem o visitante ao Salão de Honra. Suspensa e reaberta a sessão, o visitante toma lugar à direita da Presidência.', 'Arts. 68 e 69. A comissão de recepção do visitante é de três membros por Casa.'],
    honras: ['r2.3', 'Cinco Senadores e cinco Deputados conduzem os eleitos ao Salão de Honra. Suspensa e reaberta a sessão, eles tomam seus lugares na Mesa.', 'Arts. 60 e 61. A comissão de posse é de cinco membros por Casa. O Presidente eleito fica à direita e o Vice à esquerda.'],
    abrir: ['r2.1', 'Com a Mesa composta, abrir com os presentes e declarar o objetivo da convocação.', 'Arts. 53, 54 e 56. A solenidade ocorre com qualquer número, sem expediente e sem questões de ordem.'],
    retirar: ['r2.2', 'Após a entrega da Mensagem, os diretores acompanham o enviado até a porta.', 'Art. 57, parágrafo único. O acompanhamento até a porta integra a retirada. Neste caso, o enviado não permanece na sessão.'],
    reservar: ['r2.2', 'Após a entrega da Mensagem, os diretores acompanham o enviado até a porta e depois o conduzem ao lugar reservado.', 'Art. 57, parágrafo único. A retirada acompanhada até a porta faz parte do rito; quem pretende assistir é então conduzido ao lugar previamente reservado.'],
    termo: ['r2.3', 'Empossar o Presidente e depois o Vice, após seus compromissos. O 1º Secretário lê o termo para assinatura.', 'Arts. 62 a 65. Os dois compromissos e as respectivas posses antecedem a leitura do termo.'],
    anunciar: ['r2.2', 'Proclamar a inauguração. Os diretores das secretarias conduzem o enviado à Mesa para entregar a Mensagem.', 'Art. 57. Os diretores das duas Casas acompanham o enviado sem atravessar o plenário.'],
    oradores: ['r2.4', 'Dar a palavra aos dois oradores previamente designados, um de cada Casa.', 'Arts. 55 e 69, § 2º. Essa regra se aplica à recepção, com exceções para inauguração e posse.'],
    fecharPosse: ['r2.3', 'A comissão conduz os empossados ao local designado e encerra-se a sessão.', 'Art. 67. Neste cenário, a condução encerra a solenidade sem pronunciamento presidencial.'],
    falarPosse: ['r2.3', 'O Presidente da República se pronuncia. A comissão conduz os empossados ao local designado e encerra-se a sessão.', 'Arts. 66 e 67. A concessão da palavra ao Presidente da República cabe após a posse e antes da condução final.'],
    fecharRecepcao: ['r2.4', 'A comissão acompanha o visitante ao local designado e encerra-se a sessão.', 'Arts. 70 e 71. Sem pedido de fala do visitante, segue-se ao encerramento após os oradores.'],
    falarRecepcao: ['r2.4', 'O visitante fala. A comissão o acompanha ao local designado e encerra-se a sessão.', 'Arts. 69 a 71. O visitante que deseja falar o faz depois dos oradores e antes da condução final.'],
  },
  sequence: ({ tipo, variante }) => {
    const yes = variante === 'sim';
    if (tipo === 'inauguracao') return ['abrir', 'anunciar', yes ? 'reservar' : 'retirar', 'ler'];
    if (tipo === 'posse') return ['abrir', 'honras', 'termo', yes ? 'falarPosse' : 'fecharPosse'];
    return ['abrir', 'receber', 'oradores', yes ? 'falarRecepcao' : 'fecharRecepcao'];
  },
};

const practices = { r1: general, r2: solemn };

export const PL31_TOPICS = mapa.ramos.filter(branch => practices[branch.id]).map(branch => ({
  nodeId: branch.id,
  title: branch.t,
  reference: branch.x.src,
  kit: rccn,
  lessons: branch.f.map(node => rccn.nos.find(lesson => lesson.id === node.id)),
  ...practices[branch.id],
}));

export const PL31_SECTION_PRACTICES = PL31_TOPICS.flatMap(topic => topic.lessons.flatMap(lesson => {
  const scenes = PL31_SECTION_SCENES[lesson.id];
  if (!scenes) return [];
  return [{
    nodeId: lesson.id, topicNodeId: topic.nodeId, title: lesson.titulo,
    reference: lesson.referencia, topicReference: topic.reference, kit: rccn, lessons: [lesson],
    sourceUrl: PL31_RCCN_SOURCE, scenes,
    prompt: 'Compare as situações e encaixe a providência adequada em cada uma.',
    controls: [{ id: 'recorte', label: 'Conjunto de situações', options: scenes.map(([title], index) => [String(index), title]) }],
    initial: { recorte: '0' },
  }];
}));

export function pl31SequencePuzzle(topic, scenario) {
  if (topic.scenes) {
    const [, cases] = topic.scenes[Number(scenario.recorte)] ?? topic.scenes[0];
    return {
      id: 'pl-3-1-' + topic.nodeId, layout: 'ladder', reviewTogether: true,
      instruction: 'Toque ou arraste uma peça para cada situação. Confira todas juntas no fim.',
      pieces: cases.map(([id, , label]) => ({ id, label })).reverse(),
      slots: cases.map(([id, label, , explanation]) => ({
        id: 'caso-' + id, label, expected: id, explanation,
      })),
    };
  }
  const sequence = topic.sequence(scenario);
  const pieces = Object.entries(topic.pieces).map(([id, [, label]]) => ({ id: id.toLowerCase(), label }));
  return {
    id: 'pl-3-1-' + topic.nodeId,
    layout: 'ladder',
    reviewTogether: true,
    instruction: 'Selecione ou arraste as peças para montar a sequência. Deixe de fora as que não se aplicam ao caso e confira o roteiro completo.',
    pieces,
    slots: sequence.map((pieceId, index) => {
      const [nodeId, label, explanation] = topic.pieces[pieceId];
      const { titulo } = topic.lessons.find(lesson => lesson.id === nodeId);
      return { id: 'etapa-' + (index + 1), label: 'Etapa ' + (index + 1),
        expected: pieceId.toLowerCase(), explanation: label + ' ' + titulo + ' — ' + explanation };
    }),
  };
}
