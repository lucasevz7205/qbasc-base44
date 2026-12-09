// Práticas visuais NEXO «Modelos de ASR pelo nome» (RF 1.2, com as duas gerações clássicas do RF 1.1).
// Três práticas transversais, no motor comum (kit-practice-engine.js): o nome de cada modelo, a etapa
// de cada um e o modelo que atende a cada pedido. Não substituem as bancadas por Tópico (r1 a r6) do
// RF 1.2: somam-se a elas, com identificadores próprios (`modelos-*`).
// Fonte: mapas e cartões dos kits RF 1.1 (Etapa 02 — Cap. 1.1) e RF 1.2 (Etapa 03 — 1.2). Os exemplos
// da exploração resumem a apostila; os casos do treino são inéditos (origem: inédito Fable) e não
// descrevem sistema real.
import mapaRf12 from '../../data/kits/rf/rf-1-2/mapa.json' with { type: 'json' };
import cartoesRf12 from '../../data/kits/rf/rf-1-2/cartoes.json' with { type: 'json' };
import cartoesRf11 from '../../data/kits/rf/rf-1-1/cartoes.json' with { type: 'json' };
import { cartoesDoModelo, criarAtividades, destinosDo, exemplosDa, problemasDoModelo, treinosDa } from './kit-practice-engine.js';

export const RFN_TOPIC_ID = 'rf-1-2';
export const RFN_SUBJECT_ID = 'rf';
export const RFN_NODE_IDS = Object.freeze(['modelos-nomes', 'modelos-etapas', 'modelos-escolha']);
export const RFN_ETIQUETA = 'RF 1.1 e 1.2 · Modelos de ASR';
const KIT_TITULO = 'RF 1.2 · Modelos de fala end-to-end';
const INEDITO = 'Casos inéditos do treino, sem valor de regra.';

export const RFN_CARTOES = Object.freeze([...cartoesRf12, ...cartoesRf11]);
const a = n => 'rf-1-1-c' + n;
const b = n => 'rf-1-2-c' + String(n).padStart(2, '0');

// Os oito nomes. `value` é também a chave do esquema na figura (anatomy/rf-nomes-galeria.mjs).
const NOMES = Object.freeze({
  hmmgmm: { value: 'hmmgmm', label: 'HMM-GMM (clássico, 1ª geração)', curto: 'HMM-GMM', desc: 'Clássico estatístico: o HMM modela a sucessão e a duração dos fones; a GMM mede o ajuste de cada quadro a um estado.' },
  dnnhmm: { value: 'dnnhmm', label: 'DNN-HMM (híbrido, 2ª geração)', curto: 'DNN-HMM', desc: 'Híbrido: a rede neural profunda substitui a GMM; HMM, léxico, modelo de linguagem e decodificador continuam separados.' },
  ctc: { value: 'ctc', label: 'CTC', curto: 'CTC', desc: 'Família end-to-end que emite um símbolo ou um branco a cada quadro e supõe saídas independentes entre si, dado o áudio.' },
  rnnt: { value: 'rnnt', label: 'Transdutor (RNN-T)', curto: 'RNN-T', desc: 'Família end-to-end com codificador, rede de predição e rede conjunta: segue o áudio quadro a quadro, com memória do que já emitiu.' },
  las: { value: 'las', label: 'Listen, Attend and Spell (LAS)', curto: 'LAS', desc: 'Modelo de referência do codificador-decodificador com atenção: o ouvinte é o codificador; o soletrador, um decodificador com atenção.' },
  whisper: { value: 'whisper', label: 'Whisper', curto: 'Whisper', desc: 'Codificador-decodificador com atenção, Transformer nos dois lados, autorregressivo, treinado com supervisão fraca em massa.' },
  wav2vec: { value: 'wav2vec', label: 'wav2vec 2.0', curto: 'wav2vec 2.0', desc: 'Pré-treino autossupervisionado com áudio sem transcrição e, depois, ajuste fino com fala transcrita, usando CTC.' },
  conformer: { value: 'conformer', label: 'Conformer', curto: 'Conformer', desc: 'Tipo de codificador que combina convolução e autoatenção; não é uma quarta família de saída.' },
});
export const RFN_NOMES = NOMES;
const nomes = (...chaves) => chaves.map(chave => NOMES[chave]);
const it = (id, label, expected, cartao, why) => ({ id, label, expected, cartao, why });

function pratica(p) {
  const modelos = [...exemplosDa(p).map(exemplo => exemplo.modelo), ...treinosDa(p)];
  const usados = new Set(modelos.flatMap(cartoesDoModelo));
  return Object.freeze({ ...p, mecanica: p.treino.mecanica, cartoes: [...usados], etiqueta: RFN_ETIQUETA });
}

// ---------- 1 · O nome de cada modelo ----------
const nomesPratica = pratica({
  nodeId: 'modelos-nomes',
  title: 'O nome de cada modelo de ASR',
  objetivo: 'Ligar a marca que identifica cada modelo (o que ele é e como funciona) ao nome certo, das duas gerações clássicas às famílias e aos modelos end-to-end.',
  exemplo: {
    caso: 'Quatro definições da apostila, cada uma de um nome diferente. A placa de cada nome se abre e mostra o esquema do modelo quando a ficha certa chega a ela.',
    modelo: {
      mecanica: 'associar',
      rotuloDestinos: 'Nomes dos modelos',
      alvos: nomes('wav2vec', 'dnnhmm', 'conformer', 'ctc'),
      itens: [
        it('rede', 'Rede neural profunda no lugar da mistura de gaussianas; o HMM continua cuidando do tempo.', 'dnnhmm', a('13-a'), 'É a troca que define o híbrido: sai a GMM, entra a rede neural, e o HMM segue modelando a estrutura temporal.'),
        it('branco', 'A cada quadro, um símbolo ou um branco; depois, fundem-se as repetições e removem-se os brancos.', 'ctc', [b(19), b(22), b(23)], 'Símbolo ou branco por quadro, com a redução em dois passos, é a assinatura da CTC.'),
        it('codificador', 'Não é família de saída: é um tipo de codificador, que une convolução e autoatenção.', 'conformer', [b(52), b(57)], 'O Conformer é codificador e pode alimentar qualquer uma das três famílias de saída.'),
        it('pretreino', 'Aprendizado autossupervisionado com áudio sem transcrição, seguido de ajuste fino.', 'wav2vec', b(58), 'O wav2vec 2.0 pré-treina sem rótulos e só depois recebe fala transcrita.'),
      ],
    },
    passos: [
      { titulo: 'Galeria', acao: 'Leia as quatro fichas e os quatro nomes. Em cada ficha, pergunte: que peça ou que modo de treino só esse modelo tem?', resposta: {}, efeito: 'As quatro placas estão fechadas, só com o nome.', porque: 'O nome se prende a uma marca: a peça trocada, o símbolo especial, o tipo de componente ou a estratégia de dados.' },
      { titulo: 'Híbrido', acao: 'Leve a ficha da rede neural no lugar da GMM ao nome DNN-HMM.', resposta: { rede: 'dnnhmm' }, efeito: 'A placa DNN-HMM abre: os estados do HMM em cima, a rede neural embaixo.', porque: 'O próprio nome descreve a mistura: DNN para o som, HMM para o tempo.' },
      { titulo: 'Branco', acao: 'Leve a ficha do símbolo ou branco por quadro ao nome CTC.', resposta: { rede: 'dnnhmm', branco: 'ctc' }, efeito: 'A placa CTC abre: a fita de quadros com o branco e o texto reduzido.', porque: 'O branco e a redução (fundir, depois remover) são a resposta da CTC ao alinhamento.' },
      { titulo: 'Codificador', acao: 'Leve a ficha da convolução com autoatenção ao nome Conformer.', resposta: { rede: 'dnnhmm', branco: 'ctc', codificador: 'conformer' }, efeito: 'A placa Conformer abre: um bloco com as duas metades.', porque: 'Convolução para padrões locais, autoatenção para relações globais: é uma escolha de codificador.' },
      { titulo: 'Pré-treino', acao: 'Leve a ficha do áudio sem transcrição ao nome wav2vec 2.0.', resposta: { rede: 'dnnhmm', branco: 'ctc', codificador: 'conformer', pretreino: 'wav2vec' }, efeito: 'As quatro placas ficam abertas, cada uma com o seu esquema.', porque: 'Autossupervisão primeiro, ajuste fino depois: a estratégia de dados do wav2vec 2.0.' },
    ],
    resumo: 'DNN-HMM: rede neural no lugar da GMM, HMM mantido. CTC: símbolo ou branco por quadro. Conformer: codificador com convolução e autoatenção. wav2vec 2.0: pré-treino sem rótulo e ajuste fino.',
  },
  treino: {
    mecanica: 'associar',
    origem: 'inédito Fable',
    caso: 'Oito fichas técnicas de um catálogo fictício chegaram sem o nome do modelo. Devolva o nome a cada uma. ' + INEDITO,
    instrucao: 'Toque numa ficha e depois no nome do modelo. Cada nome recebe uma só ficha.',
    rotuloDestinos: 'Nomes dos modelos',
    alvos: nomes('ctc', 'conformer', 'hmmgmm', 'wav2vec', 'rnnt', 'dnnhmm', 'whisper', 'las'),
    itens: [
      it('gauss', 'Curvas gaussianas ponderadas medem cada quadro; uma cadeia de estados cuida da duração dos fones.', 'hmmgmm', a('11-a'), 'GMM para o ajuste do quadro e HMM para a sucessão no tempo: a 1ª geração.'),
      it('janela', 'Transformer no codificador e no decodificador; escreve um token por vez, em janelas de 30 segundos.', 'whisper', [b(42), b(46), b(47)], 'Transformer dos dois lados, autorregressivo e com janelas de 30 segundos: é o Whisper.'),
      it('pecas', 'Codificador acústico, rede de predição e rede conjunta, treinados juntos.', 'rnnt', [b(31), b(32)], 'As três peças do transdutor: a rede de predição lembra o que saiu e a conjunta decide o próximo símbolo.'),
      it('soletra', 'Um ouvinte e um soletrador: o texto sai sem supor independência entre os caracteres.', 'las', [b(43), b(44), b(45)], 'Ouvinte (codificador) e soletrador (decodificador com atenção) são as duas partes do Listen, Attend and Spell.'),
      it('mascara', 'Recebe a forma de onda bruta, aprende primeiro sem rótulo e depois se ajusta com pouca fala transcrita.', 'wav2vec', [b(58), b(60), b(61)], 'Onda bruta, autossupervisão e ajuste fino com poucos minutos transcritos: wav2vec 2.0.'),
      it('preso', 'Saídas condicionalmente independentes, presas a cada quadro; costuma receber um modelo de linguagem externo.', 'ctc', [b(25), b(26), b(27)], 'A independência condicional é o limite da CTC pura, que por isso se combina com modelo de linguagem externo.'),
      it('acustica', 'Rede neural só na peça acústica, com léxico e modelo de linguagem ainda separados.', 'dnnhmm', [b(3), a('13-b')], 'Rede neural em uma peça e os demais blocos avulsos: é o híbrido, e não um end-to-end.'),
      it('local', 'Padrões locais por convolução e relações globais por autoatenção, com economia de parâmetros.', 'conformer', [b(55), b(56), b(57)], 'A combinação de convolução e autoatenção é o Conformer, um codificador.'),
    ],
  },
});

// ---------- 2 · De quem é esta etapa? ----------
const etapasPratica = pratica({
  nodeId: 'modelos-etapas',
  title: 'De quem é esta etapa?',
  objetivo: 'Atribuir cada etapa de treino ou de funcionamento ao modelo que a executa, sem trocar o que é da CTC, do transdutor, do Whisper, do wav2vec 2.0 e das duas gerações clássicas.',
  exemplo: {
    caso: 'Três respostas ao alinhamento entre quadros e símbolos, como a apostila as apresenta: branco, branco com memória e atenção. Quatro frases descrevem o ritmo de cada modelo.',
    modelo: {
      mecanica: 'classificar',
      rotuloDestinos: 'Nomes dos modelos',
      categorias: nomes('rnnt', 'whisper', 'ctc'),
      itens: [
        it('trecho', 'Precisa de um trecho inteiro para trabalhar.', 'whisper', b(50), 'No codificador-decodificador com atenção, a atenção opera sobre o enunciado, o que torna o tempo real menos natural.'),
        it('semmemoria', 'Decide o símbolo de cada quadro sem consultar os símbolos já emitidos.', 'ctc', [b(25), b(26)], 'É a independência condicional da CTC: cada símbolo fica preso ao seu quadro.'),
        it('memoria', 'Segue o áudio quadro a quadro, pode emitir branco e lembra o que já emitiu.', 'rnnt', [b(34), b(35), b(31)], 'O transdutor herda o ritmo e o branco da CTC e acrescenta a memória da rede de predição.'),
        it('token', 'Escreve um token por vez, consultando o áudio por atenção e o que já escreveu.', 'whisper', [b(46), b(70)], 'É o decodificador autorregressivo do Whisper.'),
      ],
    },
    passos: [
      { titulo: 'Galeria', acao: 'Leia as quatro frases e pergunte, em cada uma: o texto acompanha o áudio quadro a quadro ou espera o trecho inteiro?', resposta: {}, efeito: 'As três placas estão fechadas e as quatro fichas esperam na bandeja.', porque: 'O ritmo separa as famílias: CTC e transdutor seguem o quadro; a atenção olha o enunciado.' },
      { titulo: 'Sem memória', acao: 'Leve à CTC a frase que decide cada quadro sem olhar o que já saiu.', resposta: { semmemoria: 'ctc' }, efeito: 'A placa CTC abre, com a fita de quadros.', porque: 'Na CTC as saídas são independentes entre si, dado o áudio.' },
      { titulo: 'Com memória', acao: 'Leve ao transdutor a frase do branco com memória.', resposta: { semmemoria: 'ctc', memoria: 'rnnt' }, efeito: 'A placa RNN-T abre, com as três peças.', porque: 'A rede de predição recebe o símbolo anterior: é o que o transdutor soma à CTC.' },
      { titulo: 'Atenção', acao: 'Leve ao Whisper as duas frases que restam.', resposta: { semmemoria: 'ctc', memoria: 'rnnt', trecho: 'whisper', token: 'whisper' }, efeito: 'A placa Whisper abre e guarda duas fichas.', porque: 'Token a token, com atenção sobre um trecho inteiro: as duas frases descrevem o mesmo modelo.' },
    ],
    resumo: 'CTC: branco, sem memória. Transdutor: branco com memória (rede de predição). Whisper: atenção sobre o trecho inteiro, um token por vez.',
  },
  treino: {
    mecanica: 'classificar',
    origem: 'inédito Fable',
    caso: 'No quadro de uma oficina fictícia, oito etapas ficaram sem dono. Devolva cada uma ao modelo que a executa. Um nome pode receber mais de uma etapa. ' + INEDITO,
    instrucao: 'Toque numa etapa e depois no nome do modelo que a executa.',
    rotuloDestinos: 'Nomes dos modelos',
    categorias: nomes('whisper', 'hmmgmm', 'rnnt', 'wav2vec', 'ctc', 'dnnhmm'),
    itens: [
      it('anterior', 'Receber o símbolo emitido anteriormente, para lembrar o que já saiu.', 'rnnt', b(31), 'É o papel da rede de predição do transdutor.'),
      it('caminhos', 'Somar, no treino, a probabilidade de todos os caminhos que se reduzem à transcrição correta.', 'ctc', b(18), 'Somar os caminhos é como a CTC treina sem dados segmentados.'),
      it('troca', 'Trocar a mistura de gaussianas por uma rede neural profunda na avaliação dos estados.', 'dnnhmm', a('13-a'), 'A troca da GMM pela rede neural define o híbrido DNN-HMM.'),
      it('marcas', 'Avançar a janela de áudio com marcas de tempo previstas pelo próprio modelo.', 'whisper', [b(47), b(48)], 'O Whisper processa janelas de 30 segundos e usa as próprias marcas de tempo para avançar.'),
      it('fundir', 'Fundir os símbolos repetidos e só depois remover os brancos.', 'ctc', [b(22), b(23)], 'A redução em dois passos, nessa ordem, é da CTC.'),
      it('curvas', 'Medir, com curvas gaussianas ponderadas, o ajuste de cada quadro a um estado.', 'hmmgmm', a('11-a'), 'É a função da GMM na 1ª geração; o HMM cuida do tempo.'),
      it('ajuste', 'Depois do pré-treino com áudio sem rótulo, fazer o ajuste fino com fala transcrita.', 'wav2vec', [b(58), b(15)], 'Pré-treino autossupervisionado e ajuste fino são as duas fases do wav2vec 2.0.'),
      it('conjunta', 'Combinar o quadro do codificador com o histórico de símbolos para decidir a próxima emissão.', 'rnnt', b(32), 'É o que faz a rede conjunta do transdutor.'),
    ],
  },
});

// ---------- 3 · Que modelo atende ao pedido? ----------
const escolhaPratica = pratica({
  nodeId: 'modelos-escolha',
  title: 'Que modelo atende ao pedido?',
  objetivo: 'Reconhecer a capacidade ou o limite de cada modelo num pedido concreto e apontar o nome que atende, sem trocar os rótulos de wav2vec 2.0 e Whisper.',
  exemplo: {
    caso: 'A apostila opõe os dois modelos mais citados da geração end-to-end: os dois respondem ao mesmo problema (transcrever com cuidado é caro) de modos opostos. A pegadinha típica é trocar os rótulos.',
    modelo: {
      mecanica: 'comparar',
      lados: nomes('wav2vec', 'whisper'),
      itens: [
        it('massa', 'Aproveita transcrições imperfeitas em massa.', 'whisper', b(54), 'É a supervisão fraca do Whisper: muitos pares de áudio e texto, de qualidade variável.'),
        it('semtexto', 'Aproveita áudio sem transcrição.', 'wav2vec', b(58), 'O pré-treino autossupervisionado do wav2vec 2.0 dispensa a transcrição.'),
        it('onda', 'Recebe a forma de onda bruta.', 'wav2vec', b(60), 'A entrada do wav2vec 2.0 é a onda bruta; o Whisper converte o áudio em espectrograma log-Mel.'),
        it('horas', 'Treinado com 680.000 horas de áudio pareado com transcrições da internet.', 'whisper', b(62), 'A lição do Whisper é sobre escala de dados.'),
        it('minutos', 'Obteve bons resultados com dez minutos de fala transcrita.', 'wav2vec', b(61), 'Depois do pré-treino, pouco dado rotulado basta para o ajuste fino.'),
      ],
    },
    passos: [
      { titulo: 'Galeria', acao: 'Leia as cinco frases e pergunte, em cada uma: o dado de treino tem texto ou não tem?', resposta: {}, efeito: 'As duas placas estão fechadas.', porque: 'Os dois modelos se separam pela estratégia de dados, não pela qualidade.' },
      { titulo: 'Sem texto', acao: 'Leve ao wav2vec 2.0 as frases do áudio sem transcrição e da onda bruta.', resposta: { semtexto: 'wav2vec', onda: 'wav2vec' }, efeito: 'A placa wav2vec 2.0 abre: a onda com trechos mascarados.', porque: 'Autossupervisão: o modelo aprende com o próprio áudio.' },
      { titulo: 'Com texto imperfeito', acao: 'Leve ao Whisper as frases das transcrições em massa e das 680.000 horas.', resposta: { semtexto: 'wav2vec', onda: 'wav2vec', massa: 'whisper', horas: 'whisper' }, efeito: 'A placa Whisper abre: a janela de 30 segundos e os tokens.', porque: 'Supervisão fraca: muito áudio com transcrição disponível, sem curadoria fina.' },
      { titulo: 'Pouco rótulo', acao: 'Leve a frase dos dez minutos ao modelo que só precisa de rótulo no ajuste fino.', resposta: { semtexto: 'wav2vec', onda: 'wav2vec', massa: 'whisper', horas: 'whisper', minutos: 'wav2vec' }, efeito: 'A placa wav2vec 2.0 fica com três fichas e a do Whisper com duas.', porque: 'O pré-treino sem rótulo é o que permite ajustar com tão pouca fala transcrita.' },
    ],
    resumo: 'wav2vec 2.0: autossupervisionado, áudio sem transcrição, onda bruta, ajuste fino com pouco rótulo. Whisper: fracamente supervisionado, transcrições imperfeitas em massa, 680.000 horas.',
  },
  treino: {
    mecanica: 'classificar',
    origem: 'inédito Fable',
    caso: 'Oito pedidos do setor de registro da Câmara Municipal fictícia de Serra Azul. Indique o modelo cuja capacidade ou limite cada pedido descreve; um nome pode receber mais de um. ' + INEDITO,
    instrucao: 'Toque num pedido e depois no nome do modelo.',
    rotuloDestinos: 'Nomes dos modelos',
    categorias: nomes('wav2vec', 'rnnt', 'dnnhmm', 'whisper', 'conformer', 'ctc'),
    itens: [
      it('pausa', 'Em pausas da sessão, o texto pode trazer uma frase fluente sem fala correspondente: o revisor confere contra o áudio.', 'whisper', [b(64), b(71)], 'A alucinação é típica do decodificador autorregressivo, e o texto inventado é fluente.'),
      it('vivo', 'Legendar a sessão ao vivo, soltando o texto enquanto o orador ainda fala, com memória do que já saiu.', 'rnnt', [b(36), b(37)], 'O transdutor é a família adequada ao reconhecimento contínuo, em streaming.'),
      it('acervo', 'Há milhares de horas de gravações sem transcrição e só alguns minutos transcritos para começar.', 'wav2vec', [b(58), b(61)], 'Pré-treinar com o áudio sem rótulo e ajustar com o pouco que está transcrito.'),
      it('lexico', 'Incluir o sobrenome de um vereador novo trocando só o léxico e o modelo de linguagem.', 'dnnhmm', [a('13-b'), b(68)], 'Só o sistema de blocos separados tem léxico e modelo de linguagem avulsos para trocar; nos end-to-end a adaptação é mais difícil.'),
      it('codif', 'Trocar apenas o codificador por um que capte padrões locais e relações distantes, mantendo a família de saída.', 'conformer', [b(52), b(55), b(56)], 'O Conformer é um codificador e pode alimentar qualquer uma das três famílias.'),
      it('celular', 'Reconhecedor embarcado em celular, em que latência e precisão pesam juntas.', 'rnnt', [b(38), b(39)], 'É o exemplo típico de uso do transdutor, que superou um modelo baseado em CTC nos dois quesitos.'),
      it('externo', 'Treinar sem segmentar o áudio e somar um modelo de linguagem externo à saída presa ao quadro.', 'ctc', [b(16), b(27)], 'A CTC dispensou os dados segmentados e, pura, não tem modelo de linguagem interno.'),
      it('pontuado', 'Texto pontuado de gravações já encerradas, por modelo treinado em transcrições imperfeitas em massa.', 'whisper', [b(49), b(54)], 'O decodificador age como modelo de linguagem embutido, e a supervisão fraca em massa é a estratégia do Whisper.'),
    ],
  },
});

export const RFN_PRACTICES = Object.freeze([nomesPratica, etapasPratica, escolhaPratica]);

// ---------- Ordem (regra de 04/12/2026) ----------

// Posição, na lista de destinos, do destino esperado de cada item.
export function posicoesEsperadas(modelo) {
  const valores = destinosDo(modelo).map(destino => destino.value);
  return modelo.itens.map(item => valores.indexOf(item.expected));
}

// Em associar, o gabarito não acompanha a ordem de apresentação: no máximo um par na posição
// natural, sem ciclo nem inverso. Em classificar e comparar, não pode haver blocos seguidos na
// ordem dos destinos nem alternância perfeita.
export function problemaDeOrdem(modelo) {
  const pos = posicoesEsperadas(modelo);
  const n = pos.length;
  if (modelo.mecanica === 'associar') {
    if (pos.filter((p, i) => p === i).length > 1) return 'pares na posição natural';
    if (pos.every((p, i) => p === (i + 1) % n) || pos.every((p, i) => p === (i - 1 + n) % n)) return 'ciclo';
    if (pos.every((p, i) => p === n - 1 - i)) return 'inverso';
    return null;
  }
  if (pos.every((p, i) => i === 0 || p >= pos[i - 1])) return 'itens agrupados na ordem dos destinos';
  if (n > 3 && pos.every((p, i) => i < 2 || p === pos[i - 2]) && pos[0] !== pos[1]) return 'alternância';
  return null;
}

// ---------- Validador canônico ----------

const porId = new Map(RFN_CARTOES.map(card => [card.id, card]));
const FONTES = ['Etapa 02 — Cap. 1.1', 'Etapa 03 — 1.2'];

export function problemasDaPratica(practice) {
  const modelos = [...exemplosDa(practice).map(exemplo => exemplo.modelo), ...treinosDa(practice)];
  const problemas = modelos.flatMap(problemasDoModelo);
  const citados = new Set(modelos.flatMap(cartoesDoModelo));
  for (const id of citados) {
    const card = porId.get(id);
    if (!card) problemas.push('cartão ausente: ' + id);
    else if (!FONTES.some(prefixo => String(card.fonte).startsWith(prefixo))) problemas.push('cartão de outra fonte: ' + id);
    if (!practice.cartoes.includes(id)) problemas.push('cartão usado e não listado: ' + id);
  }
  for (const modelo of modelos) {
    const ordem = problemaDeOrdem(modelo);
    if (ordem) problemas.push('ordem: ' + ordem);
    for (const destino of destinosDo(modelo)) if (!NOMES[destino.value]) problemas.push('nome sem esquema na figura: ' + destino.value);
  }
  // O exemplo não responde ao treino: nenhuma ficha do exemplo repete o texto de uma ficha do treino.
  const treino = new Set(treinosDa(practice).flatMap(modelo => modelo.itens.map(item => item.label)));
  for (const exemplo of exemplosDa(practice)) for (const item of exemplo.modelo.itens) if (treino.has(item.label)) problemas.push('ficha do exemplo repetida no treino: ' + item.id);
  return problemas;
}

export function recommendRfNomesPractice(activity) {
  const practice = activity?.revision?.kitPractice;
  if (!practice || activity.topicId !== RFN_TOPIC_ID || activity.subjectId !== RFN_SUBJECT_ID) {
    return { status: 'review', reason: 'Prática visual não vinculada ao RF 1.2.' };
  }
  if (!RFN_PRACTICES.includes(practice) || practice.nodeId !== activity.nodeId || mapaRf12.topico !== RFN_TOPIC_ID) {
    return { status: 'review', reason: 'Confira a prática no kit canônico do RF 1.2.' };
  }
  const problemas = problemasDaPratica(practice);
  if (problemas.length) return { status: 'review', reason: 'Prática incoerente: ' + problemas.join('; ') + '.' };
  const fontes = [...new Set(practice.cartoes.map(id => String(porId.get(id).fonte).split(/[,;]/)[0].replace(/\s+—.*$/, '')))];
  return {
    status: 'recommended',
    model: { title: practice.title },
    reference: fontes.sort().join(' · ') + ' · ' + practice.title,
    sourceOrigin: 'curated-kit',
    reason: 'Prática visual dos kits RF 1.1 e RF 1.2. O mapa salvo não foi alterado.',
    orientation: { nucleus: mapaRf12.centro, topic: practice.title },
  };
}

export const rfNomesActivities = () => criarAtividades({
  practices: RFN_PRACTICES, topicId: RFN_TOPIC_ID, subjectId: RFN_SUBJECT_ID, kitTitulo: KIT_TITULO,
});
