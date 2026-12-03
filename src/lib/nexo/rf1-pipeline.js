// Pipeline temporal do RF 1 (Reconhecimento de Fala e Transcrição de Áudio): da captação do som na
// sala até o registro publicado, cobrindo RF 1.1 a 1.7. Cada etapa é um objeto da estação de
// transcrição (anatomy/rf1-trilho.mjs), e o aluno põe as etapas na ordem do tempo.
//
// Regras do conteúdo:
// - Cada etapa traz `fonte`. Quando a ordem não está escrita na fonte e foi deduzida, o texto da
//   fonte diz "ordem: classificação analítica".
// - Treino e treino de fase final usam caso inédito, com rótulos que descrevem a situação, não o
//   nome da técnica. O exemplo resolvido demonstra a fase num cenário diferente do treino
//   (lote × streaming, sistema clássico × Whisper, áudio mixado × ata com nomes).
// - Diarização e reconhecimento correm sobre o mesmo áudio; a fase final não as põe em fila: o
//   cruzamento das duas saídas é que tem lugar no tempo (Etapa 05, 1.4.2, p. 64).
// - Fora do trilho: o treino do modelo (antes da sessão) e as métricas (depois, com referência).
//
// Uma prática por fase, ligada ao ramo do mapa do RF 1 que a sustenta; os cartões citados são os
// cartões ativos desse ramo (validador em rf-practices-core.js).
import rf1Mapa from '../../data/kits/rf/rf-1/mapa.json' with { type: 'json' };
import rf1Cartoes from '../../data/kits/rf/rf-1/cartoes.json' with { type: 'json' };
import { recommendRfPractice, rfActivities } from './rf-practices-core.js';

const topicId = 'rf-1';
const RAIZ = 'kit-arr-rf-1-reconhecimento-de-fala-e-transcricao-de-2026-11-22-';
const no = sufixo => RAIZ + sufixo;

// `objeto`: o desenho da etapa no trilho (rf1-trilho.mjs). `curto`: o nome na tela do monitor.
const etapa = (id, objeto, label, curto, why, fonte) => ({ id, objeto, label, curto, why, fonte });
const passo = (ativas, titulo, acao, efeito, porque) => ({ ativas, titulo, acao, efeito, porque });

// ---------- Fase 1 · Captação e representação (RF 1, ramo r1) ----------

const captacao = {
  nodeId: no('r1'), ramoId: no('r1'), fase: 'captacao', mecanica: 'ordenar',
  title: 'Do microfone ao espectrograma',
  cartoes: ['rf-1-c01-a', 'rf-1-c01-b', 'rf-1-c02', 'rf-1-c03-a', 'rf-1-c03-b', 'rf-1-c04-a', 'rf-1-c04-b', 'rf-1-c05'],
  exemplo: {
    caso: 'Um discurso numa comissão vai alimentar um reconhecedor clássico, que lê coeficientes MFCC. A aula acompanha o som desde o ar da sala até a entrada do modelo.',
    etapas: [
      etapa('captar', 'microfone', 'O microfone converte a pressão do ar em sinal elétrico analógico', 'microfone: pressão do ar vira sinal elétrico',
        'A onda contínua de pressão do ar vira um sinal elétrico, ainda contínuo.', 'Etapa 01, Cap. 0, 0.1 (p. 8)'),
      etapa('amostrar', 'amostras', 'Medir a amplitude a intervalos regulares: 16 mil medidas por segundo', 'amostragem: 16 mil medidas por segundo',
        'A 16 kHz, a frequência mais alta representada é 8 kHz, a metade da taxa.', 'Etapa 01, Cap. 0, 0.1.2 (p. 8–9)'),
      etapa('quantizar', 'niveis', 'Arredondar cada medida a um dos 65.536 níveis de 16 bits', 'quantização: cada medida vira um nível',
        'Quantizar é arredondar a amostra a um valor inteiro; 16 bits dão 65.536 níveis.', 'Etapa 01, Cap. 0, 0.1.3 (p. 9)'),
      etapa('quadros', 'quadros', 'Fatiar o sinal em quadros de 25 ms, um a cada 10 ms', 'quadros de 25 ms a cada 10 ms',
        'Os quadros curtos e sobrepostos captam as mudanças rápidas da fala.', 'Etapa 01, Cap. 0, 0.2.1 (p. 10)'),
      etapa('espectro', 'espectrograma', 'Decompor cada quadro em frequências (Fourier) e alinhar os quadros no espectrograma', 'Fourier por quadro: espectrograma',
        'A forma de onda não mostra as frequências; o espectrograma mostra tempo, frequência e intensidade.', 'Etapa 01, Cap. 0, 0.2.1–0.2.2 (p. 10)'),
      etapa('mfcc', 'mel', 'Aplicar os filtros Mel, o logaritmo e a DCT: cerca de 39 números por quadro (MFCC)', 'filtros Mel, log e DCT: MFCC',
        'O MFCC parte do log-Mel e aplica a DCT; é a entrada típica dos sistemas clássicos.', 'Etapa 01, Cap. 0, 0.2.3–0.2.4 (p. 10–11)'),
    ],
    passos: [
      passo(1, 'Microfone', 'Acenda a primeira estação do trilho.', 'O microfone acende: a voz do orador agora é um sinal elétrico contínuo.',
        'O microfone não digitaliza; ele só troca pressão do ar por tensão elétrica.'),
      passo(2, 'Amostragem', 'Acenda a segunda estação.', 'Aparecem pinos de medida ao longo da onda, 16 mil por segundo.',
        'Amostrar é medir no eixo do tempo. A taxa limita a frequência mais alta: 16 kHz representa até 8 kHz.'),
      passo(3, 'Quantização', 'Acenda a terceira estação.', 'Cada pino desce ou sobe até a linha de nível mais próxima.',
        'Quantizar é medir no eixo da amplitude: a medida é arredondada a um dos níveis que os bits oferecem.'),
      passo(4, 'Quadros', 'Acenda a quarta estação.', 'O sinal é cortado em fatias de 25 ms que avançam de 10 em 10 ms e se sobrepõem.',
        'Só um trecho curto permite ver o que muda rápido na fala.'),
      passo(5, 'Espectrograma', 'Acenda a quinta estação.', 'Cada fatia vira uma coluna de frequências; lado a lado, formam o espectrograma.',
        'A transformada de Fourier decompõe o quadro em frequências; vogais aparecem como faixas horizontais.'),
      passo(6, 'MFCC', 'Acenda a sexta estação.', 'A grade de frequências é comprimida em poucos coeficientes por quadro.',
        'O sistema clássico lê MFCC: filtros Mel, logaritmo e DCT sobre o espectro.'),
    ],
    resumo: 'O som é captado, medido no tempo, arredondado em níveis, fatiado em quadros e só então decomposto em frequências. O modelo lê o espectro, não a onda.',
  },
  treino: {
    caso: 'A Taquigrafia recebe uma audiência pública captada na sala, guardada num arquivo sem perda e transcrita por um modelo que lê espectrograma log-Mel de 128 canais. Ponha em ordem o que acontece com o som, da sala até a entrada da rede.',
    etapas: [
      etapa('tensao', 'microfone', 'A pressão do ar na sala vira tensão elétrica contínua', 'pressão do ar vira tensão elétrica',
        'Primeiro: sem o sinal elétrico do microfone, não há o que medir.', 'Etapa 01, Cap. 0, 0.1 (p. 8)'),
      etapa('leituras', 'amostras', 'Leituras da amplitude são tomadas 16 mil vezes por segundo', 'leituras a cada 1/16.000 s',
        'Segundo: as leituras no tempo vêm do sinal contínuo, antes de qualquer arredondamento.', 'Etapa 01, Cap. 0, 0.1.2 (p. 8–9)'),
      etapa('arredonda', 'niveis', 'Cada leitura vira o inteiro mais próximo da escala de 16 bits', 'cada leitura vira um inteiro de 16 bits',
        'Terceiro: só uma leitura já tomada pode ser arredondada a um nível.', 'Etapa 01, Cap. 0, 0.1.3 (p. 9)'),
      etapa('flac', 'arquivo', 'As amostras são guardadas em FLAC, que reduz o tamanho sem perder informação', 'amostras guardadas em FLAC, sem perda',
        'Quarto: o arquivo guarda as amostras já quantizadas; o recorte em quadros é feito depois, pelo reconhecedor. Ordem: classificação analítica.',
        'Etapa 01, Cap. 0, 0.1.4–0.1.5 (p. 9–10); Etapa 02, 1.1.4 (p. 27). Ordem: classificação analítica'),
      etapa('janelas', 'quadros', 'Janelas de 25 ms deslizam sobre o sinal de 10 em 10 ms', 'janelas de 25 ms, passo de 10 ms',
        'Quinto: o reconhecedor recorta o sinal em janelas antes de calcular frequências.', 'Etapa 01, Cap. 0, 0.2.1 (p. 10)'),
      etapa('frequencias', 'espectrograma', 'Cada janela vira um retrato das frequências que a compõem', 'cada janela vira um retrato de frequências',
        'Sexto: a transformada de Fourier age sobre cada janela.', 'Etapa 01, Cap. 0, 0.2.1–0.2.2 (p. 10)'),
      etapa('logmel', 'mel', 'As frequências são agrupadas em 128 faixas da escala perceptual, em logaritmo', '128 faixas perceptuais, em log',
        'Sétimo: a escala Mel e o logaritmo se aplicam ao espectro já calculado; é a entrada da rede.', 'Etapa 01, Cap. 0, 0.2.3 (p. 10–11)'),
    ],
    ordemCorreta: ['tensao', 'leituras', 'arredonda', 'flac', 'janelas', 'frequencias', 'logmel'],
    ordemInicial: ['frequencias', 'flac', 'logmel', 'tensao', 'janelas', 'arredonda', 'leituras'],
  },
};

// ---------- Fase 2 · Reconhecimento (RF 1.1 a 1.3 e 1.7; ramo r4) ----------

const reconhecimento = {
  nodeId: no('r4.1'), ramoId: no('r4'), fase: 'reconhecimento', mecanica: 'ordenar',
  title: 'Do áudio digital ao texto',
  cartoes: ['rf-1-c14-a', 'rf-1-c14-b', 'rf-1-c18-a', 'rf-1-c18-b'],
  exemplo: {
    caso: 'Uma sessão já encerrada é enviada inteira para transcrição em lote por um modelo codificador-decodificador como o Whisper. A aula acompanha o arquivo até o texto devolvido.',
    etapas: [
      etapa('arquivo', 'arquivo', 'O arquivo gravado sobe inteiro ao serviço numa requisição', 'arquivo inteiro enviado (lote)',
        'No lote, o arquivo é enviado depois de gravado.', 'Etapa 08, 1.7.1 (p. 2–3); RF 1, ramo r4.5'),
      etapa('vad', 'vad', 'A detecção de voz corta os trechos sem fala', 'detecção de voz corta o silêncio',
        'O silêncio é gatilho de alucinação; o VAD corta os trechos sem fala antes da transcrição.', 'Etapa 03, 1.2.8 (p. 43–44)'),
      etapa('prompt', 'glossario', 'Um prompt com nomes e siglas da Casa acompanha o pedido', 'prompt com nomes e siglas da Casa',
        'O prompt de contexto é um degrau barato da escada de adaptação ao domínio.', 'Aula Bloco 1, p. 33–39 (RF 1, ramo r4.4). Ordem: classificação analítica'),
      etapa('codificador', 'codificador', 'O codificador lê o log-Mel em janelas de 30 segundos', 'codificador lê janelas de 30 s',
        'O Whisper processa janelas de 30 s do espectrograma log-Mel.', 'Etapa 03, 1.2.4 (p. 41)'),
      etapa('tokens', 'tokens', 'O decodificador escreve um token por vez, apoiado nos anteriores e no áudio', 'decodificador escreve token a token',
        'Autorregressivo: cada token depende dos já escritos e consulta o áudio por atenção.', 'Etapa 03, 1.2.4 (p. 41)'),
      etapa('devolve', 'legenda', 'A transcrição volta inteira, ao fim do processamento', 'transcrição volta inteira ao fim',
        'No lote, o texto é devolvido ao final, com contexto anterior e posterior.', 'Etapa 08, 1.7.1 (p. 2–3)'),
    ],
    passos: [
      passo(1, 'Envio', 'Acenda a primeira estação.', 'O arquivo da sessão inteira sai da mesa rumo ao serviço.',
        'Em lote, nada é transcrito enquanto a fala acontece: o arquivo vai depois de gravado.'),
      passo(2, 'Detecção de voz', 'Acenda a segunda estação.', 'Os trechos de silêncio da onda são cortados e ficam fora.',
        'Sem fala, o decodificador tende a inventar texto fluente; cortar o silêncio reduz essa exposição.'),
      passo(4, 'Codificador', 'Acenda até a quarta estação.', 'Com o prompt anexado, o codificador lê o espectrograma em blocos de 30 s.',
        'O prompt com nomes e siglas condiciona a escrita; o codificador representa o áudio de cada janela.'),
      passo(5, 'Tokens', 'Acenda a quinta estação.', 'Os tokens saem um a um; o último aceso depende dos anteriores.',
        'O decodificador autorregressivo escreve com base no que já escreveu e no áudio.'),
      passo(6, 'Devolução', 'Acenda a sexta estação.', 'O texto completo da sessão aparece na tela de uma vez.',
        'Lote troca rapidez por contexto: o modelo viu o antes e o depois de cada palavra.'),
    ],
    resumo: 'Em lote: o arquivo inteiro sobe, o silêncio sai, o codificador lê o áudio e o decodificador escreve token a token; o texto volta no fim.',
  },
  treino: {
    caso: 'Uma comissão transmite ao vivo e quer legenda enquanto o orador fala, com um reconhecedor de tipo transdutor (RNN-T). Ponha em ordem o caminho do som até a frase fixada na legenda.',
    etapas: [
      etapa('blocos', 'pacotes', 'Pedaços de 20 a 100 ms de áudio seguem por uma conexão aberta', 'pedaços de 20 a 100 ms pela conexão',
        'Primeiro: no streaming, o áudio chega em blocos durante a fala.', 'RF 1, ramo r4.5 (Aula Bloco 1, p. 39–44); Etapa 08, 1.7.1 (p. 2–3)'),
      etapa('representa', 'codificador', 'O codificador representa o quadro de áudio que acabou de chegar', 'codificador representa o quadro novo',
        'Segundo: o transdutor percorre o áudio quadro a quadro.', 'Etapa 03, 1.2.3 (p. 40–41)'),
      etapa('decide', 'tokens', 'A rede conjunta junta o quadro e o histórico de símbolos e decide: símbolo ou branco', 'rede conjunta: símbolo ou branco',
        'Terceiro: a decisão usa o quadro representado e o que já foi emitido.', 'Etapa 03, 1.2.3 (p. 40–41)'),
      etapa('provisoria', 'parcial', 'Uma frase provisória aparece na legenda e ainda pode mudar', 'frase provisória na legenda',
        'Quarto: a hipótese parcial usa só o áudio disponível e pode ser corrigida.', 'Etapa 08, 1.7.2 (p. 3)'),
      etapa('pausa', 'corte', 'Uma pausa longa encerra o segmento', 'a pausa encerra o segmento',
        'Quinto: o fim de fala é declarado depois de um intervalo de silêncio.', 'Etapa 08, 1.7.3 (p. 4)'),
      etapa('fixa', 'final', 'A frase do segmento fica fixa e não muda mais', 'a frase do segmento fica fixa',
        'Sexto: ao fechar o trecho, sai a versão final daquele segmento.', 'Etapa 08, 1.7.2 (p. 3)'),
    ],
    ordemCorreta: ['blocos', 'representa', 'decide', 'provisoria', 'pausa', 'fixa'],
    ordemInicial: ['fixa', 'decide', 'pausa', 'blocos', 'provisoria', 'representa'],
  },
};

// ---------- Fase 3 · Quem falou quando (RF 1.4; ramo r4) ----------

const diarizacao = {
  nodeId: no('r4.2'), ramoId: no('r4'), fase: 'diarizacao', mecanica: 'ordenar',
  title: 'Quem falou quando',
  cartoes: ['rf-1-c15-a', 'rf-1-c15-b'],
  exemplo: {
    caso: 'Uma reunião foi gravada num único canal, com todas as vozes misturadas. A aula mostra como o sistema separa os turnos sem saber quem são as pessoas.',
    etapas: [
      etapa('vad', 'vad', 'Detecção de voz: separa os trechos com fala de silêncio, ruído e música', 'detecção de voz',
        'Etapa 1 do pipeline por agrupamento.', 'Etapa 05, 1.4.2 (p. 63)'),
      etapa('segmenta', 'segmentos', 'Segmentação: corta a fala nos pontos de troca de falante', 'segmentação nas trocas de falante',
        'Etapa 2 do pipeline por agrupamento.', 'Etapa 05, 1.4.2 (p. 63)'),
      etapa('embeddings', 'vetores', 'Embeddings: cada trecho vira um vetor que representa a voz', 'cada trecho vira um vetor de voz',
        'Etapa 3 do pipeline por agrupamento.', 'Etapa 05, 1.4.2–1.4.3 (p. 63–64)'),
      etapa('agrupa', 'grupos', 'Agrupamento: vetores parecidos formam um grupo, e cada grupo recebe um rótulo', 'vetores parecidos formam grupos',
        'Etapa 4 do pipeline por agrupamento.', 'Etapa 05, 1.4.2 e 1.4.4 (p. 63–65)'),
      etapa('refina', 'regua', 'Pós-processamento: refina as fronteiras (ressegmentação) e trata a fala sobreposta', 'fronteiras refinadas (ressegmentação)',
        'Etapa 5 do pipeline por agrupamento.', 'Etapa 05, 1.4.2 (p. 63)'),
    ],
    passos: [
      passo(1, 'Detecção de voz', 'Acenda a primeira estação.', 'Só os trechos com fala seguem; silêncio e ruído ficam para trás.',
        'O resto do pipeline só trabalha sobre fala.'),
      passo(2, 'Segmentação', 'Acenda a segunda estação.', 'A fala é cortada em trechos curtos, nos pontos em que a voz muda.',
        'Cada trecho deve ter uma voz só, para virar um vetor que a represente.'),
      passo(3, 'Embeddings', 'Acenda a terceira estação.', 'Cada trecho vira um vetor de tamanho fixo.',
        'Vozes do mesmo falante dão vetores próximos; falantes diferentes, vetores distantes.'),
      passo(4, 'Agrupamento', 'Acenda a quarta estação.', 'Os vetores se juntam em grupos, e cada grupo ganha um rótulo anônimo.',
        'Agrupar não exige cadastro: o rótulo vale só dentro desta gravação.'),
      passo(5, 'Pós-processamento', 'Acenda a quinta estação.', 'As fronteiras entre os turnos são ajustadas na régua do tempo.',
        'A ressegmentação refina as bordas e trata os trechos em que duas pessoas falam juntas.'),
    ],
    resumo: 'Achar a fala, cortar nas trocas, transformar cada trecho em vetor, agrupar e refinar. A saída diz quem falou quando, com rótulos anônimos.',
  },
  treino: {
    caso: 'Uma audiência com três convidados foi gravada com todas as vozes no mesmo canal, e a ata precisa do nome de quem disse cada frase. Ponha em ordem o caminho da gravação até a fala atribuída a uma pessoa.',
    etapas: [
      etapa('falas', 'vad', 'Os trechos em que alguém fala são separados de silêncio e ruído', 'trechos com fala separados',
        'Primeiro: as etapas seguintes só trabalham sobre fala.', 'Etapa 05, 1.4.2 (p. 63)'),
      etapa('cortes', 'segmentos', 'A fala é cortada onde a voz muda de pessoa', 'cortes onde a voz muda',
        'Segundo: cada trecho precisa de uma só voz antes de virar vetor.', 'Etapa 05, 1.4.2 (p. 63)'),
      etapa('vetor', 'vetores', 'Cada trecho vira uma sequência fixa de números que resume a voz', 'cada trecho vira números da voz',
        'Terceiro: o vetor só existe depois que o trecho foi cortado.', 'Etapa 05, 1.4.3 (p. 64)'),
      etapa('grupos', 'grupos', 'Os trechos parecidos são reunidos e ganham rótulos A, B e C', 'trechos reunidos em A, B e C',
        'Quarto: agrupar compara os vetores já extraídos.', 'Etapa 05, 1.4.2 e 1.4.4 (p. 63–65)'),
      etapa('bordas', 'regua', 'As bordas dos turnos são ajustadas e os apartes simultâneos, tratados', 'bordas ajustadas, apartes tratados',
        'Quinto: o pós-processamento refina o que o agrupamento entregou.', 'Etapa 05, 1.4.2 (p. 63)'),
      etapa('cruza', 'rotulos', 'As palavras do reconhecedor, com seus tempos, são casadas com os turnos A, B e C', 'palavras casadas com os turnos',
        'Sexto: o cruzamento usa os intervalos já prontos e as marcas de tempo do texto.', 'Etapa 05, 1.4.2 (p. 64)'),
      etapa('nome', 'cracha', 'A máquina propõe o nome de cada turno e uma pessoa confirma', 'nome proposto, pessoa confirma',
        'Sétimo: o rótulo anônimo só vira nome depois, com metadados ou identificação, e a pessoa confirma.', 'Etapa 05, 1.4.8 (p. 67–68)'),
    ],
    ordemCorreta: ['falas', 'cortes', 'vetor', 'grupos', 'bordas', 'cruza', 'nome'],
    ordemInicial: ['nome', 'vetor', 'falas', 'cruza', 'grupos', 'bordas', 'cortes'],
  },
};

// ---------- Fase 4 · Formatação, revisão e registro (RF 1.5 e prática da Câmara; ramo r4) ----------

const registro = {
  nodeId: no('r4.5'), ramoId: no('r4'), fase: 'registro', mecanica: 'ordenar',
  title: 'Do texto cru ao registro',
  cartoes: ['rf-1-c18-b'],
  exemplo: {
    caso: 'Um reconhecedor clássico devolve «senhor presidente o artigo quinto garante a palavra», sem sinais e com o número por extenso. A aula acompanha esse trecho até o registro.',
    etapas: [
      etapa('cru', 'legenda', 'A saída crua chega: palavras em minúsculas, sem sinais, números por extenso', 'saída crua, sem sinais',
        'É o texto antes da formatação.', 'Etapa 06, 1.5 (RF 1.5, ramo r1.1); Etapa 02, 1.1.1 (p. 25)'),
      etapa('pontua', 'pontuacao', 'A pontuação automática insere vírgulas e pontos', 'pontuação automática',
        'A pontuação decide onde entram os sinais, sem trocar palavras.', 'Etapa 06, 1.5 (RF 1.5, ramo r1.2). Ordem: classificação analítica'),
      etapa('maiusculas', 'maiusculas', 'A capitalização põe maiúsculas em nomes, cargos e siglas', 'capitalização',
        '«Senhor Presidente» é cargo: ganha maiúsculas.', 'Etapa 06, 1.5 (RF 1.5, ramo r3.1). Ordem: classificação analítica'),
      etapa('itn', 'itn', 'A normalização inversa leva «artigo quinto» a «art. 5º»', 'normalização inversa: art. 5º',
        'A ITN vai da forma falada à escrita padronizada.', 'Etapa 06, 1.5 (RF 1.5, ramo r3.2). Ordem: classificação analítica'),
      etapa('revisa', 'fone', 'O analista revisa a proposta ouvindo o áudio', 'revisão humana com o áudio',
        'A revisão humana é obrigatória e decide a forma final.', 'Etapa 06, 1.5, Na prática da Câmara (p. 5)'),
      etapa('limpa', 'edicao', 'A edição limpa tira hesitações e repetições, sem mudar o conteúdo', 'edição limpa',
        'A edição das notas se aproxima da transcrição limpa.', 'RF 1.5, ramo r6.3'),
      etapa('publica', 'registro', 'O texto revisado entra no registro', 'texto revisado entra no registro',
        'O registro só recebe o texto decidido pelos analistas.', 'Etapa 06, 1.5, Na prática da Câmara (p. 5)'),
    ],
    passos: [
      passo(1, 'Saída crua', 'Acenda a primeira estação.', 'A tela mostra «senhor presidente o artigo quinto garante a palavra».',
        'Os reconhecedores clássicos devolvem as palavras pronunciadas, sem as convenções da escrita.'),
      passo(4, 'Formatação', 'Acenda até a quarta estação.', 'O trecho vira «Senhor Presidente, o art. 5º garante a palavra.»',
        'Sinais, maiúsculas e a forma escrita do número entram sobre as mesmas palavras.'),
      passo(5, 'Revisão', 'Acenda a quinta estação.', 'O analista ouve o trecho e confere o texto proposto.',
        'A saída automática, mesmo formatada, é uma proposta.'),
      passo(7, 'Edição e registro', 'Acenda até a sétima estação.', 'As hesitações saem, e o texto revisado entra no registro.',
        'A edição limpa preserva conteúdo e estilo; só depois o texto é registrado.'),
    ],
    resumo: 'Formatar não troca palavras: sinais, maiúsculas e forma escrita. Depois vêm a revisão humana com o áudio e a edição limpa, e só então o registro.',
  },
  treino: {
    caso: 'Num sistema de apoio à Taquigrafia, um modelo como o Whisper large-v3 entrega a proposta de uma sessão já com sinais e maiúsculas. Num trecho de silêncio apareceu uma frase fluente. Ponha em ordem o trabalho até o registro.',
    etapas: [
      etapa('proposta', 'legenda', 'A proposta chega já pontuada e com maiúsculas', 'proposta pontuada chega',
        'Primeiro: nesse arranjo, sinais e maiúsculas vêm na própria saída do modelo.', 'Etapa 06, 1.5 (RF 1.5, ramos r2.2 e r6.1)'),
      etapa('marca', 'confianca', 'Os trechos com baixa confiança do próprio sistema ficam marcados', 'trechos de baixa confiança marcados',
        'Segundo: o escore de confiança sai junto com o texto e guia o revisor, sem referência.', 'Etapa 02, 1.1.9 (p. 31) (RF 1, ramo r5.2). Ordem: classificação analítica'),
      etapa('coteja', 'fone', 'O analista ouve os trechos e retira a frase sem fala correspondente', 'analista ouve e retira a frase sem fala',
        'Terceiro: a revisão confere o texto contra o áudio; a frase do silêncio não tem apoio acústico.', 'Etapa 03, 1.2.8 (p. 43–44); Etapa 06, 1.5 (p. 5)'),
      etapa('enxuga', 'edicao', 'As hesitações e repetições saem, com o conteúdo preservado', 'hesitações e repetições saem',
        'Quarto: a edição limpa se aplica ao texto já revisado.', 'RF 1.5, ramos r6.2–r6.3'),
      etapa('registra', 'registro', 'O texto decidido pelos analistas vai para o registro', 'o texto decidido vai ao registro',
        'Quinto: o registro recebe a forma final decidida na revisão.', 'Etapa 06, 1.5, Na prática da Câmara (p. 5)'),
    ],
    ordemCorreta: ['proposta', 'marca', 'coteja', 'enxuga', 'registra'],
    ordemInicial: ['registra', 'coteja', 'proposta', 'enxuga', 'marca'],
  },
};

// ---------- Fase final · O trilho inteiro (ramo r4) ----------

const trilho = {
  nodeId: no('r4'), ramoId: no('r4'), fase: 'trilho', mecanica: 'ordenar',
  title: 'O trilho inteiro: da sala ao registro',
  cartoes: ['rf-1-c14-a', 'rf-1-c15-a', 'rf-1-c18-a', 'rf-1-c18-b'],
  exemplo: {
    caso: 'Uma reunião de comissão vira nota taquigráfica. A aula percorre as fases em ordem; a identificação de quem falou corre ao lado do reconhecimento, sobre o mesmo áudio, e as duas saídas se cruzam depois.',
    etapas: [
      etapa('sala', 'microfone', 'Captar a voz e digitalizar: amostragem e quantização', 'captar e digitalizar',
        'RF 1, ramo r1.', 'Etapa 01, Cap. 0, 0.1 (p. 8–10)'),
      etapa('envio', 'arquivo', 'Enviar o áudio ao reconhecedor: arquivo inteiro (lote) ou blocos (streaming)', 'enviar: lote ou streaming',
        'RF 1.7 e 1.8.', 'Etapa 08, 1.7.1 (p. 2–3)'),
      etapa('espectro', 'espectrograma', 'Representar o áudio: quadros e espectrograma log-Mel', 'quadros e log-Mel',
        'RF 1, ramo r1; RF 1.1, extração de características.', 'Etapa 01, 0.2 (p. 10–11); Etapa 02, 1.1.4 (p. 27)'),
      etapa('reconhece', 'tokens', 'Reconhecer: o modelo devolve as palavras; ao lado, a diarização marca os turnos', 'reconhecer (e diarizar ao lado)',
        'RF 1.1 a 1.4.', 'Etapa 02 a 05'),
      etapa('formata', 'pontuacao', 'Formatar: pontuação, maiúsculas e forma escrita', 'formatar',
        'RF 1.5.', 'Etapa 06, 1.5'),
      etapa('revisa', 'registro', 'Revisar com o áudio, editar e registrar', 'revisar e registrar',
        'Revisão humana obrigatória.', 'Etapa 06, 1.5, Na prática da Câmara (p. 5); RF 1, ramo r4.5'),
    ],
    passos: [
      passo(1, 'Sala', 'Acenda a primeira estação.', 'O microfone capta e o sinal vira números.',
        'Antes da sessão, o modelo já foi treinado; o treino não faz parte do trilho de uma sessão.'),
      passo(3, 'Representação', 'Acenda até a terceira estação.', 'O áudio chega ao serviço e vira espectrograma.',
        'Lote ou streaming decide como o áudio viaja; a representação vem antes do modelo.'),
      passo(4, 'Reconhecimento', 'Acenda a quarta estação.', 'Saem as palavras; a diarização, ao lado, entrega os turnos com rótulos.',
        'As duas leem o mesmo áudio. Para atribuir falas, cruzam-se as palavras com tempo e os turnos.'),
      passo(6, 'Formatação e registro', 'Acenda até a sexta estação.', 'O texto ganha sinais, passa pela revisão e entra no registro.',
        'Depois do registro, a qualidade pode ser medida contra uma referência (WER, DER): é aferição, fora do trilho.'),
    ],
    resumo: 'Sala, envio, representação, reconhecimento (com a diarização ao lado), formatação, revisão e registro. Treino do modelo vem antes; métricas, depois.',
  },
  treino: {
    caso: 'Um pronunciamento no Plenário vai virar nota taquigráfica. Em cada momento do trabalho, a mesa guarda um material diferente. Ponha esses materiais na ordem em que aparecem.',
    etapas: [
      etapa('onda', 'microfone', 'Uma onda de pressão no ar, diante do microfone', 'onda de pressão no ar',
        'Primeiro: é o que existe antes de qualquer conversão.', 'Etapa 01, Cap. 0, 0.1 (p. 8)'),
      etapa('numeros', 'amostras', 'Uma sequência de inteiros, 16 mil por segundo', 'inteiros, 16 mil por segundo',
        'Segundo: o sinal digitalizado, amostrado e quantizado.', 'Etapa 01, Cap. 0, 0.1.2–0.1.3 (p. 8–9)'),
      etapa('retrato', 'espectrograma', 'Uma grade de tempo por frequência, janela a janela', 'grade tempo × frequência',
        'Terceiro: a representação que o modelo lê.', 'Etapa 01, Cap. 0, 0.2 (p. 10–11)'),
      etapa('palavras', 'tokens', 'Palavras com seus tempos, ao lado de turnos marcados A e B', 'palavras com tempos e turnos A e B',
        'Quarto: saídas do reconhecedor e da diarização, prontas para o cruzamento.', 'Etapa 05, 1.4.2 (p. 64)'),
      etapa('frases', 'pontuacao', 'Frases com vírgulas, maiúsculas e «art. 5º»', 'frases com sinais e «art. 5º»',
        'Quinto: a formatação age sobre as palavras já reconhecidas.', 'Etapa 06, 1.5'),
      etapa('nota', 'registro', 'Texto conferido com o áudio, sem hesitações, no registro', 'texto conferido, no registro',
        'Sexto: revisão humana e edição limpa vêm por último.', 'Etapa 06, 1.5, Na prática da Câmara (p. 5)'),
    ],
    ordemCorreta: ['onda', 'numeros', 'retrato', 'palavras', 'frases', 'nota'],
    ordemInicial: ['frases', 'retrato', 'nota', 'onda', 'palavras', 'numeros'],
  },
};

const PRACTICES = Object.freeze([captacao, reconhecimento, diarizacao, registro, trilho].map(p => Object.freeze(p)));

export const RF1 = Object.freeze({
  topicId,
  subjectId: 'rf',
  rotulo: 'RF 1 · Pipeline de transcrição no tempo',
  mapa: rf1Mapa,
  cartoes: rf1Cartoes,
  practices: PRACTICES,
});

export const RF1_PRACTICES = PRACTICES;

// O treino do modelo e as métricas ficam fora do trilho: não são momentos de uma sessão transcrita.
export const FORA_DO_TRILHO = Object.freeze([
  { id: 'treino-do-modelo', quando: 'antes', fonte: 'Etapa 01, Cap. 0, 0.3 (p. 11); RF 1, ramo r2' },
  { id: 'metricas', quando: 'depois', fonte: 'Etapa 01, Cap. 0, 0.6 (p. 13–15); RF 1, ramo r5' },
]);

export const recommendRf1Practice = activity => recommendRfPractice(activity, RF1);
export const rf1Activities = () => rfActivities(RF1);
