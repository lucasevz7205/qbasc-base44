// Práticas visuais NEXO do RF 1.6 · Desafios do ASR em português brasileiro.
// Cada Tópico direto (r1 a r6) tem exemplo resolvido, treino com caso inédito e correção por decisão.
// Mecânicas: classificar (decisões por caso) e ordenar (sequência de avaliação).
// Os cartões citados são do próprio Tópico; o validador recusa citação fora dele.

import rfMapa from '../../data/kits/rf/rf-1-6/mapa.json' with { type: 'json' };
import rfCartoes from '../../data/kits/rf/rf-1-6/cartoes.json' with { type: 'json' };
import { recommendRfPractice } from './rf-practices-core.js';

export const RF16_TOPIC_ID = 'rf-1-6';
export const RF16_SOURCE_FILE = 'rf-1-6 · Desafios do ASR em Português Brasileiro';

const node = key => `${RF16_TOPIC_ID}-${key}`;

const r1 = {
  nodeId: node('r1'),
  title: 'Português brasileiro e dados',
  mecanica: 'classificar',
  cartoes: ['rf-1-6-c01', 'rf-1-6-c02', 'rf-1-6-c04', 'rf-1-6-c05'],
  exemplo: {
    situacao: 'Um reconhecedor treinado sobretudo com áudio em inglês vai transcrever sessões em português.',
    passos: [
      { titulo: 'Conferir a língua dos dados', acao: 'Verificar a fração de áudio em inglês no treinamento original.', efeito: 'A maior parte dos dados não é em português.', porque: 'O reconhecimento favorece a semelhança entre a fala a transcrever e os dados de treino.' },
      { titulo: 'Buscar dados aderentes', acao: 'Procurar corpora de português brasileiro com fala parecida com a do plenário.', efeito: 'Surgem bases como CORAA e Common Voice.', porque: 'Quanto mais semelhantes os dados, melhor a previsão do modelo.' },
    ],
    resumo: 'A semelhança entre os dados de treino e a fala a transcrever pesa mais do que o volume total.',
  },
  treino: {
    decisoes: [
      {
        id: 'caso-1',
        situacao: 'O treinamento tem dois terços do áudio em inglês e o uso é para o plenário em português. Isso favorece o reconhecimento?',
        expected: 'desfavorece',
        options: [
          { value: 'favorece', label: 'Favorece', why: 'Os dados de treino têm pouca semelhança com a fala do plenário.' },
          { value: 'desfavorece', label: 'Desfavorece', why: 'A maior parte do treino é em outra língua, distante da fala do plenário.' },
        ],
      },
      {
        id: 'caso-2',
        situacao: 'Um corpus de fala espontânea em português brasileiro, semelhante ao plenário, é usado para treinar. Isso favorece?',
        expected: 'favorece',
        options: [
          { value: 'favorece', label: 'Favorece', why: 'A semelhança entre os dados de treino e a fala a transcrever é o que favorece.' },
          { value: 'desfavorece', label: 'Desfavorece', why: 'O corpus tem a língua e o estilo de fala do uso, o que aproxima o modelo da tarefa.' },
        ],
      },
      {
        id: 'caso-3',
        situacao: 'Um reconhecedor treinado por supervisão fraca precisa de transcrições revisadas, sem erro, para ser útil?',
        expected: 'nao',
        options: [
          { value: 'sim', label: 'Sim, precisa de transcrições perfeitas', why: 'A supervisão fraca usa grandes volumes de áudio com transcrições imperfeitas.' },
          { value: 'nao', label: 'Não, aceita transcrições imperfeitas', why: 'Esse é o método de supervisão fraca: volume grande com transcrições imperfeitas.' },
        ],
      },
    ],
  },
};

const r2 = {
  nodeId: node('r2'),
  title: 'Sotaques e variação regional',
  mecanica: 'classificar',
  cartoes: ['rf-1-6-c06', 'rf-1-6-c07', 'rf-1-6-c09'],
  exemplo: {
    situacao: 'Oradores de uma região pouco presente nos dados têm mais erros de transcrição.',
    passos: [
      { titulo: 'Observar a representação', acao: 'Comparar a presença de cada região nos dados de treino.', efeito: 'Algumas regiões aparecem pouco.', porque: 'Grupos sub-representados tendem a ter mais erros.' },
      { titulo: 'Ajustar ao ambiente', acao: 'Usar pares de áudio e transcrição do próprio plenário.', efeito: 'O modelo passa a ouvir a acústica e os sotaques reais da Casa.', porque: 'O ajuste fino com fala do ambiente cobre a diversidade que o treino geral não cobre.' },
    ],
    resumo: 'Diversidade de sotaques exige representação nos dados. O ajuste com fala do próprio ambiente fecha parte dessa lacuna.',
  },
  treino: {
    decisoes: [
      {
        id: 'caso-1',
        situacao: 'Um grupo de falantes tem pouca presença nos dados de treino. Espera-se mais erro para esse grupo?',
        expected: 'sim',
        options: [
          { value: 'sim', label: 'Sim, mais erro', why: 'Grupos sub-representados no treino tendem a ter mais erros.' },
          { value: 'nao', label: 'Não, o erro é igual', why: 'A pouca presença no treino costuma aumentar o erro desse grupo.' },
        ],
      },
      {
        id: 'caso-2',
        situacao: 'Para reduzir o erro no plenário, qual recurso aproxima o modelo da acústica da Casa?',
        expected: 'ajuste',
        options: [
          { value: 'ajuste', label: 'Ajuste fino com pares do plenário', why: 'Pares de áudio e transcrição do próprio plenário ajustam o modelo à acústica e aos sotaques.' },
          { value: 'geral', label: 'Mais dados gerais de outra região', why: 'Dados de outra região não cobrem a diversidade do plenário com a mesma precisão.' },
        ],
      },
      {
        id: 'caso-3',
        situacao: 'Os deputados vêm de todas as unidades da Federação. O reconhecedor precisa lidar com padrões de pronúncia variados?',
        expected: 'sim',
        options: [
          { value: 'sim', label: 'Sim', why: 'A diversidade regional dos oradores exige lidar com pronúncias diferentes.' },
          { value: 'nao', label: 'Não', why: 'A origem regional dos oradores é justamente o que cria essa diversidade.' },
        ],
      },
    ],
  },
};

const r3 = {
  nodeId: node('r3'),
  title: 'Estilos de fala e acústica',
  mecanica: 'classificar',
  cartoes: ['rf-1-6-c10', 'rf-1-6-c12', 'rf-1-6-c13', 'rf-1-6-c15', 'rf-1-6-c16'],
  exemplo: {
    situacao: 'Um discurso lido e um debate espontâneo com interrupções chegam ao mesmo reconhecedor.',
    passos: [
      { titulo: 'Olhar o estilo', acao: 'Verificar se o ritmo é regular, como num discurso lido.', efeito: 'O discurso lido é mais fácil de transcrever.', porque: 'A regularidade do ritmo facilita a transcrição automática.' },
      { titulo: 'Olhar as sobreposições', acao: 'Identificar as falas que se sobrepõem no debate.', efeito: 'As sobreposições atrapalham o reconhecimento e a diarização.', porque: 'Vozes simultâneas misturam o áudio de quem fala.' },
    ],
    resumo: 'Ritmo regular ajuda. Vozes simultâneas atrapalham tanto o reconhecimento quanto a atribuição de falas.',
  },
  treino: {
    decisoes: [
      {
        id: 'caso-1',
        situacao: 'Um discurso lido, com ritmo regular. Essa fala tende a ser mais fácil ou mais difícil de transcrever?',
        expected: 'facil',
        options: [
          { value: 'facil', label: 'Mais fácil', why: 'A regularidade do ritmo costuma facilitar a transcrição automática.' },
          { value: 'dificil', label: 'Mais difícil', why: 'O ritmo regular é justamente o que facilita a transcrição de um discurso lido.' },
        ],
      },
      {
        id: 'caso-2',
        situacao: 'O orador interrompe a frase com «é…» e «ahn». Como se chama esse fenômeno?',
        expected: 'preenchida',
        options: [
          { value: 'preenchida', label: 'Pausa preenchida', why: 'Sons de hesitação no meio da fala são chamados de pausa preenchida.' },
          { value: 'sobreposicao', label: 'Sobreposição de falas', why: 'Sobreposição envolve duas vozes ao mesmo tempo, o que não ocorre aqui.' },
        ],
      },
      {
        id: 'caso-3',
        situacao: 'Um parlamentar faz um aparte enquanto o orador segue falando. Qual fenômeno ocorre?',
        expected: 'sobreposicao',
        options: [
          { value: 'sobreposicao', label: 'Sobreposição de falas', why: 'Duas vozes falam ao mesmo tempo, e o reconhecimento tende a errar.' },
          { value: 'preenchida', label: 'Pausa preenchida', why: 'Não há hesitação do orador; há outra voz falando ao mesmo tempo.' },
        ],
      },
    ],
  },
};

const r4 = {
  nodeId: node('r4'),
  title: 'Vocabulário técnico e contexto',
  mecanica: 'classificar',
  cartoes: ['rf-1-6-c18', 'rf-1-6-c19', 'rf-1-6-c20', 'rf-1-6-c22', 'rf-1-6-c23', 'rf-1-6-c24'],
  exemplo: {
    situacao: 'Uma audiência sobre saneamento traz termos técnicos que o modelo geral não conhece bem.',
    passos: [
      { titulo: 'Identificar o assunto', acao: 'Verificar o tema da audiência.', efeito: 'O tema define quais termos técnicos devem aparecer.', porque: 'O assunto em pauta determina o vocabulário das falas.' },
      { titulo: 'Personalizar o modelo', acao: 'Alimentar o modelo de linguagem com textos do domínio.', efeito: 'Os termos especializados passam a ter probabilidade maior.', porque: 'Termos raros têm baixa probabilidade no modelo genérico.' },
    ],
    resumo: 'O assunto define o vocabulário. Textos do domínio fazem o modelo reconhecer os termos especializados.',
  },
  treino: {
    decisoes: [
      {
        id: 'caso-1',
        situacao: 'O que mais influencia a presença de termos técnicos numa audiência pública?',
        expected: 'assunto',
        options: [
          { value: 'assunto', label: 'O assunto em pauta', why: 'O tema da sessão determina os termos técnicos que aparecem.' },
          { value: 'horario', label: 'O horário da sessão', why: 'O horário não determina o vocabulário das falas.' },
        ],
      },
      {
        id: 'caso-2',
        situacao: 'Um termo muito especializado recebe probabilidade baixa no modelo genérico. Qual é o motivo?',
        expected: 'frequencia',
        options: [
          { value: 'frequencia', label: 'Baixa frequência nos dados gerais', why: 'Termos especializados são pouco frequentes nos dados gerais.' },
          { value: 'tamanho', label: 'Tamanho da palavra', why: 'O tamanho da palavra não explica a probabilidade baixa.' },
        ],
      },
      {
        id: 'caso-3',
        situacao: 'Uma palavra soa igual a outra, e o modelo precisa escolher a grafia. O que decide a escolha?',
        expected: 'contexto',
        options: [
          { value: 'contexto', label: 'O contexto da frase', why: 'O modelo se apoia no contexto para escolher entre grafias homófonas.' },
          { value: 'isolada', label: 'A frequência isolada da palavra', why: 'Sem o contexto, a frequência isolada não decide a grafia correta.' },
        ],
      },
    ],
  },
};

const r5 = {
  nodeId: node('r5'),
  title: 'Vocabulário próprio da Casa',
  mecanica: 'classificar',
  cartoes: ['rf-1-6-c25', 'rf-1-6-c26', 'rf-1-6-c27', 'rf-1-6-c29', 'rf-1-6-c30', 'rf-1-6-c31'],
  exemplo: {
    situacao: 'Uma lista de nomes de parlamentares é usada na transcrição de uma nova legislatura.',
    passos: [
      { titulo: 'Verificar a composição', acao: 'Comparar a lista com a composição atual da Casa.', efeito: 'Há nomes de parlamentares que já não estão na Casa e novos que faltam.', porque: 'A composição muda a cada legislatura.' },
      { titulo: 'Atualizar a lista', acao: 'Atualizar a lista de nomes antes de transcrever.', efeito: 'Os nomes passam a corresponder à composição atual.', porque: 'Nomes próprios são a família mais sensível para a fidelidade do registro.' },
    ],
    resumo: 'Nomes próprios exigem atualização a cada legislatura. Um nome errado compromete a fidelidade do registro.',
  },
  treino: {
    decisoes: [
      {
        id: 'caso-1',
        situacao: 'Uma nova legislatura começou e a lista de parlamentares não foi revisada. O que fazer?',
        expected: 'atualizar',
        options: [
          { value: 'atualizar', label: 'Atualizar a lista', why: 'A composição da Casa mudou, e a lista precisa acompanhar essa mudança.' },
          { value: 'manter', label: 'Manter a lista antiga', why: 'A lista antiga não corresponde à composição atual da Casa.' },
        ],
      },
      {
        id: 'caso-2',
        situacao: 'Qual é a forma escrita padronizada de «PEC quarenta e cinco de dois mil e dezenove»?',
        expected: 'pec',
        options: [
          { value: 'pec', label: 'PEC 45/2019', why: 'A forma padronizada usa a sigla, o número e o ano.' },
          { value: 'extenso', label: 'PEC quarenta e cinco de dois mil e dezenove', why: 'A forma por extenso não é a escrita padronizada do registro.' },
        ],
      },
      {
        id: 'caso-3',
        situacao: 'A expressão latina «data venia» aparece numa frase em português. O modelo deve aportuguesar a grafia?',
        expected: 'manter',
        options: [
          { value: 'manter', label: 'Manter a grafia latina', why: 'Latinismos devem ser preservados; aportuguesar altera a expressão.' },
          { value: 'aportuguesar', label: 'Aportuguesar', why: 'Aportuguesar a grafia altera a expressão e é um erro de transcrição.' },
        ],
      },
    ],
  },
};

const r6 = {
  nodeId: node('r6'),
  title: 'Desempenho desigual e avaliação',
  mecanica: 'ordenar',
  cartoes: ['rf-1-6-c32', 'rf-1-6-c33', 'rf-1-6-c34', 'rf-1-6-c35', 'rf-1-6-c36', 'rf-1-6-c37'],
  exemplo: {
    situacao: 'Uma WER geral aceitável esconde diferenças de desempenho entre oradores.',
    passos: [
      { titulo: 'Separar os resultados', acao: 'Separar a WER por região, gênero e tipo de sessão.', efeito: 'Aparecem grupos com erro bem acima da média.', porque: 'Um único valor geral pode esconder essas diferenças.' },
      { titulo: 'Investigar a causa', acao: 'Examinar as condições de gravação antes de atribuir o erro aos oradores.', efeito: 'Parte da disparidade vem da captação, não da voz.', porque: 'Condições de gravação podem explicar a diferença de erro.' },
    ],
    resumo: 'Separe a WER antes de concluir. A revisão humana continua indispensável para registros oficiais.',
  },
  treino: {
    etapas: [
      { id: 'separar', label: 'Separar a WER por grupo de falantes', why: 'É preciso separar os resultados para revelar disparidades escondidas pelo valor geral.' },
      { id: 'investigar', label: 'Investigar as condições de gravação', why: 'Antes de atribuir a disparidade às vozes, examine a captação do áudio.' },
      { id: 'revisao', label: 'Revisão humana antes do registro oficial', why: 'Transcrição automática para registro oficial precisa de revisão humana.' },
    ],
    ordemCorreta: ['separar', 'investigar', 'revisao'],
    ordemInicial: ['revisao', 'separar', 'investigar'],
  },
};

export const RF16_PRACTICES = Object.freeze([r1, r2, r3, r4, r5, r6].map(p => Object.freeze(p)));

export function recommendRf16Practice(activity, { mapa = rfMapa, cartoes = rfCartoes } = {}) {
  return recommendRfPractice(activity, {
    topicId: RF16_TOPIC_ID,
    label: 'RF 1.6',
    subjectId: 'rf',
    practices: RF16_PRACTICES,
    mapa,
    cartoes,
    nodeOf: ramo => node(ramo.id),
    source: RF16_SOURCE_FILE,
  });
}
