import map from '../../src/data/kits/da/da-8-3/mapa.json' with { type: 'json' };

const N = 'https://www.planalto.gov.br/ccivil_03/';
const USERS = ['Lei 13.460/2017, arts. 13 e 18–20', N + '_ato2015-2018/2017/lei/l13460.htm'];
const ACCESS = ['Lei 12.527/2011, arts. 2º e 8º–11', N + '_ato2011-2014/2011/lei/l12527.htm'];
const OPEN = ['Decreto 8.777/2016, arts. 1º–2º', N + '_ato2015-2018/2016/decreto/d8777.htm'];
const PART = ['Decreto 10.160/2019, arts. 1º–3º', N + '_ato2019-2022/2019/decreto/d10160.htm'];
const SOURCES = [
  [['Enap, Redes e Parcerias, cap. 1, seção 2.2', 'https://repositorio.enap.gov.br/bitstream/1/2884/1/Cadernos_51_Redes_parcerias_miolo_digital.pdf']],
  [['Sherry Arnstein, A Ladder of Citizen Participation (1969)', 'https://doi.org/10.1080/01944366908977225']],
  [['Constituição Federal, arts. 1º e 37, § 3º', N + 'constituicao/constituicao.htm'], ['Estatuto da Cidade, art. 44', N + 'leis/leis_2001/l10257.htm'], USERS],
  [['Guillermo O’Donnell, Horizontal Accountability in New Democracies', 'https://www.journalofdemocracy.org/articles/horizontal-accountability-in-new-democracies/'], ['Andreas Schedler, Conceptualizing Accountability', 'https://doi.org/10.1515/9781685854133-003'], ['Constituição Federal, arts. 70–71', N + 'constituicao/constituicao.htm']],
  [ACCESS, ['Lei de Responsabilidade Fiscal, arts. 48–48-A', N + 'leis/lcp/lcp101.htm']],
  [OPEN, PART, ['Dados Abertos da Câmara dos Deputados', 'https://dadosabertos.camara.leg.br/swagger/api.html?tab=api'], ['Dados de Participação Popular da Câmara', 'https://www.camara.leg.br/assessoria-de-imprensa/1323812-portal-da-camara-tem-nova-pagina-com-dados-de-participacao-popular']],
];

const scenarios = [
  [
    ['coleta', 'Coleta seletiva no bairro',
      'Um município testa uma rota de coleta. Encaixe o que torna o serviço coproduzido, a etapa da colaboração e a medida que evita excluir famílias.',
      [
        ['Contribuição direta ao serviço', 'Moradores separam os materiais, e a equipe municipal faz a retirada no roteiro acordado.', 'Quem não integra a organização produtora fornece trabalho e insumos para que a equipe complete a entrega.'],
        ['Desenho coletivo anterior ao piloto', 'Associações do bairro e agentes combinam pontos de entrega cruzando barreiras locais e capacidade da frota.', 'O plano da coleta foi construído em conjunto; não se trata apenas de divulgar a rota pronta.'],
        ['Proteção contra exclusão', 'Oferecer horários distintos e assistência aos que não conseguem separar o material, sem retirar a coleta dessas famílias.', 'Disponibilidade de tempo e capacidade de separar não se distribuem igualmente. A equipe preserva o atendimento.'],
        ['O que se pode concluir da experiência', 'A colaboração muda desenho e entrega, mas não transfere aos moradores o dever municipal de prestar o serviço.', 'As contribuições se somam ao serviço e não substituem o dever do órgão.'],
      ],
      'Criar os mesmos pontos e horários com os participantes; após o piloto, atender apenas as famílias que aceitarem assumir a coleta local.',
      'Condicionar a prestação à contribuição excluiria famílias e transferiria a elas o encargo que o desenho deve preservar.'],
    ['drenagem', 'Alagamentos no bairro',
      'A prefeitura testa um protocolo após cheias. Monte o conjunto que combina saber local, avaliação feita com usuários e responsabilidade pública.',
      [
        ['Insumo que modifica a resposta', 'Durante as chuvas, famílias informam bloqueios pelos canais combinados; agentes verificam os relatos e coordenam a resposta.', 'Os relatos orientam a resposta realmente prestada: são uma contribuição ativa de quem está fora da equipe.'],
        ['Coavaliação após as chuvas', 'Representantes do bairro e agentes comparam tempos de resposta e redefinem juntos o padrão de alertas.', 'A comunidade participa de interpretar os resultados e redesenhar a solução. Receber um relatório não teria esse efeito.'],
        ['Limite de atribuições e inclusão', 'Prever atendimento telefônico para quem não usa o aplicativo e manter a vistoria técnica com os agentes.', 'A colaboração não exige que o morador tenha internet nem que realize atuação técnica municipal.'],
        ['Como sustentar a colaboração', 'Aproveitar relatos e avaliação conjunta, mantendo a resposta técnica e canais diversos sob responsabilidade do município.', 'Integração de insumos e ajuste conjunto não dispensam capacidade e dever estatal.'],
      ],
      'Transferir a confirmação de zonas de risco aos moradores mais ativos e usar o aplicativo como único canal de atendimento.',
      'O ganho de escala não compensa repassar a avaliação técnica nem depender de quem tem acesso digital.'],
  ],
  [
    ['praca', 'Quem decide a reforma da praça?',
      'Três bairros adotaram formatos diferentes. Observe o poder que a comunidade tem em cada um e reconstrua a classificação antes de comparar.',
      [
        ['Participação inexistente', 'O desenho já está fechado; um comitê de moradores é usado para convencer o bairro a apoiar a obra.', 'O comitê simula influência e mobiliza apoio à decisão pronta. Na escala de Arnstein, isso caracteriza manipulação.'],
        ['Influência apenas consultiva', 'Antes da decisão, a prefeitura recebe propostas de desenho, mas pode descartá-las sem que os moradores decidam.', 'Poder falar sem poder decidir é consulta, no tokenismo. Se o órgão apenas anunciasse a obra, sem recolher propostas, seria informação.'],
        ['Divisão efetiva do poder', 'Uma comissão paritária de moradores e técnicos tem regras negociadas para aprovar em conjunto o desenho final.', 'A comissão compartilha decisão, não apenas informação. O caso caracteriza parceria, sem controle exclusivo da comunidade.'],
        ['Critério que distingue os arranjos', 'Examinar se a comunidade pode alterar a decisão; uma reunião numerosa ou uma comissão formal não provam partilha de poder.', 'A escala mede influência no resultado. A forma visível do encontro não indica o degrau por si só.'],
      ],
      'Classificar pelo número de canais e de reuniões: uma consulta em muitos canais deve ficar acima de uma comissão paritária.',
      'Alcance e frequência não substituem competência real para negociar e decidir.'],
    ['centro', 'Gestão do centro cultural',
      'Compare três arranjos de gestão e encaixe cada um pela autoridade que dá aos usuários. Depois interprete o que mudou na escala.',
      [
        ['Procedimento sem influência', 'Em vez de discutir o programa do centro, os encontros tentam corrigir as atitudes dos moradores que o criticam.', 'O encontro trata o cidadão como problema e não discute o programa. Corresponde à terapia, na faixa de não participação.'],
        ['Representação sem decisão final', 'Dois representantes têm espaço para propor atividades num órgão dominado pela administração, que conserva o voto final.', 'É possível aconselhar, mas o órgão retém a autoridade; a situação se aproxima da pacificação, ainda no tokenismo.'],
        ['Maioria da comunidade com competência definida', 'Um colegiado com maioria de usuários decide o calendário dentro do orçamento municipal aprovado.', 'Os usuários têm poder delegado no escopo do calendário. Controle cidadão seria mais amplo, com gestão do programa pela comunidade, não só calendário.'],
        ['Comparação entre os três arranjos', 'O último amplia o poder de decidir; ouvir propostas ou promover encontros pode ocorrer sem conferir o mesmo poder.', 'A competência decisória delimitada eleva o degrau, embora outras decisões continuem reservadas ao município.'],
      ],
      'Uma minoria com direito a sugerir atividades já tem poder delegado sobre o calendário se receber assento formal.',
      'Lugar no colegiado sem competência ou influência decisória efetiva não equivale a delegação.'],
  ],
  [
    ['bairro', 'Três canais para um problema do bairro',
      'Separe uma base jurídica, um canal de definição coletiva de prioridades e o caminho para manifestação de um usuário. Monte o encaminhamento.',
      [
        ['Fundamento da participação', 'Reconhecer o exercício direto do poder pelo povo e a previsão de disciplina legal para a participação do usuário.', 'A Constituição distingue a soberania popular, no art. 1º, da previsão de lei para participação do usuário na administração, no art. 37, § 3º.'],
        ['Priorizar investimentos municipais', 'Submeter parte das prioridades de investimento ao processo participativo, dentro do orçamento e das regras locais.', 'A gestão orçamentária participativa incide sobre prioridades, sem eliminar a tramitação do orçamento municipal.'],
        ['Tratar uma falha no atendimento', 'Receber reclamações sobre atendimento, encaminhá-las à área competente e acompanhar as providências.', 'A ouvidoria recebe manifestações e pode propor melhorias; não executa a despesa nem substitui a unidade de atendimento.'],
        ['Distribuir as demandas com função', 'Usar o processo orçamentário para as prioridades e a ouvidoria para encaminhar e acompanhar manifestações sobre o serviço.', 'Os canais são complementares e não se substituem.'],
      ],
      'Reunir tudo na ouvidoria, atribuindo-lhe a decisão sobre qual investimento entrará na lei orçamentária.',
      'A ouvidoria encaminha, acompanha e propõe; ela não se torna órgão de decisão orçamentária.'],
    ['acessibilidade', 'Acesso à biblioteca municipal',
      'Reorganize as evidências de uma discussão sobre acessibilidade. Distinga a garantia geral, a priorização de recursos e o tratamento de uma barreira relatada.',
      [
        ['Garantia geral de participar', 'Usar a previsão constitucional de participação do usuário como base para os mecanismos legais de reclamação e avaliação.', 'O art. 37, § 3º, prevê disciplina legal dos mecanismos; não distribui diretamente a verba.'],
        ['Escolha coletiva de prioridades', 'Permitir discussão pública da destinação de parcela dos investimentos para rampas ou sinalização, conforme as regras municipais.', 'A participação incide no planejamento de recursos e não dispensa as etapas formais de elaboração e aprovação da lei.'],
        ['Resposta a barreira atual', 'Registrar o relato de que a entrada acessível está bloqueada, encaminhar a reclamação e cobrar retorno da unidade.', 'O caso é manifestação sobre a prestação atual do serviço e pode ser acompanhado pela ouvidoria.'],
        ['Combinar participação e providência', 'Levar a prioridade de investimento ao processo orçamentário e tratar o bloqueio atual pelo canal de manifestações.', 'Uma demanda de melhoria futura não substitui o tratamento da falha concreta já percebida.'],
      ],
      'Converter as reclamações em votos orçamentários e só encaminhar o bloqueio se a rampa receber prioridade coletiva.',
      'A contagem de reclamações não substitui a deliberação prevista, nem é requisito para tratar a falha atual.'],
  ],
  [
    ['merenda', 'Fiscalização de um programa de merenda',
      'Identifique a fiscalização da sociedade, o conteúdo de uma responsabilização e o tipo da relação institucional que apareceu.',
      [
        ['Fiscalização exercida pela sociedade', 'Familiares comparam entregas e metas divulgadas, documentam atrasos e apresentam a inconsistência ao poder público.', 'A sociedade acompanha a execução e questiona a gestão, sem precisar deter poder estatal de sanção.'],
        ['Responsabilização além de publicar', 'O gestor apresenta decisão fundamentada e um órgão competente exige correção quando a falha é confirmada.', 'Explicar e justificar corresponde à answerability; capacidade de corrigir ou sancionar corresponde à dimensão de enforcement.'],
        ['Quem exerce controle neste último caso', 'Um órgão público de controle examina formalmente os atos de outro órgão estatal, conforme suas atribuições.', 'A relação institucional entre órgãos caracteriza accountability horizontal. A mobilização anterior das famílias foi societal.'],
        ['Leitura do encadeamento', 'A fiscalização social pode provocar controle formal; o órgão competente, não o grupo de familiares, exerce as medidas cabíveis.', 'Cobrança social e controle institucional podem formar uma cadeia, mas não são a mesma modalidade.'],
      ],
      'Como o processo começou com os familiares, todas as medidas subsequentes, inclusive as do órgão de controle, são accountability societal.',
      'A classificação depende de quem cobra quem em cada etapa, não de quem descobriu primeiro a falha.'],
    ['obras', 'Cobrança sobre obras atrasadas',
      'Reúna fiscalização, explicação e poder de cobrança. Observe qual ator está em jogo para classificar a relação.',
      [
        ['Observação pública da execução', 'Uma associação usa a planilha de gastos para comparar obras entregues e prazos divulgados e aciona a imprensa.', 'A associação e a imprensa atuam na dimensão societal. O exame pela comunidade é controle social.'],
        ['De informação a prestação de contas', 'A gestão responde às divergências com evidências e se submete a correção ou sanção quando cabível.', 'Publicar a planilha ajuda, mas responder pela decisão e existir capacidade de exigir consequências vão além da publicidade.'],
        ['Cobrança eleitoral dos governantes', 'No pleito seguinte, eleitores usam o desempenho das obras para avaliar e eventualmente substituir gestores eleitos.', 'A via eleitoral caracteriza a relação vertical. Não é um órgão de Estado controlando outro.'],
        ['Comparar as vias de cobrança', 'Imprensa e associação pressionam pela via societal; eleitores aplicam a avaliação pela via vertical no pleito.', 'Os mesmos fatos podem informar duas formas de cobrança, com atores e meios distintos.'],
      ],
      'Tratar pressão da associação e voto como accountability horizontal, pois ambas confrontam a administração.',
      'A horizontal exige uma relação de controle entre órgãos estatais; sociedade e eleitorado não se convertem em órgãos.'],
  ],
  [
    ['reforma', 'Obras, solicitações e município pequeno',
      'Compare uma publicação espontânea, uma resposta ao interessado e a regra especial aplicável ao município descrito.',
      [
        ['Informação proativa de interesse geral', 'Uma capital publica contratos e o cronograma das obras de uma escola antes de receber qualquer solicitação.', 'A iniciativa pública e o conteúdo coletivo enquadram a publicação na transparência ativa da LAI.'],
        ['Atendimento a requerimento', 'O SIC responde ao pedido identificado sobre uma medição; se não houver acesso imediato, observa o prazo legal.', 'A prestação sob demanda é passiva. Quando o acesso não pode ser imediato, são até 20 dias, prorrogáveis por 10 com justificativa.'],
        ['Regra especial para município de oito mil habitantes', 'A dispensa do sítio obrigatório pela LAI não cancela a divulgação em tempo real da execução orçamentária e financeira.', 'O art. 8º, § 4º, preserva a obrigação orçamentária, mesmo dentro do limite de até 10 mil habitantes.'],
        ['Distribuição correta entre os canais', 'Manter publicação proativa onde devida, responder pedidos específicos e preservar o dever orçamentário do município pequeno.', 'Transparência ativa e passiva convivem e a exceção tem alcance delimitado.'],
      ],
      'Para o município de oito mil habitantes, concentrar contratos, despesas e execução em respostas individuais no SIC.',
      'O tamanho do município não elimina a divulgação orçamentária em tempo real nem torna toda a publicidade exclusivamente reativa.'],
    ['convenio', 'Convênio para atividades culturais',
      'Um órgão público mantém um projeto executado com uma associação sem fins lucrativos. Distribua as três situações e indique o alcance da prestação de contas.',
      [
        ['Publicação do órgão sem pedido', 'Divulgar no portal os repasses, despesas relacionadas e dados gerais do projeto, de modo fácil de localizar.', 'A LAI inclui repasses, despesas e dados de projetos entre as informações mínimas publicadas de ofício.'],
        ['Detalhe de execução solicitado', 'Receber no SIC pedido de acesso a um documento e fornecer o que é público, de imediato quando disponível.', 'A iniciativa é do solicitante. A existência de transparência ativa não extingue o direito de formular pedido.'],
        ['Alcance da LAI para a entidade apoiada', 'Dar publicidade à parcela dos recursos públicos recebidos e à sua destinação, sem dispensar a própria prestação de contas.', 'Para a entidade privada sem fins lucrativos, esse é o recorte do art. 2º, parágrafo único; não abrange indistintamente toda a contabilidade privada.'],
        ['Combinação adequada', 'O órgão divulga os dados do projeto e atende pedidos; a associação dá publicidade ao recebimento e à destinação dos recursos públicos.', 'A fonte pública do recurso aciona os deveres no escopo legal, mesmo quando há execução por entidade privada sem fins lucrativos.'],
      ],
      'Por executar o convênio, a associação passa a divulgar toda a sua contabilidade privada, substituindo as publicações do órgão repassador.',
      'O alcance legal é a parcela pública e sua destinação. A participação da associação não substitui os deveres do órgão.'],
  ],
  [
    ['painel', 'Painel, arquivos e participação parlamentar',
      'Diferencie o mecanismo que permite reuso, o que cria colaboração e o que remete à instituição competente. Integre os três sem confundir os portais.',
      [
        ['Estrutura reutilizável', 'Disponibilizar dados públicos estruturados e legíveis por máquina, com licença aberta que permita uso e cruzamento.', 'Uma página consultável não basta para reuso automatizado: formato, estrutura e licença são elementos diferentes.'],
        ['Construção de governo aberto', 'Combinar publicidade, coleta de contribuições sobre metas e devolutiva com justificativas e compromissos acompanháveis.', 'A abertura envolve participação e prestação de contas além de publicar. Canais digitais podem servir à inovação, sem serem o fim.'],
        ['Fonte de registros legislativos', 'Obter proposições e informações sobre eventos pela API Dados Abertos da Câmara, e não supor que estão no portal orçamentário do Executivo.', 'A Câmara mantém dados próprios; o Portal da Transparência do Governo Federal não substitui uma fonte legislativa da Câmara.'],
        ['Solução que une visibilidade e uso', 'Oferecer os dados da Câmara em formato reutilizável e manter canais de contribuição e retorno sobre como as sugestões foram tratadas.', 'As peças distinguem publicação, reuso informatizado e participação na tomada de decisão; uma não garante a outra.'],
      ],
      'Publicar uma página de consulta em imagem e usar o número de visitas como substituto dos canais de contribuição e devolutiva.',
      'Alcance de publicação não fornece um conjunto reutilizável nem permite propor e acompanhar mudanças.'],
    ['proposicoes', 'Reuso de informações sobre proposições',
      'Uma associação quer cruzar dados parlamentares e entender onde encaminhar contribuições. Encaixe os elementos que resolvem necessidades diferentes.',
      [
        ['Reuso fora do portal original', 'Usar um arquivo de dados estruturado, com documentação e licença que permita análise e compartilhamento.', 'Documento aberto no navegador não equivale a dado aberto para tratamento, análise e reuso.'],
        ['Participação com acompanhamento', 'Abrir espaço para contribuições e divulgar quais compromissos foram assumidos, com indicadores e responsáveis.', 'Reunir contribuições com devolutiva e acompanhamento vai além da simples abertura de um acervo.'],
        ['Dado parlamentar versus manifestação', 'Consultar a API da Câmara para obter os registros e usar o canal parlamentar disponível para enviar uma contribuição.', 'A API distribui registros legislativos. Um canal de participação tem outra função e não é substituído por um arquivo para download.'],
        ['Arranjo que conserva as duas finalidades', 'Cruzar os registros oficiais a partir de dados abertos e registrar sugestões pelos canais próprios, acompanhando as respostas.', 'Reuso e participação podem se fortalecer, mas abrir conjuntos não é receber manifestações.'],
      ],
      'Usar a API como canal de manifestação, já que consultas automatizadas equivalem ao envio de contribuições parlamentares.',
      'Consultar registros é uma operação de acesso a dados, não um mecanismo de participação.'],
  ],
];

export const AP83_CURATED_MAP = map;
export const AP83_REVISION_ACTIVITIES = scenarios.map((variants, index) => {
  const suffix = '-r' + (index + 1);
  const topic = map.ramos.find(candidate => candidate.id.endsWith(suffix));
  if (!topic || topic.f.length !== 3 || !topic.x?.src || topic.f.some(branch => !branch.x?.src)) {
    throw new Error('AP 8.3: Tópico ou Ramo canônico ausente: ' + suffix);
  }
  const slotIds = ['entrada', 'vinculo', 'evidencia', 'sintese'];
  const pieceIds = ['peca-a', 'peca-b', 'peca-c', 'peca-sintese'];
  const boards = variants.map(([id, label, question, rows, alternate, rejection]) => ({
    id: 'ap-8-3-' + id, label, layout: 'matrix', topicNodeId: topic.id, reviewTogether: true,
    instruction: question + ' Selecione ou arraste as peças. Uma peça não se aplica.',
    requiredNodes: topic.f,
    slots: rows.map(([name, , feedback], position) => ({
      id: slotIds[position], label: name, expected: pieceIds[position],
      explanation: position === 3 ? feedback + ' ' + rejection : feedback,
      ...(position === 3 ? { dependsOn: slotIds.slice(0, 3) } : {}),
    })),
    pieces: [1, 4, 0, 2, 3].map(position => position === 4
      ? { id: 'peca-alternativa', label: alternate }
      : { id: pieceIds[position], label: rows[position][1], ...(position < 3
        ? { nodeId: topic.f[position].id } : { sourceIds: topic.f.map(branch => branch.id) }) }),
  }));
  const kit = {
    titulo: 'AP 8.3 · Coprodução, participação cidadã e transparência ativa',
    materia: map.materia,
    topico: map.topico,
  };
  return {
    subjectId: map.materia, topicId: map.topico, nodeId: topic.id, topicNodeId: topic.id,
    label: topic.t, items: [],
    revision: {
      kit,
      descendants: topic.f.map(branch => branch.id),
      lesson: {
        titulo: topic.t, referencia: topic.x.src, explicacao: topic.x.e,
        visual: topic.f.map(branch => [branch.t, branch.x.e]),
        fontes: SOURCES[index].map(([label, url]) => ({ label, url })),
        boards,
      },
    },
  };
});
