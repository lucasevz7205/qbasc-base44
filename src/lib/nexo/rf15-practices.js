// Práticas visuais NEXO do RF 1.5 (pontuação automática e capitalização). Um Tópico direto do
// Núcleo por prática. Cada prática cita só cartões ativos do próprio Tópico; o validador recusa
// citação fora dele. Os casos de treino são inéditos: não nomeiam a técnica da resposta.
import rf15Mapa from '../../data/kits/rf/rf-1-5/mapa.json' with { type: 'json' };
import rf15Cartoes from '../../data/kits/rf/rf-1-5/cartoes.json' with { type: 'json' };
import { recommendRfPractice, rfActivities } from './rf-practices-core.js';

const topicId = 'rf-1-5';

const r1 = {
  nodeId: 'rf-1-5-r1', ramoId: 'r1', title: 'Saída crua e pontuação', mecanica: 'simular',
  cartoes: ['rf-1-5-c01', 'rf-1-5-c02', 'rf-1-5-c03', 'rf-1-5-c04', 'rf-1-5-c05', 'rf-1-5-c06'],
  exemplo: {
    caso: 'Na aula, a frase «senhor presidente peço a palavra pela ordem» chega do reconhecedor sem nenhuma marca de escrita.',
    luzes: [{ id: 'sinais', label: 'Sinais de escrita' }, { id: 'crua', label: 'Saída sem sinais' }, { id: 'predicao', label: 'Sinais inferidos da fala' }],
    decisoes: [
      { id: 'modo', label: 'Formatação do trecho', options: [
        { value: 'cru', label: 'Saída crua', efeito: { crua: true } },
        { value: 'sinais', label: 'Sinais e maiúsculas', efeito: { sinais: true } },
      ] },
      { id: 'origem', label: 'Origem da pontuação', options: [
        { value: 'restauracao', label: 'Roteiro escrito', efeito: { sinais: true } },
        { value: 'predicao', label: 'Só a fala', efeito: { sinais: true, predicao: true } },
      ] },
    ],
    passos: [
      { titulo: 'Saída crua', acao: 'Mantenha a formatação desligada.', ajustes: { modo: 'cru' },
        efeito: 'O texto sai em minúsculas e sem sinais: «senhor presidente peço a palavra pela ordem».',
        porque: 'A saída crua é o texto antes da formatação. As palavras estão lá, mas as convenções da escrita não.' },
      { titulo: 'Sinais', acao: 'Ligue a formatação de sinais e maiúsculas.', ajustes: { modo: 'sinais', origem: 'restauracao' },
        efeito: 'O texto passa a «Senhor Presidente, peço a palavra pela ordem.», com as mesmas palavras na mesma ordem.',
        porque: 'A pontuação decide onde colocar sinais sobre a sequência já reconhecida, sem trocar palavras.' },
      { titulo: 'Sem roteiro', acao: 'Aplique a mesma formatação a um trecho improvisado, sem texto escrito.', ajustes: { modo: 'sinais', origem: 'predicao' },
        efeito: 'O sistema infere os sinais da própria fala. Uma pausa de hesitação pode ganhar um ponto que não existe.',
        porque: 'Sem roteiro pontuado, não há o que restaurar. Predição escolhe sinais a partir da fala.' },
    ],
    resumo: 'A formatação acrescenta sinais sem trocar palavras. Com roteiro, o sistema restaura; sem roteiro, prediz.',
  },
  treino: {
    caso: 'Numa audiência, dois trechos chegam ao revisor. No trecho 1, o expositor lê um parecer que a equipe enviou por escrito, já com pontuação. No trecho 2, o mesmo expositor responde perguntas de improviso. Configure o tratamento de cada trecho.',
    luzes: [{ id: 'sinais', label: 'Sinais na transcrição' }, { id: 'predicao', label: 'Sinais inferidos da fala' }, { id: 'crua', label: 'Saída sem sinais' }],
    decisoes: [
      { id: 'trecho1', label: 'Trecho 1: parecer lido em voz alta', expected: 'restauracao', options: [
        { value: 'cru', label: 'Manter a saída crua', why: 'Errado: a saída crua vem em minúsculas e sem sinais. O parecer já tinha pontuação, e o revisor a perderia.', efeito: { crua: true } },
        { value: 'restauracao', label: 'Recuperar a pontuação do texto escrito', why: 'Correto: o texto pontuado existe antes da leitura. O sistema tenta reconstituir esses sinais a partir dele.', efeito: { sinais: true } },
        { value: 'predicao', label: 'Inferir a pontuação só da fala', why: 'Errado: sem texto-base, a predição escolhe sinais pela fala. Aqui o texto com sinais estava disponível.', efeito: { sinais: true, predicao: true } },
      ] },
      { id: 'trecho2', label: 'Trecho 2: respostas de improviso', expected: 'predicao', options: [
        { value: 'cru', label: 'Manter a saída crua', why: 'Errado: a ata não aceita o trecho sem sinais, e não há roteiro para recuperar nada.', efeito: { crua: true } },
        { value: 'restauracao', label: 'Recuperar a pontuação de um texto escrito', why: 'Errado: restauração reconstrói sinais que já estavam num texto antes da leitura. Aqui não há esse texto.', efeito: { sinais: true } },
        { value: 'predicao', label: 'Inferir a pontuação a partir da fala', why: 'Correto: sem texto-base, o sistema escolhe os sinais a partir da própria fala. Isso é predição.', efeito: { sinais: true, predicao: true } },
      ] },
    ],
  },
};

const r2 = {
  nodeId: 'rf-1-5-r2', ramoId: 'r2', title: 'Pistas e arranjos de pontuação', mecanica: 'classificar',
  cartoes: ['rf-1-5-c07', 'rf-1-5-c08', 'rf-1-5-c09', 'rf-1-5-c10', 'rf-1-5-c11', 'rf-1-5-c12', 'rf-1-5-c13', 'rf-1-5-c14'],
  exemplo: {
    caso: 'A aula usa a frase «quem vem?» para mostrar de onde pode vir o indício de uma pergunta.',
    luzes: [{ id: 'lexica', label: 'Pista lexical' }, { id: 'prosodica', label: 'Pista prosódica' }, { id: 'arranjo', label: 'Arranjo integrado' }],
    decisoes: [
      { id: 'indicio', label: 'Indício em uso', options: [
        { value: 'lexica', label: 'Pista lexical', efeito: { lexica: true } },
        { value: 'prosodica', label: 'Pista prosódica', efeito: { prosodica: true } },
        { value: 'arranjo', label: 'Arranjo integrado', efeito: { arranjo: true } },
      ] },
    ],
    passos: [
      { titulo: 'Palavra', acao: 'Use a palavra interrogativa «quem» como indício.', ajustes: { indicio: 'lexica' },
        efeito: 'A palavra no início da frase acende a pista lexical: a frase tende a ser pergunta.',
        porque: 'Indícios lexicais vêm das palavras reconhecidas e da posição delas na frase.' },
      { titulo: 'Entonação', acao: 'Troque o indício para o áudio: a subida ou a queda de tom.', ajustes: { indicio: 'prosodica' },
        efeito: 'O indício passa a ser o tom e a pausa do áudio, que também podem sugerir fim de sentença.',
        porque: 'Prosódia reúne silêncios, tom e alongamento. Nem toda pausa encerra uma frase.' },
      { titulo: 'Arranjo', acao: 'Troque para o reconhecedor que já entrega a pontuação na saída.', ajustes: { indicio: 'arranjo' },
        efeito: 'Não há etapa posterior para conferir os sinais; eles chegam junto com as palavras.',
        porque: 'Arranjo descreve onde a pontuação é gerada, e não qual pista ela usa.' },
    ],
    resumo: 'Pista lexical vem das palavras, prosódica vem do áudio, e o arranjo diz em que etapa a pontuação nasce.',
  },
  treino: {
    caso: 'Um revisor analisa três situações de um mesmo discurso. Para cada uma, indique de onde vem o indício que sustenta o sinal de pontuação.',
    luzes: [{ id: 'lexica', label: 'Pista lexical' }, { id: 'prosodica', label: 'Pista prosódica' }, { id: 'arranjo', label: 'Arranjo integrado' }],
    decisoes: [
      { id: 'A', label: 'Situação A: a transcrição traz «por que» no início da frase', expected: 'lexica', options: [
        { value: 'lexica', label: 'Pista lexical', why: 'Correto: a palavra interrogativa e sua posição no início da frase são indício lexical.', efeito: { lexica: true } },
        { value: 'prosodica', label: 'Pista prosódica', why: 'Errado: o caso não traz informação de áudio. O indício está nas palavras reconhecidas.', efeito: { prosodica: true } },
        { value: 'arranjo', label: 'Arranjo integrado', why: 'Errado: arranjo descreve onde a pontuação é gerada. Aqui o que pesa é uma palavra da frase.', efeito: { arranjo: true } },
      ] },
      { id: 'B', label: 'Situação B: pausa com queda de tom no meio da frase, e o orador segue depois', expected: 'prosodica', options: [
        { value: 'lexica', label: 'Pista lexical', why: 'Errado: as palavras não carregam o silêncio nem a queda de tom. O indício é acústico.', efeito: { lexica: true } },
        { value: 'prosodica', label: 'Pista prosódica', why: 'Correto: pausa e queda de tom são características da fala. Podem sugerir fim de sentença, embora também marquem hesitação.', efeito: { prosodica: true } },
        { value: 'arranjo', label: 'Arranjo integrado', why: 'Errado: o arranjo não é o indício. A pista está no áudio.', efeito: { arranjo: true } },
      ] },
      { id: 'C', label: 'Situação C: o serviço entrega os sinais no mesmo passo em que produz as palavras', expected: 'arranjo', options: [
        { value: 'lexica', label: 'Pista lexical', why: 'Errado: pista lexical é um indício dado pelas palavras. Aqui o que importa é o modo de geração.', efeito: { lexica: true } },
        { value: 'prosodica', label: 'Pista prosódica', why: 'Errado: não é uma pista de fala. Descreve a arquitetura da saída.', efeito: { prosodica: true } },
        { value: 'arranjo', label: 'Arranjo integrado', why: 'Correto: quando o reconhecedor gera a pontuação na própria saída, o arranjo é integrado e não há etapa posterior.', efeito: { arranjo: true } },
      ] },
    ],
  },
};

const r3 = {
  nodeId: 'rf-1-5-r3', ramoId: 'r3', title: 'Capitalização e normalização inversa', mecanica: 'associar',
  cartoes: ['rf-1-5-c15', 'rf-1-5-c16', 'rf-1-5-c17', 'rf-1-5-c18', 'rf-1-5-c19', 'rf-1-5-c20'],
  exemplo: {
    caso: 'Três ajustes de texto aparecem numa mesma ata: a caixa de um nome, um número escrito e uma leitura em voz alta.',
    luzes: [],
    decisoes: [
      { id: 'e1', label: 'Forma falada «doze por cento»', options: [
        { value: 'cap', label: 'Capitalização', efeito: {} }, { value: 'itn', label: 'Normalização inversa', efeito: {} }, { value: 'tts', label: 'Síntese de voz', efeito: {} },
      ] },
      { id: 'e2', label: 'Caixa de «senado federal» no texto', options: [
        { value: 'cap', label: 'Capitalização', efeito: {} }, { value: 'itn', label: 'Normalização inversa', efeito: {} }, { value: 'tts', label: 'Síntese de voz', efeito: {} },
      ] },
      { id: 'e3', label: 'Leitura de «R$ 50» em voz alta', options: [
        { value: 'cap', label: 'Capitalização', efeito: {} }, { value: 'itn', label: 'Normalização inversa', efeito: {} }, { value: 'tts', label: 'Síntese de voz', efeito: {} },
      ] },
    ],
    passos: [
      { titulo: 'Forma falada', acao: 'Associe «doze por cento» à normalização inversa.', ajustes: { e1: 'itn' },
        efeito: 'O texto ganha «12%», com algarismo e símbolo no lugar da forma falada.',
        porque: 'A normalização inversa leva a forma falada à escrita padronizada.' },
      { titulo: 'Caixa', acao: 'Associe «senado federal» à capitalização.', ajustes: { e1: 'itn', e2: 'cap' },
        efeito: 'Só a caixa muda: «Senado Federal». As palavras continuam as mesmas.',
        porque: 'A capitalização ajusta maiúsculas e minúsculas conforme o que a palavra designa.' },
      { titulo: 'Leitura', acao: 'Associe a leitura de «R$ 50» à síntese de voz.', ajustes: { e1: 'itn', e2: 'cap', e3: 'tts' },
        efeito: 'Na leitura em voz alta, o sistema diz «cinquenta reais».',
        porque: 'A síntese de voz faz o caminho inverso: da escrita para a forma falada.' },
    ],
    resumo: 'Cada operação tem sentido próprio: a caixa, a forma escrita ou a forma falada. Confundir o sentido gera erro.',
  },
  treino: {
    caso: 'Uma equipe recebe três tarefas sobre a mesma transcrição. Associe cada tarefa à operação que a resolve.',
    decisoes: [
      { id: 'T1', label: 'Tarefa 1: «doze por cento» precisa aparecer como «12%»', expected: 'itn', options: [
        { value: 'cap', label: 'Capitalização', why: 'Errado: capitalização ajusta maiúsculas e minúsculas. Aqui algarismos e símbolo mudam.' },
        { value: 'itn', label: 'Normalização inversa', why: 'Correto: a forma falada vira a escrita padronizada, com algarismo e símbolo.' },
        { value: 'tts', label: 'Síntese de voz', why: 'Errado: a síntese faz o caminho inverso, da escrita para a fala.' },
      ] },
      { id: 'T2', label: 'Tarefa 2: «senado federal» precisa aparecer com a grafia da instituição', expected: 'cap', options: [
        { value: 'cap', label: 'Capitalização', why: 'Correto: a caixa das letras é ajustada conforme o nome da instituição.' },
        { value: 'itn', label: 'Normalização inversa', why: 'Errado: a forma falada não muda. Só a caixa precisa ser corrigida.' },
        { value: 'tts', label: 'Síntese de voz', why: 'Errado: não há leitura em voz alta envolvida; o problema é de letras.' },
      ] },
      { id: 'T3', label: 'Tarefa 3: um leitor de tela deve dizer «R$ 50» como «cinquenta reais»', expected: 'tts', options: [
        { value: 'cap', label: 'Capitalização', why: 'Errado: a caixa das letras não muda a forma de ler o símbolo.' },
        { value: 'itn', label: 'Normalização inversa', why: 'Errado: a normalização inversa converte a fala na escrita. Aqui o caminho é o oposto.' },
        { value: 'tts', label: 'Síntese de voz', why: 'Correto: na síntese de fala, a normalização vai da escrita para a forma falada.' },
      ] },
    ],
  },
};

const r4 = {
  nodeId: 'rf-1-5-r4', ramoId: 'r4', title: 'Efeitos sobre texto e sentido', mecanica: 'comparar',
  cartoes: ['rf-1-5-c21', 'rf-1-5-c22', 'rf-1-5-c23', 'rf-1-5-c24'],
  exemplo: {
    caso: 'A aula contrasta duas gravações com as mesmas palavras, «não» e «espere», na mesma ordem.',
    luzes: [{ id: 'espera', label: 'Pede que se espere' }, { id: 'prossegue', label: 'Pede que se prossiga' }],
    decisoes: [
      { id: 'com', label: 'Gravação com vírgula', options: [
        { value: 'virgula', label: '«Não, espere.»', efeito: { espera: true } },
        { value: 'sem', label: '«Não espere.»', efeito: { prossegue: true } },
      ] },
    ],
    passos: [
      { titulo: 'Com vírgula', acao: 'Pontue a gravação com a vírgula após «não».', ajustes: { com: 'virgula' },
        efeito: 'O enunciado pede que se espere, porque «não» fica isolado e «espere» é a ordem.',
        porque: 'A vírgula isola a palavra «não», e o verbo passa a ser uma ordem afirmativa.' },
      { titulo: 'Sem vírgula', acao: 'Retire a vírgula, mantendo as mesmas palavras.', ajustes: { com: 'sem' },
        efeito: 'A mesma sequência passa a pedir que se prossiga sem esperar.',
        porque: 'Sem a vírgula, o «não» modifica diretamente o verbo e a ordem fica negativa.' },
      { titulo: 'Mesmas palavras', acao: 'Compare as duas leituras sem mudar nenhuma palavra.', ajustes: { com: 'virgula' },
        efeito: 'A única diferença é um sinal, e a orientação dada se inverte.',
        porque: 'Uma transcrição com todas as palavras corretas ainda pode inverter o sentido da fala.' },
    ],
    resumo: 'Um sinal decide a orientação de um enunciado, mesmo quando as palavras são as mesmas.',
  },
  treino: {
    caso: 'Um transcritor recebe duas gravações de um porteiro, com as mesmas palavras «não», «pode» e «sair», na mesma ordem. Na primeira, a fala concede permissão. Na segunda, a fala nega a saída. Pontue cada gravação.',
    luzes: [{ id: 'permite', label: 'Permite a saída' }, { id: 'proibe', label: 'Proíbe a saída' }],
    decisoes: [
      { id: 'primeira', label: 'Gravação 1: concede a saída', expected: 'virgula', options: [
        { value: 'virgula', label: '«Não, pode sair.»', why: 'Correto: a vírgula isola «não», e «pode sair» é a permissão.', efeito: { permite: true } },
        { value: 'sem', label: '«Não pode sair.»', why: 'Errado: sem a vírgula, «não» modifica o verbo e a permissão vira proibição.', efeito: { proibe: true } },
        { value: 'pergunta', label: '«Não pode sair?»', why: 'Errado: a interrogação transforma o enunciado em pergunta, o que não corresponde à concessão.', efeito: {} },
      ] },
      { id: 'segunda', label: 'Gravação 2: nega a saída', expected: 'sem', options: [
        { value: 'virgula', label: '«Não, pode sair.»', why: 'Errado: essa pontuação concede a saída. A gravação, porém, nega.', efeito: { permite: true } },
        { value: 'sem', label: '«Não pode sair.»', why: 'Correto: sem a vírgula, «não» modifica o verbo e a saída fica proibida.', efeito: { proibe: true } },
        { value: 'pergunta', label: '«Não pode sair?»', why: 'Errado: a pergunta não descreve a proibição feita na gravação.', efeito: {} },
      ] },
    ],
  },
};

const r5 = {
  nodeId: 'rf-1-5-r5', ramoId: 'r5', title: 'Avaliação da formatação', mecanica: 'ordenar',
  cartoes: ['rf-1-5-c25', 'rf-1-5-c26', 'rf-1-5-c27', 'rf-1-5-c28', 'rf-1-5-c29', 'rf-1-5-c30'],
  exemplo: {
    caso: 'Uma equipe quer saber quantas palavras a sala de vídeo errou, sem contar pontuação nem maiúsculas. Ela calcula a WER normalizada de uma frase.',
    etapas: [
      { id: 'normalizar', label: 'Retirar os sinais e passar tudo a minúsculas, na referência e na transcrição', why: 'Primeiro: a WER normalizada prepara os dois textos do mesmo modo, e assim vírgula e caixa saem da conta (rf-1-5 r5.1, aula p. 32).' },
      { id: 'alinhar', label: 'Alinhar as duas sequências de palavras', why: 'Com os textos preparados, o alinhamento pela menor distância de edição localiza cada diferença (Etapa 02, 1.1.9).' },
      { id: 'contar', label: 'Contar substituições, omissões e inserções', why: 'Só depois de alinhar se sabe se a palavra foi trocada, omitida ou acrescentada (Etapa 02, 1.1.9).' },
      { id: 'dividir', label: 'Dividir a soma pelo total de palavras da referência', why: 'A WER é (S + D + I) ÷ N, e N vem da referência, não da transcrição (Etapa 02, 1.1.9).' },
    ],
    passos: [
      { titulo: 'Preparo', acao: 'Marque a primeira etapa.', ativas: 1,
        efeito: '«Sim, o TCU votou o parecer.» vira «sim o tcu votou o parecer», e a transcrição passa pelo mesmo preparo.',
        porque: 'A vírgula, o ponto e as maiúsculas deixam de contar como erro: é isso que torna a WER «normalizada».' },
      { titulo: 'Alinhamento', acao: 'Marque a segunda etapa.', ativas: 2,
        efeito: 'As palavras ficam lado a lado, e falta um «o» antes de «parecer» na transcrição.',
        porque: 'Sem alinhar, não se sabe qual palavra corresponde a qual.' },
      { titulo: 'Contagem', acao: 'Marque a terceira etapa.', ativas: 3,
        efeito: 'Nenhuma substituição, uma omissão, nenhuma inserção.',
        porque: 'Cada diferença alinhada cai em um dos três tipos contados pela WER.' },
      { titulo: 'Divisão', acao: 'Marque a quarta etapa.', ativas: 4,
        efeito: 'WER = 1 ÷ 6, cerca de 17%.',
        porque: 'O denominador é N, as seis palavras da referência.' },
    ],
    resumo: 'Preparar os dois textos do mesmo modo, alinhar, contar e dividir por N. Como os sinais saíram no preparo, essa WER nada diz sobre a pontuação; para isso servem as métricas por sinal do treino.',
  },
  treino: {
    caso: 'Uma equipe precisa avaliar só a pontuação de uma ata automática, sem medir as palavras. Coloque as etapas na ordem em que devem ocorrer.',
    etapas: [
      { id: 'preservar', label: 'Manter sinais e maiúsculas na referência e na transcrição', why: 'Primeiro: sem preservar os sinais, a comparação não mede pontuação.' },
      { id: 'alinhar', label: 'Alinhar as duas sequências de palavras', why: 'Depois de preservar, alinha-se para localizar inserções, omissões e trocas.' },
      { id: 'contar', label: 'Contar, por tipo de sinal, as inserções corretas', why: 'Conta-se o que o sistema acertou, sinal por sinal.' },
      { id: 'dividir', label: 'Dividir os acertos pelo total inserido e pelo total de referência', why: 'Precisão e revocação usam denominadores diferentes, e o cálculo vem depois da contagem.' },
    ],
    ordemCorreta: ['preservar', 'alinhar', 'contar', 'dividir'],
    ordemInicial: ['dividir', 'contar', 'preservar', 'alinhar'],
  },
};

const r6 = {
  nodeId: 'rf-1-5-r6', ramoId: 'r6', title: 'Transcrição na Câmara dos Deputados', mecanica: 'simular',
  cartoes: ['rf-1-5-c31', 'rf-1-5-c32', 'rf-1-5-c33', 'rf-1-5-c34', 'rf-1-5-c35', 'rf-1-5-c36'],
  exemplo: {
    caso: 'Uma sessão é transcrita automaticamente e precisa virar texto de registro.',
    luzes: [{ id: 'proposta', label: 'Proposta automática' }, { id: 'revisada', label: 'Revisada por analistas' }, { id: 'limpa', label: 'Edição limpa' }],
    decisoes: [
      { id: 'fluxo', label: 'Fluxo do texto', options: [
        { value: 'proposta', label: 'Proposta automática', efeito: { proposta: true } },
        { value: 'revisada', label: 'Revisão pelos analistas', efeito: { revisada: true } },
      ] },
      { id: 'estilo', label: 'Edição do texto', options: [
        { value: 'bruta', label: 'Sem edição', efeito: {} },
        { value: 'limpa', label: 'Edição limpa', efeito: { limpa: true } },
      ] },
    ],
    passos: [
      { titulo: 'Proposta', acao: 'Deixe o texto como saiu do reconhecedor.', ajustes: { fluxo: 'proposta', estilo: 'bruta' },
        efeito: 'O texto sai pontuado e capitalizado, mas traz contrações fundidas e repetições.',
        porque: 'A proposta automática já tem sinais, mas pode divergir da fala.' },
      { titulo: 'Revisão', acao: 'Submeta a proposta à revisão dos analistas.', ajustes: { fluxo: 'revisada', estilo: 'bruta' },
        efeito: 'Os analistas comparam com a fala, corrigem repetições e decidem a forma final.',
        porque: 'A revisão humana é obrigatória e define o texto do registro.' },
      { titulo: 'Estilo', acao: 'Aplique a edição limpa ao texto revisado.', ajustes: { fluxo: 'revisada', estilo: 'limpa' },
        efeito: 'As hesitações saem do registro, e o conteúdo e o estilo do orador continuam.',
        porque: 'A edição das notas taquigráficas se aproxima da transcrição limpa.' },
    ],
    resumo: 'A saída automática é uma proposta. A revisão decide o registro, e a edição limpa remove a oralidade sem mudar o conteúdo.',
  },
  treino: {
    caso: 'Uma sessão foi transcrita automaticamente, com sinais e maiúsculas. O analista precisa fechar o registro oficial. Ajuste as duas configurações do fluxo.',
    luzes: [{ id: 'publicada', label: 'Publicação sem revisão' }, { id: 'revisada', label: 'Revisão humana' }, { id: 'limpa', label: 'Edição limpa' }, { id: 'literal', label: 'Literal, com hesitações' }],
    decisoes: [
      { id: 'revisao', label: 'Destino da proposta automática', expected: 'revisada', options: [
        { value: 'publicada', label: 'Publicar a saída direto', why: 'Errado: a saída automática é uma proposta. Mesmo com sinais e maiúsculas, precisa de revisão humana.', efeito: { publicada: true } },
        { value: 'revisada', label: 'Submeter à revisão dos analistas', why: 'Correto: os analistas revisam obrigatoriamente e decidem a forma final do registro.', efeito: { revisada: true } },
        { value: 'descartada', label: 'Descartar e refazer do zero', why: 'Errado: a proposta é a base da revisão. Descartá-la desperdiça o trabalho e a revisão continua necessária.', efeito: {} },
      ] },
      { id: 'estilo', label: 'Estilo da edição', expected: 'limpa', options: [
        { value: 'literal', label: 'Transcrição literal', why: 'Errado: a literal mantém hesitações e repetições, que a edição oficial remove.', efeito: { literal: true } },
        { value: 'limpa', label: 'Transcrição limpa', why: 'Correto: a edição das notas taquigráficas se aproxima da limpa, com conteúdo e estilo preservados.', efeito: { limpa: true } },
        { value: 'bruta', label: 'Saída automática sem alterações', why: 'Errado: a saída traz contrações e repetições relatadas. Ela não é um estilo de registro.', efeito: { publicada: true } },
      ] },
    ],
  },
};

const PRACTICES = Object.freeze([r1, r2, r3, r4, r5, r6].map(p => Object.freeze(p)));

export const RF15 = Object.freeze({
  topicId,
  subjectId: 'rf',
  rotulo: 'RF 1.5 · Pontuação automática e capitalização',
  mapa: rf15Mapa,
  cartoes: rf15Cartoes,
  practices: PRACTICES,
});

export const RF15_PRACTICES = PRACTICES;

export const recommendRf15Practice = activity => recommendRfPractice(activity, RF15);
export const rf15Activities = () => rfActivities(RF15);
