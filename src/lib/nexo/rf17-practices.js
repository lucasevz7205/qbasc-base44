// Práticas visuais NEXO do RF 1.7 (transcrição em tempo real). Um Tópico direto do Núcleo por
// prática, com cartões ativos do próprio Tópico. Os ids de Tópico do mapa são completos
// (kit-arr-rf-1.7-…); a prática usa o sufixo curto no nodeId. Casos de treino são inéditos.
import rf17Mapa from '../../data/kits/rf/rf-1-7/mapa.json' with { type: 'json' };
import rf17Cartoes from '../../data/kits/rf/rf-1-7/cartoes.json' with { type: 'json' };
import { recommendRfPractice, rfActivities } from './rf-practices-core.js';

const topicId = 'rf-1-7';
const ramo = sufixo => 'kit-arr-rf-1.7-transcricao-em-tempo-real-2026-12-01-' + sufixo;

const r1 = {
  nodeId: 'rf-1-7-r1', ramoId: ramo('r1'), title: 'Modos de processamento', mecanica: 'classificar',
  cartoes: ['rf-1-7-c01', 'rf-1-7-c02', 'rf-1-7-c03', 'rf-1-7-c04', 'rf-1-7-c05'],
  exemplo: {
    caso: 'Três usos de transcrição aparecem numa mesma reunião técnica: uma legenda, um acervo e um registro de plenário.',
    luzes: [{ id: 'lote', label: 'Lote' }, { id: 'streaming', label: 'Streaming' }, { id: 'quase', label: 'Quase tempo real' }],
    decisoes: [
      { id: 'uso', label: 'Modo em uso', options: [
        { value: 'lote', label: 'Lote', efeito: { lote: true } },
        { value: 'streaming', label: 'Streaming', efeito: { streaming: true } },
        { value: 'quase', label: 'Quase tempo real', efeito: { quase: true } },
      ] },
    ],
    passos: [
      { titulo: 'Legenda ao vivo', acao: 'Classifique a legenda que acompanha a fala.', ajustes: { uso: 'streaming' },
        efeito: 'O texto aparece enquanto a fala acontece, em incrementos.',
        porque: 'No streaming, o áudio chega durante a fala e o texto volta progressivamente.' },
      { titulo: 'Acervo', acao: 'Classifique a transcrição de uma gravação para o acervo.', ajustes: { uso: 'lote' },
        efeito: 'O arquivo é enviado depois de gravado, e o texto volta ao final do processamento.',
        porque: 'No lote, a unidade é o arquivo inteiro, e o texto só volta ao concluir.' },
      { titulo: 'Trechos do plenário', acao: 'Classifique trechos curtos processados logo após cada gravação.', ajustes: { uso: 'quase' },
        efeito: 'Cada trecho volta em minutos, logo depois de gravado.',
        porque: 'No quase tempo real, cada trecho gravado é processado como um lote logo após a gravação.' },
    ],
    resumo: 'O modo depende do momento em que o áudio é enviado e de quando o texto volta, e não só da rapidez.',
  },
  treino: {
    caso: 'Uma equipe organiza três fluxos de áudio de uma casa legislativa. Em cada caso, classifique o modo de processamento que o áudio exige.',
    luzes: [{ id: 'lote', label: 'Lote' }, { id: 'streaming', label: 'Streaming' }, { id: 'quase', label: 'Quase tempo real' }],
    decisoes: [
      { id: 'A', label: 'Caso A: arquivo de um seminário gravado ontem, enviado inteiro hoje à tarde', expected: 'lote', options: [
        { value: 'lote', label: 'Lote', why: 'Correto: o arquivo é enviado depois de gravado, e o texto volta ao concluir o processamento.', efeito: { lote: true } },
        { value: 'streaming', label: 'Streaming', why: 'Errado: o texto não chega durante a fala. Aqui o áudio é enviado só depois de gravado.', efeito: { streaming: true } },
        { value: 'quase', label: 'Quase tempo real', why: 'Errado: no quase tempo real o trecho curto é processado logo após a gravação. Aqui o arquivo inteiro vai de uma vez.', efeito: { quase: true } },
      ] },
      { id: 'B', label: 'Caso B: transmissão de uma comissão, com o texto na tela acompanhando as falas no mesmo instante', expected: 'streaming', options: [
        { value: 'lote', label: 'Lote', why: 'Errado: no lote o texto só volta ao final. Ele não acompanha a fala.', efeito: { lote: true } },
        { value: 'streaming', label: 'Streaming', why: 'Correto: o áudio chega durante a fala e o texto volta em incrementos, acompanhando a sessão.', efeito: { streaming: true } },
        { value: 'quase', label: 'Quase tempo real', why: 'Errado: o quase tempo real processa trechos já gravados, e não a fala que está sendo produzida.', efeito: { quase: true } },
      ] },
      { id: 'C', label: 'Caso C: cada discurso é gravado em trechos e transcrito logo em seguida, com texto em minutos', expected: 'quase', options: [
        { value: 'lote', label: 'Lote', why: 'Errado: no lote o arquivo é enviado inteiro, e não em trechos processados logo após a gravação.', efeito: { lote: true } },
        { value: 'streaming', label: 'Streaming', why: 'Errado: no streaming o texto chega durante a fala. Aqui cada trecho já foi gravado.', efeito: { streaming: true } },
        { value: 'quase', label: 'Quase tempo real', why: 'Correto: trechos curtos processados logo após a gravação, com texto em minutos, caracterizam o quase tempo real.', efeito: { quase: true } },
      ] },
    ],
  },
};

const r2 = {
  nodeId: 'rf-1-7-r2', ramoId: ramo('r2'), title: 'Resultados parciais e finais', mecanica: 'ordenar',
  cartoes: ['rf-1-7-c06', 'rf-1-7-c07', 'rf-1-7-c08', 'rf-1-7-c09', 'rf-1-7-c10', 'rf-1-7-c11', 'rf-1-7-c12'],
  exemplo: {
    caso: 'Na abertura de uma sessão, o texto de um mesmo segmento muda enquanto o áudio chega.',
    etapas: [
      { id: 'hip1', label: 'Hipótese: «a cessão está»', why: 'Primeira hipótese, com o áudio disponível até então.' },
      { id: 'hip2', label: 'Hipótese revista: «a sessão está»', why: 'Com mais contexto, o reconhecedor reescreve a palavra.' },
      { id: 'final', label: 'Final: «A sessão está aberta.»', why: 'O fechamento do segmento fixa a versão final.' },
    ],
    passos: [
      { titulo: 'Primeira hipótese', acao: 'Mostre a primeira hipótese.', ativas: 1,
        efeito: 'Aparece «a cessão está», uma hipótese provisória.',
        porque: 'O resultado parcial usa só o áudio disponível e pode ser corrigido.' },
      { titulo: 'Hipótese revista', acao: 'Mostre a hipótese depois de mais contexto.', ativas: 2,
        efeito: 'O texto passa a «a sessão está», sem concatenar as duas versões.',
        porque: 'Hipóteses sucessivas substituem umas às outras, e não acrescentam palavras novas.' },
      { titulo: 'Final', acao: 'Mostre o fechamento do segmento.', ativas: 3,
        efeito: 'Fica fixo «A sessão está aberta.», e o trecho se encerra.',
        porque: 'O resultado final encerra o segmento, mas não garante que todas as palavras estejam certas.' },
    ],
    resumo: 'O parcial é provisório e se revê; o final encerra o segmento e permanece fixo.',
  },
  treino: {
    caso: 'Um reconhecedor em streaming recebe a fala de um deputado em tempo real. Coloque na ordem em que os eventos ocorrem para um mesmo segmento de fala.',
    etapas: [
      { id: 'parcial', label: 'Uma hipótese parcial é devolvida com o áudio que já chegou', why: 'Primeiro, o reconhecedor devolve uma hipótese provisória com o áudio disponível.' },
      { id: 'revisao', label: 'Mais contexto chega e o reconhecedor reescreve palavras já exibidas', why: 'Em seguida, o contexto posterior pode levar a reescrever o que já apareceu.' },
      { id: 'final', label: 'O segmento fecha e o resultado final fica fixo', why: 'Só o fechamento do segmento produz o resultado final, que permanece fixo.' },
    ],
    ordemCorreta: ['parcial', 'revisao', 'final'],
    ordemInicial: ['final', 'revisao', 'parcial'],
  },
};

const r3 = {
  nodeId: 'rf-1-7-r3', ramoId: ramo('r3'), title: 'Detecção de fim de fala', mecanica: 'simular',
  cartoes: ['rf-1-7-c13', 'rf-1-7-c14', 'rf-1-7-c15', 'rf-1-7-c16', 'rf-1-7-c17', 'rf-1-7-c18'],
  exemplo: {
    caso: 'Um orador para no meio de uma frase para respirar. O sistema precisa decidir se a pausa é o fim do enunciado.',
    luzes: [{ id: 'corta', label: 'Fala cortada' }, { id: 'atrasa', label: 'Resultado final tardio' }],
    decisoes: [
      { id: 'intervalo', label: 'Intervalo de silêncio', options: [
        { value: 'curto', label: 'Intervalo curto', efeito: { corta: true } },
        { value: 'longo', label: 'Intervalo longo', efeito: { atrasa: true } },
      ] },
      { id: 'criterio', label: 'Critério de fechamento', options: [
        { value: 'fixo', label: 'Só silêncio fixo', efeito: {} },
        { value: 'ritmo', label: 'Silêncio com ritmo e entonação', efeito: {} },
      ] },
    ],
    passos: [
      { titulo: 'Intervalo curto', acao: 'Ajuste um intervalo curto de silêncio.', ajustes: { intervalo: 'curto', criterio: 'fixo' },
        efeito: 'A respiração encerra o segmento, e a frase é partida no meio.',
        porque: 'Silêncio curto demais confunde hesitação com fim de fala.' },
      { titulo: 'Intervalo longo', acao: 'Ajuste um intervalo longo de silêncio.', ajustes: { intervalo: 'longo', criterio: 'fixo' },
        efeito: 'A respiração já não encerra o segmento, mas o resultado final demora.',
        porque: 'Um intervalo maior evita cortes e aumenta a espera pelo fechamento.' },
      { titulo: 'Critério com ritmo', acao: 'Acrescente ritmo e entonação ao critério.', ajustes: { intervalo: 'longo', criterio: 'ritmo' },
        efeito: 'O sistema separa melhor a respiração do fim de frase.',
        porque: 'Métodos mais elaborados usam ritmo, entonação e duração das vogais, além do silêncio.' },
    ],
    resumo: 'O silêncio sozinho confunde respiração com fim de fala. Intervalo menor corta; maior atrasa.',
  },
  treino: {
    caso: 'A mesma tecnologia de fechamento serve a dois usos. Configure o intervalo de silêncio de cada um.',
    luzes: [{ id: 'corta', label: 'Fala cortada' }, { id: 'atrasa', label: 'Resultado final tardio' }, { id: 'rapido', label: 'Resultado final rápido' }],
    decisoes: [
      { id: 'plenario', label: 'Sessão de plenário: o orador respira no meio da frase', expected: 'longo', options: [
        { value: 'curto', label: 'Intervalo curto', why: 'Errado: com intervalo curto, a respiração é tomada como fim de fala e a frase é partida.', efeito: { corta: true } },
        { value: 'medio', label: 'Intervalo médio', why: 'Errado: pode encerrar a frase numa respiração de falante lento. O intervalo precisa ser maior.', efeito: { corta: true } },
        { value: 'longo', label: 'Intervalo longo', why: 'Correto: a respiração não encerra o segmento, e a frase segue inteira.', efeito: { atrasa: true } },
      ] },
      { id: 'comando', label: 'Assistente de voz para comandos curtos, que terminam com silêncio', expected: 'curto', options: [
        { value: 'curto', label: 'Intervalo curto', why: 'Correto: o comando termina em silêncio, e o intervalo curto confirma o fim logo, com resultado final rápido.', efeito: { rapido: true } },
        { value: 'medio', label: 'Intervalo médio', why: 'Errado: a confirmação do fim demora, e o resultado final chega mais tarde do que o comando pede.', efeito: { atrasa: true } },
        { value: 'longo', label: 'Intervalo longo', why: 'Errado: aumenta a espera pelo silêncio e atrasa o resultado final sem ganho para o comando.', efeito: { atrasa: true } },
      ] },
    ],
  },
};

const r4 = {
  nodeId: 'rf-1-7-r4', ramoId: ramo('r4'), title: 'Latência e precisão', mecanica: 'comparar',
  cartoes: ['rf-1-7-c19', 'rf-1-7-c20', 'rf-1-7-c21', 'rf-1-7-c22', 'rf-1-7-c23', 'rf-1-7-c24'],
  exemplo: {
    caso: 'Uma mesma sessão alimenta duas saídas: um texto que aparece na hora e um texto revisado depois.',
    luzes: [{ id: 'rapido', label: 'Entrega rápida' }, { id: 'atrasa', label: 'Espera maior' }, { id: 'preciso', label: 'Mais precisão' }],
    decisoes: [
      { id: 'bloco', label: 'Tamanho do bloco', options: [
        { value: 'pequeno', label: 'Blocos pequenos', efeito: { rapido: true } },
        { value: 'grande', label: 'Blocos grandes', efeito: { atrasa: true, preciso: true } },
      ] },
      { id: 'estabilidade', label: 'Estabilização dos parciais', options: [
        { value: 'cedo', label: 'Estabilizar cedo', efeito: { rapido: true } },
        { value: 'tarde', label: 'Esperar mais contexto', efeito: { preciso: true } },
      ] },
    ],
    passos: [
      { titulo: 'Entrega cedo', acao: 'Use blocos pequenos e estabilize os parciais cedo.', ajustes: { bloco: 'pequeno', estabilidade: 'cedo' },
        efeito: 'O texto aparece cedo, mas palavras podem mudar depois.',
        porque: 'Blocos menores e estabilização antecipada reduzem a latência e tendem a reduzir a precisão.' },
      { titulo: 'Mais contexto', acao: 'Use blocos grandes e espere mais contexto.', ajustes: { bloco: 'grande', estabilidade: 'tarde' },
        efeito: 'O texto demora, mas chega com menos trocas e mais acerto.',
        porque: 'Mais contexto futuro tende a melhorar o acerto, e aumenta o atraso.' },
    ],
    resumo: 'Cada ganho de precisão cobra atraso. A escolha depende do uso: legenda ou registro.',
  },
  treino: {
    caso: 'Duas aplicações usam o mesmo reconhecedor em streaming: uma legenda ao vivo e um texto para registro, que pode ser revisto depois. Configure o tamanho do bloco de cada uma.',
    luzes: [{ id: 'rapido', label: 'Entrega rápida' }, { id: 'atrasa', label: 'Espera maior' }, { id: 'preciso', label: 'Mais precisão' }],
    decisoes: [
      { id: 'legenda', label: 'Legenda ao vivo: precisa chegar cedo', expected: 'pequeno', options: [
        { value: 'pequeno', label: 'Blocos pequenos', why: 'Correto: blocos menores reduzem a latência, ao custo de alguma precisão. A legenda precisa chegar cedo.', efeito: { rapido: true } },
        { value: 'medio', label: 'Blocos médios', why: 'Errado: ainda acumulam uma espera que a legenda ao vivo não tolera.', efeito: { atrasa: true } },
        { value: 'grande', label: 'Blocos grandes', why: 'Errado: blocos grandes ampliam a espera antes da primeira palavra.', efeito: { atrasa: true } },
      ] },
      { id: 'registro', label: 'Texto para registro: pode ser revisto depois', expected: 'grande', options: [
        { value: 'pequeno', label: 'Blocos pequenos', why: 'Errado: entregam cedo, mas tendem a reduzir a precisão do texto de registro.', efeito: { rapido: true } },
        { value: 'medio', label: 'Blocos médios', why: 'Insuficiente: fica no meio-termo e abre mão de contexto que o registro pode esperar.', efeito: {} },
        { value: 'grande', label: 'Blocos grandes', why: 'Correto: mais contexto futuro esclarece palavras e aumenta a precisão. O registro aceita o atraso.', efeito: { preciso: true, atrasa: true } },
      ] },
    ],
  },
};

const r5 = {
  nodeId: 'rf-1-7-r5', ramoId: ramo('r5'), title: 'Troca de dados em streaming', mecanica: 'associar',
  cartoes: ['rf-1-7-c25', 'rf-1-7-c26', 'rf-1-7-c27', 'rf-1-7-c28'],
  exemplo: {
    caso: 'Três eventos de uma sessão de streaming precisam ser associados ao que circula entre o cliente e o serviço.',
    luzes: [],
    decisoes: [
      { id: 'e1', label: 'Primeira resposta chega enquanto o envio continua', options: [
        { value: 'audio', label: 'Blocos de áudio do cliente', efeito: {} },
        { value: 'texto', label: 'Incrementos de texto do serviço', efeito: {} },
        { value: 'marca', label: 'Marca de resultado intermediário', efeito: {} },
      ] },
      { id: 'e2', label: 'Resultado sinalizado como não final', options: [
        { value: 'audio', label: 'Blocos de áudio do cliente', efeito: {} },
        { value: 'texto', label: 'Incrementos de texto do serviço', efeito: {} },
        { value: 'marca', label: 'Marca de resultado intermediário', efeito: {} },
      ] },
      { id: 'e3', label: 'Próximo trecho de fala enviado', options: [
        { value: 'audio', label: 'Blocos de áudio do cliente', efeito: {} },
        { value: 'texto', label: 'Incrementos de texto do serviço', efeito: {} },
        { value: 'marca', label: 'Marca de resultado intermediário', efeito: {} },
      ] },
    ],
    passos: [
      { titulo: 'Resposta', acao: 'Associe a primeira resposta ao texto que o serviço devolve.', ajustes: { e1: 'texto' },
        efeito: 'O cliente recebe texto enquanto o áudio ainda chega.',
        porque: 'O streaming devolve texto em incrementos, antes do último bloco.' },
      { titulo: 'Sinalização', acao: 'Associe o resultado não final à marca de estado.', ajustes: { e1: 'texto', e2: 'marca' },
        efeito: 'O texto recebido aparece identificado como provisório.',
        porque: 'A marca indica o estado do texto, e não é o próprio texto.' },
      { titulo: 'Envio', acao: 'Associe o trecho seguinte ao envio do cliente.', ajustes: { e1: 'texto', e2: 'marca', e3: 'audio' },
        efeito: 'O cliente segue enviando blocos enquanto recebe texto.',
        porque: 'Os dois fluxos ocorrem durante a fala, e não em sequência.' },
    ],
    resumo: 'Em streaming, áudio sobe e texto desce ao mesmo tempo; a marca diz se o texto ainda pode mudar.',
  },
  treino: {
    caso: 'Num fluxo de streaming, três situações precisam ser associadas ao elemento que as explica. Associe cada uma.',
    decisoes: [
      { id: 'L1', label: 'O que o cliente continua enviando enquanto o orador ainda fala', expected: 'audio', options: [
        { value: 'audio', label: 'Blocos de áudio do cliente', why: 'Correto: o cliente envia blocos de áudio durante a fala.' },
        { value: 'texto', label: 'Incrementos de texto do serviço', why: 'Errado: o texto é o que o serviço devolve, e não o que o cliente envia.' },
        { value: 'marca', label: 'Marca de resultado intermediário', why: 'Errado: a marca descreve o estado de um texto recebido. Não é um envio.' },
      ] },
      { id: 'L2', label: 'O que o serviço devolve antes de o último bloco de áudio chegar', expected: 'texto', options: [
        { value: 'audio', label: 'Blocos de áudio do cliente', why: 'Errado: o áudio é o que o cliente envia. Não volta do serviço.' },
        { value: 'texto', label: 'Incrementos de texto do serviço', why: 'Correto: o serviço devolve incrementos de texto enquanto a fala continua.' },
        { value: 'marca', label: 'Marca de resultado intermediário', why: 'Errado: a marca indica o estado de um texto, mas não é o texto devolvido.' },
      ] },
      { id: 'L3', label: 'Indicação de que um texto recebido ainda está aberto e pode mudar', expected: 'marca', options: [
        { value: 'audio', label: 'Blocos de áudio do cliente', why: 'Errado: nenhum bloco de áudio informa se o texto está aberto.' },
        { value: 'texto', label: 'Incrementos de texto do serviço', why: 'Errado: o texto em si não informa seu estado. A marca é que sinaliza.' },
        { value: 'marca', label: 'Marca de resultado intermediário', why: 'Correto: o serviço sinaliza que o resultado é intermediário, com o texto ainda em aberto.' },
      ] },
    ],
  },
};

const r6 = {
  nodeId: 'rf-1-7-r6', ramoId: ramo('r6'), title: 'Legendagem e registro parlamentar', mecanica: 'simular',
  cartoes: ['rf-1-7-c29', 'rf-1-7-c30', 'rf-1-7-c31', 'rf-1-7-c32', 'rf-1-7-c33', 'rf-1-7-c34', 'rf-1-7-c35', 'rf-1-7-c36'],
  exemplo: {
    caso: 'Uma transmissão precisa de legenda ao vivo, e a mesma sessão precisa de um texto para o registro.',
    luzes: [{ id: 'troca', label: 'Palavras mudando na tela' }, { id: 'estavel', label: 'Só hipóteses estáveis' }, { id: 'quase', label: 'Trechos em lote' }],
    decisoes: [
      { id: 'legenda', label: 'Exibição da legenda', options: [
        { value: 'todas', label: 'Todas as hipóteses', efeito: { troca: true } },
        { value: 'estavel', label: 'Só hipóteses estáveis', efeito: { estavel: true } },
      ] },
      { id: 'registro', label: 'Processamento do registro', options: [
        { value: 'quase', label: 'Trechos gravados, em lote', efeito: { quase: true } },
        { value: 'arquivo', label: 'Arquivo inteiro ao fim', efeito: {} },
      ] },
    ],
    passos: [
      { titulo: 'Todas as hipóteses', acao: 'Exiba todas as hipóteses na legenda.', ajustes: { legenda: 'todas', registro: 'arquivo' },
        efeito: 'A hipótese «a cessão está» aparece e muda depois para outra forma.',
        porque: 'Hipótese parcial não é versão definitiva, e a mudança aparece para quem lê.' },
      { titulo: 'Só estáveis', acao: 'Exiba só hipóteses de alta estabilidade.', ajustes: { legenda: 'estavel', registro: 'arquivo' },
        efeito: 'Só o texto estável aparece, e as trocas na tela diminuem.',
        porque: 'Selecionar hipóteses estáveis reduz as mudanças que o público vê.' },
      { titulo: 'Registro', acao: 'Processe o registro em trechos gravados, em lote.', ajustes: { legenda: 'estavel', registro: 'quase' },
        efeito: 'O registro sai em minutos por trecho, sem hipóteses parciais.',
        porque: 'O fluxo da Câmara processa trechos gravados logo após a gravação.' },
    ],
    resumo: 'A legenda ao vivo mostra o que já é estável. O registro usa trechos gravados processados logo depois.',
  },
  treino: {
    caso: 'Uma casa legislativa precisa de texto em duas frentes: legenda para a transmissão ao vivo e transcrição para o registro depois da sessão. Configure as duas.',
    luzes: [{ id: 'estavel', label: 'Só hipóteses estáveis' }, { id: 'troca', label: 'Palavras mudando na tela' }, { id: 'atrasa', label: 'Espera até o fechamento' }, { id: 'quase', label: 'Trechos gravados, em lote' }],
    decisoes: [
      { id: 'legenda', label: 'Legenda da transmissão', expected: 'estavel', options: [
        { value: 'estavel', label: 'Mostrar só hipóteses de alta estabilidade', why: 'Correto: selecionar hipóteses estáveis reduz as trocas de palavras que o público lê.', efeito: { estavel: true } },
        { value: 'todas', label: 'Mostrar todas as hipóteses', why: 'Errado: o público vê palavras mudarem. Hipótese parcial não é versão definitiva.', efeito: { troca: true } },
        { value: 'espera', label: 'Mostrar só depois do fechamento de cada trecho', why: 'Errado: esperar o fechamento entrega o texto tarde demais para uma legenda ao vivo.', efeito: { atrasa: true } },
      ] },
      { id: 'registro', label: 'Transcrição para o registro, depois da sessão', expected: 'quase', options: [
        { value: 'quase', label: 'Trechos gravados, processados em lote logo após a gravação', why: 'Correto: o fluxo descrito para a Câmara divide o áudio em trechos e processa cada um logo após gravá-lo: quase tempo real.', efeito: { quase: true } },
        { value: 'streaming', label: 'Texto em streaming, com hipóteses durante a sessão', why: 'Errado: o registro não precisa de hipóteses em tempo real. Streaming não é o fluxo descrito para a Câmara.', efeito: { troca: true } },
        { value: 'arquivo', label: 'Arquivo inteiro enviado ao fim da sessão', why: 'Errado: o fluxo da Câmara processa trechos logo após a gravação, e não o arquivo inteiro ao fim.', efeito: { atrasa: true } },
      ] },
    ],
  },
};

const PRACTICES = Object.freeze([r1, r2, r3, r4, r5, r6].map(p => Object.freeze(p)));

export const RF17 = Object.freeze({
  topicId,
  subjectId: 'rf',
  rotulo: 'RF 1.7 · Transcrição em tempo real',
  mapa: rf17Mapa,
  cartoes: rf17Cartoes,
  practices: PRACTICES,
});

export const RF17_PRACTICES = PRACTICES;

export const recommendRf17Practice = activity => recommendRfPractice(activity, RF17);
export const rf17Activities = () => rfActivities(RF17);
