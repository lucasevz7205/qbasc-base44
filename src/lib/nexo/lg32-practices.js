const nodePrefix = 'kit-arr-lg-3.2-ideia-principal-e-detalhes-de-apoio-2026-11-27-r';
const binding = (topicTitle, modelId) => ({ subjectId: 'lg', topicId: 'lg-3-2', modelId, nodeId: nodePrefix + topicTitle });
const source = pages => 'Legislativo Facilitado, Linguística, Etapa 09, cap. 3.2, ' + pages;
const item = (passage, claim, gabarito, trechoDecisivo, comentario, correcaoMinima) => ({
  enunciado: `Leia o texto fictício. “${passage}” Julgue o item. ${claim}`,
  gabarito, mecanismo: gabarito === 'C' ? 'V1' : 'F3', trechoDecisivo, comentario, correcaoMinima,
});
const board = (title, layout, instruction, pieces, slots, passage) => ({
  title, layout, instruction, passage,
  pieces: pieces.map(([id, label]) => ({ id, label })),
  slots: slots.map(([id, label, expected, explanation]) => ({ id, label, expected, explanation })),
});

// The map defines the seven level-two topics. The Etapa 09 references supplement the map's Aula 3 and 11 references.
export const LG32_PRACTICES = [
  {
    ...binding(1, 'lg32-leitura'), id: 'identificar-ideia-central',
    topicTitle: 'Ideia principal × ideias de apoio', title: 'Distinguir ideia principal e detalhes de apoio',
    parts: [
      ['Identificar a afirmação abrangente', 'A ideia principal é a ideia central do texto'],
      ['Reconhecer um exemplo de apoio', 'O que sustenta essa ideia (argumentos, exemplos, dados) é apoio'],
    ],
    reference: source('p. 3–4 e 8–9'),
  },
  {
    ...binding(2, 'lg32-estrutura'), id: 'localizar-tese',
    topicTitle: 'Estrutura: onde mora a tese', title: 'Ordenar os blocos de um texto com tese no final',
    parts: [['Reconhecer onde a tese aparece', 'outros trazem a tese só no final']],
    reference: source('p. 3–4'),
    board: board('Montagem de um texto dissertativo', 'pipeline',
      'Monte o texto da primeira à última parte. Use cada bloco uma vez.',
      [
        ['fecho', 'Portanto, a cidade deveria manter a rota de sábado em caráter permanente.'],
        ['abertura', 'A prefeitura testou por um mês uma rota de ônibus aos sábados.'],
        ['apoio', 'Durante o teste, moradores de dois bairros passaram a chegar à feira sem trocar de ônibus.'],
      ], [
        ['inicio', '1º bloco', 'abertura', 'A abertura apresenta o teste e situa o assunto.'],
        ['meio', '2º bloco', 'apoio', 'O resultado do teste fundamenta a posição que será defendida.'],
        ['fim', '3º bloco', 'fecho', 'A recomendação de manter a rota é a tese. Neste texto ela só aparece no fecho.'],
      ]),
    items: [
      item('O centro cultural testou a abertura aos domingos. No mês do teste, recebeu famílias que trabalhavam aos sábados. Por isso, deveria adotar o horário de forma permanente.',
        'A tese está formulada no último período.', 'C', 'deveria adotar o horário de forma permanente',
        'A recomendação só é formulada no último período; os anteriores apresentam o teste e seu resultado.'),
      item('O bairro perdeu duas linhas noturnas no último ano. Trabalhadores passaram a voltar a pé pela avenida. O município deveria restabelecer ao menos uma das linhas.',
        'A perda das duas linhas é a tese defendida pelo autor.', 'E', 'O município deveria restabelecer ao menos uma das linhas',
        'A perda é um fato que fundamenta a posição do autor, formulada no fecho.', 'A tese é o restabelecimento de pelo menos uma linha.'),
    ],
  },
  {
    ...binding(3, 'lg32-topico-frasal'), id: 'marcar-topico-frasal',
    topicTitle: 'Tópico frasal', title: 'Marcar o período que organiza o parágrafo',
    parts: [['Identificar a ideia do parágrafo', 'Em geral está no início do parágrafo, mas não necessariamente']],
    reference: source('p. 6–7'),
    board: board("Função dos períodos no parágrafo", 'ladder',
      "Associe os períodos ao papel que desempenham.",
      [
        ["primeiro","Na primeira semana, 18 moradores entregaram óleo usado no mercado."],
        ["segundo","A instalação de pontos de coleta em locais de passagem ampliou a adesão ao descarte correto."],
        ["terceiro","Um mês depois, o ponto instalado no terminal já tinha recebido mais de 50 entregas."],
      ], [
        ["caso-inicial","Abertura com um dado","primeiro","O número no mercado é um dos casos que apoiam a afirmação abrangente."],
        ["afirmacao","Afirmação que reúne os dois casos","segundo","O segundo período traz a ideia central."],
        ["caso-final","Outro caso da mesma ideia","terceiro","O terminal fornece uma segunda evidência."],
      ]),
    items: [
      item('Em maio, vinte famílias passaram a retirar encomendas na escola. Os novos pontos de retirada aproximaram o serviço dos moradores. Em junho, o ponto da associação também começou a receber pacotes.',
        'O segundo período enuncia a ideia central do parágrafo.', 'C', 'aproximaram o serviço dos moradores',
        'A aproximação do serviço abrange os dois casos; os dados sobre a escola e a associação a sustentam.'),
      item('Na recepção do posto, três formulários foram substituídos por uma ficha única. A simplificação das rotinas já reduziu o tempo de atendimento. Na triagem, a equipe também deixou de preencher duas vias do mesmo registro.',
        'O tópico frasal é o primeiro período.', 'E', 'A simplificação das rotinas já reduziu o tempo de atendimento',
        'O primeiro período apresenta um caso. O segundo articula a ideia que reúne as mudanças na recepção e na triagem.', 'O tópico frasal é o segundo período.'),
    ],
  },
  {
    ...binding(4, 'lg32-detalhes'), id: 'vincular-detalhes-de-apoio',
    topicTitle: 'Detalhes de apoio: técnicas de desenvolvimento', title: 'Ligar um dado e uma explicação às afirmações que sustentam',
    parts: [['Relacionar evidência e afirmação', 'entender o exemplo importa mais do que o nome da técnica']],
    reference: source('p. 8–9'),
    board: board('Quadro de afirmações e evidências', 'ladder',
      'Ligue cada afirmação ao trecho que a sustenta. Sobra uma peça.',
      [
        ['causa', 'Como o pedido passou a chegar com todos os campos preenchidos, a equipe parou de devolvê-lo para correção.'],
        ['local', 'O balcão funciona ao lado da praça, no prédio da antiga agência.'],
        ['dado', 'Após a mudança, o tempo mediano na fila caiu de 35 para 12 minutos.'],
      ], [
        ['fila', 'A triagem antecipada reduziu a espera no balcão.', 'dado', 'O dado quantifica a queda do tempo na fila.'],
        ['retrabalho', 'O formulário obrigatório diminuiu o retrabalho.', 'causa', 'A explicação liga o preenchimento completo à eliminação das devoluções. A localização do balcão não sustenta nenhuma das afirmações.'],
      ]),
    items: [
      item('A horta passou a usar menos água. Nos três meses anteriores à instalação do gotejamento, o consumo médio foi de 900 litros por semana; nos três seguintes, de 560.',
        'Os números apoiam a afirmação de que o consumo de água diminuiu.', 'C', 'de 900 litros por semana […] de 560',
        'A comparação entre os consumos dá evidência quantitativa da queda.'),
      item('A oficina diminuiu o atraso das entregas. Como o estoque passou a ser conferido antes de cada turno, a equipe deixou de interromper o trabalho para buscar peças.',
        'O segundo período apoia a ideia central por meio de dados estatísticos.', 'E', 'Como o estoque passou a ser conferido',
        'O apoio explica o mecanismo que contribuiu para diminuir os atrasos.', 'O segundo período usa uma relação de causa e efeito.'),
    ],
  },
  {
    ...binding(5, 'lg32-introducao'), id: 'analisar-abertura',
    topicTitle: 'Como a introdução anuncia a ideia principal', title: 'Separar a estratégia de abertura da tese anunciada',
    parts: [['Relacionar estratégia de introdução e tese', 'As fórmulas podem ser mescladas e adaptadas aos argumentos']],
    reference: source('p. 3 e 6–7'),
    board: board('Quadro de leitura da introdução', 'matrix',
      'Associe uma peça à estratégia de abertura e outra à posição defendida.',
      [
        ['divisao', 'A abertura enumera os aspectos que serão tratados.'],
        ['tese', 'O bairro deveria manter a escola aberta para atividades comunitárias.'],
        ['definicao', 'A abertura apresenta o significado de um conceito.'],
        ['tema', 'Uso dos espaços escolares fora do horário de aula.'],
      ], [
        ['abertura', 'Estratégia da abertura', 'divisao', 'A abertura usa divisão ao anunciar dois aspectos.'],
        ['posicao', 'Posição defendida', 'tese', 'O texto defende a abertura da escola à comunidade; o tema, por si só, não expressa essa posição.'],
      ], 'Dois pontos orientam o debate sobre o uso dos espaços escolares fora do horário de aula: segurança e custo. Mesmo consideradas essas questões, o bairro deveria manter a escola aberta para atividades comunitárias.'),
    items: [
      item('Que destino dar aos computadores que a prefeitura substituiu? A melhor opção é doá-los a laboratórios comunitários depois de apagar os dados.',
        'A introdução usa uma indagação e, em seguida, apresenta a posição defendida.', 'C', 'Que destino dar […]? A melhor opção é doá-los',
        'A pergunta abre o texto e a proposta de doação formula a tese.'),
      item('Na última terça-feira, uma moradora levou três documentos ao posto e saiu sem atendimento. O município deveria unificar a lista de documentos exigidos.',
        'A introdução apresenta a tese por meio da definição de um conceito.', 'E', 'uma moradora levou três documentos ao posto e saiu sem atendimento',
        'O relato de uma ação e seu desfecho abre o texto. A tese é a recomendação que vem a seguir.', 'A introdução começa por uma narração breve.'),
    ],
  },
  {
    ...binding(6, 'lg32-releitura'), id: 'decidir-passo-de-leitura',
    topicTitle: 'Leitura em etapas para achar a ideia principal', title: 'Escolher o que fazer na releitura',
    parts: [['Identificar o próximo passo', 'só quando já houver boa noção da ideia principal e das secundárias']],
    reference: source('p. 4 e 12–13, para o teste de abrangência e a hierarquia'),
    board: board("O que marcar na releitura", 'ladder',
      "Associe cada anotação à sua função na releitura.",
      [
        ["alteracao","O atendimento passou a abranger o início da noite."],
        ["dado","A unidade atendeu 26 pessoas após as 18h na primeira semana."],
        ["juizo","Essa foi a melhor mudança do ano para a autora."],
      ], [
        ["principal","Mudança central","alteracao","A ampliação do horário organiza o relato."],
        ["fato","Dado verificável","dado","Os 26 atendimentos exemplificam a mudança."],
        ["opiniao","Avaliação atribuída à autora","juizo","A melhor mudança do ano é um juízo pessoal."],
      ], "O posto mudou o horário de atendimento para incluir o início da noite. Na primeira semana, atendeu 26 pessoas depois das 18h. Para a autora do relato, essa foi a melhor mudança do ano."),
    items: [
      item('O conselho criou um canal para sugestões e recebeu 40 mensagens no primeiro mês. Na avaliação da autora, foi sua decisão mais corajosa.',
        'Ao reler, o leitor pode separar a quantidade de mensagens da avaliação pessoal da autora.', 'C', '40 mensagens […] sua decisão mais corajosa',
        'A contagem é verificável. A avaliação de coragem depende do juízo da autora.'),
      item('Um texto relata a reorganização do terminal em três parágrafos. Na primeira leitura, o leitor entendeu o assunto, mas ainda não identificou como os parágrafos se relacionam.',
        'Pelo procedimento estudado, convém sublinhar os detalhes de imediato e só depois identificar a ideia central.', 'E', 'sublinhar os detalhes de imediato',
        'O procedimento orienta reler para reconhecer as ideias centrais e secundárias antes de decidir o que marcar.', 'Reler para entender a hierarquia antes de sublinhar.'),
    ],
  },
  {
    ...binding(7, 'lg32-armadilhas'), id: 'diagnosticar-formulacao',
    topicTitle: 'Armadilhas de prova sobre ideia central', title: 'Diagnosticar uma inferência de causa sem apoio',
    parts: [['Julgar a ligação entre ideias', 'duas ideias centrais apresentadas lado a lado não formam, por isso, relação de consequência']],
    reference: source('p. 4 e 13–14, para os erros de formulação'),
    board: board("Comparação de duas sínteses", 'ladder',
      "Encaixe cada formulação no diagnóstico correspondente.",
      [
        ["paralelo","O arquivo ampliou o atendimento e digitalizou catálogos."],
        ["inferencia","A ampliação do atendimento permitiu digitalizar os catálogos."],
      ], [
        ["fiel","Coexistência sustentada","paralelo","O texto informa simultaneidade sem uma explicação causal."],
        ["causa","Causa acrescentada","inferencia","A formulação vai além da coincidência temporal."],
      ], "No segundo semestre, o arquivo passou a atender também às quartas-feiras. No mesmo período, a equipe digitalizou os catálogos de três coleções."),
    items: [
      item('O museu abriu uma sala para exposições temporárias. Na mesma semana, o setor educativo publicou um guia de visitas.',
        'O texto permite concluir que a abertura da sala causou a publicação do guia.', 'E', 'Na mesma semana',
        'A coincidência temporal não demonstra causalidade.', 'O texto registra duas ações ocorridas na mesma semana.'),
      item('O memorial ampliou seu acervo digital para facilitar a consulta. Entre outros documentos, publicou as atas de duas reuniões.',
        'A publicação das duas atas, isoladamente, é uma síntese estreita demais do texto.', 'C', 'Entre outros documentos',
        'As atas são um exemplo de uma ampliação mais ampla, feita para facilitar a consulta.'),
    ],
  },
];
