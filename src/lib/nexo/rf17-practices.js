// Práticas visuais NEXO do RF 1.7 · Transcrição em tempo real.
// Cada Tópico direto (r1 a r6) tem exemplo resolvido, treino com caso inédito e correção por decisão.
// Mecânicas: classificar (decisões por caso) e ordenar (sequência de entrega ao cliente).
// Os cartões citados são do próprio Tópico; o validador recusa citação fora dele.
// Os nodeIds são os ids dos Tópicos no mapa canônico do kit (já completos no mapa).

import rfMapa from '../../data/kits/rf/rf-1-7/mapa.json' with { type: 'json' };
import rfCartoes from '../../data/kits/rf/rf-1-7/cartoes.json' with { type: 'json' };
import { recommendRfPractice } from './rf-practices-core.js';

export const RF17_TOPIC_ID = 'rf-1-7';
export const RF17_SOURCE_FILE = 'rf-1-7 · Transcrição em tempo real';

const KIT = 'kit-arr-rf-1.7-transcricao-em-tempo-real-2026-12-01';
const node = key => `${KIT}-${key}`;

const r1 = {
  nodeId: node('r1'),
  title: 'Modos de processamento',
  mecanica: 'classificar',
  cartoes: ['rf-1-7-c01', 'rf-1-7-c02', 'rf-1-7-c03', 'rf-1-7-c05'],
  exemplo: {
    situacao: 'Um mesmo arquivo de áudio pode ser transcrito depois de gravado ou logo após cada trecho.',
    passos: [
      { titulo: 'Verificar quando o áudio é enviado', acao: 'Comparar o envio depois da gravação com o envio trecho a trecho.', efeito: 'No primeiro caso a transcrição chega ao final; no segundo, chega perto do tempo real.', porque: 'O processamento em lote começa depois da gravação; o quase tempo real começa logo após cada trecho.' },
      { titulo: 'Escolher o modo', acao: 'Adotar o modo que entrega a transcrição com atraso pequeno e previsível.', efeito: 'O quase tempo real atende à legendagem; o lote atende ao arquivo já gravado.', porque: 'O atraso pequeno e previsível é o que caracteriza o tempo real.' },
    ],
    resumo: 'Lote espera a gravação terminar. Tempo real entrega com atraso pequeno e previsível.',
  },
  treino: {
    decisoes: [
      {
        id: 'caso-1',
        situacao: 'Um arquivo de sessão já gravada é transcrito depois, e a transcrição chega ao final do processamento. Qual modo é esse?',
        expected: 'lote',
        options: [
          { value: 'lote', label: 'Processamento em lote', why: 'O áudio é enviado depois de gravado, e a transcrição chega ao final do processamento.' },
          { value: 'quase', label: 'Quase tempo real', why: 'No quase tempo real cada trecho é processado logo após a gravação, não ao final.' },
        ],
      },
      {
        id: 'caso-2',
        situacao: 'Cada trecho é processado logo após ser gravado, com atraso pequeno. Qual modo é esse?',
        expected: 'quase',
        options: [
          { value: 'lote', label: 'Processamento em lote', why: 'No lote a transcrição chega ao final, o que não descreve trechos processados logo após a gravação.' },
          { value: 'quase', label: 'Quase tempo real', why: 'Cada trecho começa a ser processado logo após a gravação, com atraso pequeno e previsível.' },
        ],
      },
      {
        id: 'caso-3',
        situacao: 'O atraso da transcrição deve ser pequeno e previsível para a legenda acompanhar a fala. É isso que o tempo real exige?',
        expected: 'sim',
        options: [
          { value: 'sim', label: 'Sim', why: 'Atraso pequeno e previsível é o que a transcrição em tempo real exige.' },
          { value: 'nao', label: 'Não, pode ser grande', why: 'Um atraso grande faz a legenda perder o acompanhamento da fala.' },
        ],
      },
    ],
  },
};

const r2 = {
  nodeId: node('r2'),
  title: 'Resultados parciais e finais',
  mecanica: 'classificar',
  cartoes: ['rf-1-7-c06', 'rf-1-7-c07', 'rf-1-7-c08', 'rf-1-7-c10', 'rf-1-7-c11', 'rf-1-7-c12'],
  exemplo: {
    situacao: 'A legenda mostra uma palavra que, com mais áudio, muda.',
    passos: [
      { titulo: 'Reconhecer o parcial', acao: 'Exibir a hipótese parcial enquanto o segmento ainda não fechou.', efeito: 'O texto pode mudar quando chega o contexto seguinte.', porque: 'Resultado parcial pode ser revisto antes do fechamento do segmento.' },
      { titulo: 'Estabilizar com cuidado', acao: 'Fixar palavras antes do fechamento para reduzir trocas na leitura.', efeito: 'A leitura fica estável, mas a precisão pode cair.', porque: 'Estabilizar antecipadamente tem como custo a menor precisão.' },
    ],
    resumo: 'Parcial pode mudar. Estabilizar cedo reduz trocas na leitura, ao custo de precisão.',
  },
  treino: {
    decisoes: [
      {
        id: 'caso-1',
        situacao: 'Um resultado parcial já exibido pode ser revisto pelo reconhecedor?',
        expected: 'sim',
        options: [
          { value: 'sim', label: 'Sim', why: 'O contexto do áudio seguinte pode levar o reconhecedor a rever palavras já exibidas.' },
          { value: 'nao', label: 'Não', why: 'Resultados parciais podem ser revistos antes de o segmento fechar.' },
        ],
      },
      {
        id: 'caso-2',
        situacao: 'A estabilização antecipada na AWS fixa palavras antes do fim do segmento. Qual é o custo?',
        expected: 'precisao',
        options: [
          { value: 'precisao', label: 'Menor precisão', why: 'Fixar cedo reduz a precisão, pois falta o contexto que chegaria depois.' },
          { value: 'velocidade', label: 'Mais atraso', why: 'O custo de estabilizar cedo é a precisão, não o atraso.' },
        ],
      },
      {
        id: 'caso-3',
        situacao: 'O indicador de estabilidade do Google estima a chance de um resultado intermediário permanecer igual. Ele serve para reduzir o quê?',
        expected: 'trocas',
        options: [
          { value: 'trocas', label: 'Mudanças sucessivas no texto exibido', why: 'O indicador mostra quais resultados provavelmente não mudarão, reduzindo trocas na tela.' },
          { value: 'precisao', label: 'A precisão da palavra final', why: 'O indicador trata da estabilidade do intermediário, não da precisão final.' },
        ],
      },
    ],
  },
};

const r3 = {
  nodeId: node('r3'),
  title: 'Detecção de fim de fala',
  mecanica: 'classificar',
  cartoes: ['rf-1-7-c13', 'rf-1-7-c15', 'rf-1-7-c16', 'rf-1-7-c17', 'rf-1-7-c18'],
  exemplo: {
    situacao: 'Uma sessão contínua precisa ser dividida em segmentos de fala.',
    passos: [
      { titulo: 'Detectar o fim', acao: 'Identificar o quadro em que a fala termina.', efeito: 'O endpointing marca o fim do segmento.', porque: 'O endpointing procura o ponto em que a fala termina.' },
      { titulo: 'Conferir a hesitação', acao: 'Verificar se o segmento não foi fechado durante uma hesitação.', efeito: 'Um fechamento precoce corta a frase no meio.', porque: 'Fim precoce é um dos dois erros de fechamento.' },
    ],
    resumo: 'Fechar cedo demais corta a frase. Fechar tarde demais aumenta a latência.',
  },
  treino: {
    decisoes: [
      {
        id: 'caso-1',
        situacao: 'O endpointing fecha o segmento durante uma hesitação do orador. O que acontece com a frase?',
        expected: 'cortada',
        options: [
          { value: 'cortada', label: 'A frase é cortada', why: 'Um fechamento precoce corta a frase no meio da hesitação.' },
          { value: 'completa', label: 'A frase fica completa', why: 'Fechar durante a hesitação é justamente o que corta a frase.' },
        ],
      },
      {
        id: 'caso-2',
        situacao: 'O endpointing fecha o segmento tarde demais. Qual é o efeito sobre a latência?',
        expected: 'aumenta',
        options: [
          { value: 'aumenta', label: 'Aumenta', why: 'Esperar além do fim da fala aumenta a latência.' },
          { value: 'diminui', label: 'Diminui', why: 'Fechar tarde demais atrasa a entrega, portanto aumenta a latência.' },
        ],
      },
      {
        id: 'caso-3',
        situacao: 'O método simples de endpointing espera um intervalo fixo de silêncio após detectar fala. Isso basta sempre?',
        expected: 'nao',
        options: [
          { value: 'sim', label: 'Sim, sempre basta', why: 'Um intervalo fixo pode fechar cedo ou tarde demais, conforme a fala.' },
          { value: 'nao', label: 'Não, pode errar nos dois sentidos', why: 'O intervalo fixo pode gerar fim precoce ou tardio, por isso há os dois erros de fechamento.' },
        ],
      },
    ],
  },
};

const r4 = {
  nodeId: node('r4'),
  title: 'Latência e precisão',
  mecanica: 'classificar',
  cartoes: ['rf-1-7-c19', 'rf-1-7-c20', 'rf-1-7-c21', 'rf-1-7-c22', 'rf-1-7-c23', 'rf-1-7-c24'],
  exemplo: {
    situacao: 'A equipe quer reduzir a latência, mas sem perder precisão.',
    passos: [
      { titulo: 'Decompor a latência', acao: 'Separar o atraso do endpointer e o tempo de finalização.', efeito: 'Cada componente pode ser tratado em separado.', porque: 'A latência soma o atraso do endpointer e o tempo de finalização.' },
      { titulo: 'Escolher o compromisso', acao: 'Avaliar se aguardar mais contexto compensa o atraso extra.', efeito: 'Mais contexto futuro reduz a taxa de erro, mas aumenta o atraso.', porque: 'Há um compromisso entre atraso e acerto.' },
    ],
    resumo: 'Latência e precisão se contrapõem. Mais contexto futuro melhora o acerto e custa atraso.',
  },
  treino: {
    decisoes: [
      {
        id: 'caso-1',
        situacao: 'Mantidos os demais componentes, blocos de áudio menores reduzem a latência. Qual é o efeito?',
        expected: 'diminui',
        options: [
          { value: 'diminui', label: 'Diminui a latência', why: 'Blocos menores são processados mais cedo, o que reduz a latência.' },
          { value: 'aumenta', label: 'Aumenta a latência', why: 'Blocos menores tornam a entrega mais rápida, não mais lenta.' },
        ],
      },
      {
        id: 'caso-2',
        situacao: 'Aguardar mais contexto futuro antes de entregar tende a fazer o quê com a taxa de erro de palavras?',
        expected: 'diminui',
        options: [
          { value: 'diminui', label: 'Diminuir', why: 'Mais contexto futuro melhora a previsão e reduz a taxa de erro de palavras.' },
          { value: 'aumenta', label: 'Aumentar', why: 'Aguardar contexto tende a reduzir o erro, ao custo de atraso.' },
        ],
      },
      {
        id: 'caso-3',
        situacao: 'Num fluxo em dois passos, o segundo modelo reprocessa o áudio. O que ele faz?',
        expected: 'reprocessa',
        options: [
          { value: 'reprocessa', label: 'Reprocessa com mais contexto', why: 'O segundo passo reprocessa o áudio com mais contexto para melhorar o resultado.' },
          { value: 'corta', label: 'Corta o segmento', why: 'O segundo modelo não corta o segmento; ele reprocessa o áudio.' },
        ],
      },
    ],
  },
};

const r5 = {
  nodeId: node('r5'),
  title: 'Troca de dados em streaming',
  mecanica: 'ordenar',
  cartoes: ['rf-1-7-c25', 'rf-1-7-c26', 'rf-1-7-c27', 'rf-1-7-c28'],
  exemplo: {
    situacao: 'Um cliente envia áudio e recebe texto ao mesmo tempo, pelo mesmo canal.',
    passos: [
      { titulo: 'Enviar o áudio', acao: 'O cliente envia blocos de áudio conforme a fala acontece.', efeito: 'O serviço já pode começar a responder.', porque: 'O serviço pode começar a devolver texto assim que o áudio começa a chegar.' },
      { titulo: 'Receber o texto', acao: 'O serviço entrega o texto em incrementos e marca os intermediários.', efeito: 'O cliente recebe texto parcial que ainda pode mudar.', porque: 'O texto é entregue em incrementos, com hipóteses intermediárias não finais.' },
    ],
    resumo: 'O envio e a resposta acontecem juntos. O texto chega em incrementos e o resultado final vem ao fechar o segmento.',
  },
  treino: {
    etapas: [
      { id: 'envio', label: 'Cliente envia os blocos de áudio', why: 'O cliente começa enviando áudio, e continua enviando enquanto recebe texto.' },
      { id: 'parcial', label: 'Serviço devolve texto em incrementos', why: 'O texto chega em incrementos, marcados como intermediários enquanto o segmento não fecha.' },
      { id: 'final', label: 'Segmento fechado com resultado final', why: 'O resultado final chega quando o segmento fecha, depois dos incrementos.' },
    ],
    ordemCorreta: ['envio', 'parcial', 'final'],
    ordemInicial: ['final', 'envio', 'parcial'],
  },
};

const r6 = {
  nodeId: node('r6'),
  title: 'Legendagem e registro parlamentar',
  mecanica: 'classificar',
  cartoes: ['rf-1-7-c29', 'rf-1-7-c30', 'rf-1-7-c31', 'rf-1-7-c32', 'rf-1-7-c33', 'rf-1-7-c34', 'rf-1-7-c36'],
  exemplo: {
    situacao: 'A Câmara precisa de legenda ao vivo para a sessão e de transcrição oficial depois.',
    passos: [
      { titulo: 'Separar as finalidades', acao: 'Atender a legenda ao vivo com streaming e a transcrição oficial com o processamento dos trechos gravados.', efeito: 'Cada finalidade tem seu regime.', porque: 'A legenda acompanha a fala; o registro oficial parte do que já foi gravado.' },
      { titulo: 'Usar a estenotipia como referência', acao: 'Comparar a velocidade do sistema com a da estenotipia.', efeito: 'A velocidade da estenotipia serve de parâmetro humano.', porque: 'A apostila usa a estenotipia como referência de velocidade.' },
    ],
    resumo: 'Legenda ao vivo pede streaming. O registro oficial parte dos trechos gravados.',
  },
  treino: {
    decisoes: [
      {
        id: 'caso-1',
        situacao: 'Qual aplicação ajuda o público a acompanhar a sessão por escrito enquanto ela ocorre?',
        expected: 'legendagem',
        options: [
          { value: 'legendagem', label: 'Legendagem ao vivo', why: 'A legenda ao vivo oferece ao público uma forma escrita de acompanhar as falas.' },
          { value: 'lote', label: 'Transcrição em lote', why: 'O lote processa trechos já gravados, não acompanha a sessão enquanto ela ocorre.' },
        ],
      },
      {
        id: 'caso-2',
        situacao: 'Em que aspecto a apostila usa a estenotipia como referência humana?',
        expected: 'velocidade',
        options: [
          { value: 'velocidade', label: 'Velocidade de transcrição', why: 'A estenotipia é usada como referência de velocidade na transcrição em tempo real.' },
          { value: 'custo', label: 'Custo do equipamento', why: 'A referência adotada é a velocidade de transcrição, não o custo.' },
        ],
      },
      {
        id: 'caso-3',
        situacao: 'Os trechos já gravados de uma sessão vão ao registro oficial da Câmara. Como são processados?',
        expected: 'lote',
        options: [
          { value: 'lote', label: 'Em lote, depois da gravação', why: 'Trechos já gravados são processados em lote, depois da gravação.' },
          { value: 'streaming', label: 'Em streaming, durante a sessão', why: 'O fluxo do registro trata trechos já gravados, processados em lote.' },
        ],
      },
    ],
  },
};

export const RF17_PRACTICES = Object.freeze([r1, r2, r3, r4, r5, r6].map(p => Object.freeze(p)));

export function recommendRf17Practice(activity, { mapa = rfMapa, cartoes = rfCartoes } = {}) {
  return recommendRfPractice(activity, {
    topicId: RF17_TOPIC_ID,
    label: 'RF 1.7',
    subjectId: 'rf',
    practices: RF17_PRACTICES,
    mapa,
    cartoes,
    nodeOf: ramo => ramo.id,
    source: RF17_SOURCE_FILE,
  });
}
