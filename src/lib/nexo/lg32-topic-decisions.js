export const LG32_DECISIONS = {
    r1: {
      nodes: ["r1.1","r1.2"], conditionNode: "r1.2", inputNode: "r1.1",
      question: "Qual resumo preserva a ideia central e o papel dos dois detalhes?",
      conditions: { base: "O parágrafo informa que a biblioteca abriu até as 20h e instalou um ponto de devolução na estação. A frase inicial diz a quem as duas medidas pretendem ajudar.", changed: "A biblioteca abriu até as 20h e instalou um ponto de devolução na estação. O relatório esclarece que essas duas medidas pertencem a outro projeto e não são apresentadas como apoio ao propósito da abertura do parágrafo." },
      inputs: { a: "A biblioteca decidiu facilitar o empréstimo para quem só consegue passar depois do trabalho.", b: "A biblioteca decidiu facilitar o empréstimo para leitores que moram longe de sua sede." },
      destinations: {"resultado-1":"As medidas facilitam o empréstimo a quem trabalha até tarde.","resultado-2":"As medidas facilitam o empréstimo a quem mora longe da biblioteca.","resultado-3":"O texto anuncia um objetivo sem relacionar as duas medidas a ele."},
      routes: {
        base: {"a":{"target":"resultado-1","explanation":"O público é definido pelo horário de trabalho. O ponto na estação e o horário estendido são apoios a esse objetivo."},"b":{"target":"resultado-2","explanation":"O público agora é definido pela distância. As mesmas medidas servem de apoio a esse outro recorte."}},
        changed: {"a":{"target":"resultado-3","explanation":"Os detalhes citados aparecem em outro projeto. A frase inicial, sozinha, não torna as medidas apoio ao objetivo."},"b":{"target":"resultado-3","explanation":"Os detalhes citados aparecem em outro projeto. A frase inicial, sozinha, não torna as medidas apoio ao objetivo."}},
      },
    },
    r2: {
      nodes: ["r2.1","r2.2","r2.3"], conditionNode: "r2.1", inputNode: "r2.2",
      question: "Que função o fecho desempenha no texto?",
      conditions: { base: "A introdução apresenta um teste de uma rota aos sábados. O desenvolvimento relata que moradores passaram a chegar à feira sem trocar de ônibus.", changed: "A introdução já defende tornar a rota de sábado permanente. O desenvolvimento relata que moradores passaram a chegar à feira sem trocar de ônibus." },
      inputs: { a: "Portanto, a prefeitura deveria tornar a rota de sábado permanente.", b: "Em resumo, durante o teste a rota simplificou o trajeto até a feira." },
      destinations: {"resultado-1":"Formula a tese no final.","resultado-2":"Sintetiza o efeito observado, sem prescrever uma medida.","resultado-3":"Retoma a tese anunciada na introdução."},
      routes: {
        base: {"a":{"target":"resultado-1","explanation":"A recomendação toma posição. As seções anteriores oferecem o contexto e a fundamentação."},"b":{"target":"resultado-2","explanation":"A frase retoma o efeito observado. O texto não chega a defender a permanência da rota."}},
        changed: {"a":{"target":"resultado-3","explanation":"A defesa da permanência reaparece no fecho."},"b":{"target":"resultado-2","explanation":"A frase ainda sintetiza o efeito observado, mesmo com uma tese na introdução."}},
      },
    },
    r3: {
      nodes: ["r3.1","r3.2"], conditionNode: "r3.2", inputNode: "r3.1",
      question: "Como recuperar a ideia central do parágrafo?",
      conditions: { base: "O primeiro período registra 18 entregas de óleo no mercado e o terceiro registra 50 no terminal. Os dois pontos foram instalados em locais de passagem.", changed: "O primeiro período já enuncia que a coleta em locais de passagem ampliou a adesão. Os números do mercado e do terminal aparecem como evidência no terceiro período." },
      inputs: { a: "Pontos de coleta em locais de passagem ampliaram a adesão ao descarte correto.", b: "No ponto da estação, o total passou de 8 para 20 entregas." },
      destinations: {"resultado-1":"Selecionar o segundo período, que já reúne os exemplos.","resultado-2":"Inferir uma ideia que reúna os três exemplos.","resultado-3":"Recuperar a afirmação já anunciada no primeiro período."},
      routes: {
        base: {"a":{"target":"resultado-1","explanation":"O segundo período enuncia o argumento que reúne os números do mercado e do terminal."},"b":{"target":"resultado-2","explanation":"Agora os três períodos são casos concretos. A ideia sobre os pontos em locais de passagem precisa ser inferida."}},
        changed: {"a":{"target":"resultado-3","explanation":"A mudança antecipa a ideia central. O segundo período pode retomá-la ou acrescentar um exemplo."},"b":{"target":"resultado-3","explanation":"A mudança antecipa a ideia central. O segundo período pode retomá-la ou acrescentar um exemplo."}},
      },
    },
    r4: {
      nodes: ["r4.1","r4.3"], conditionNode: "r4.3", inputNode: "r4.1",
      question: "Onde anexar o trecho e por quê?",
      conditions: { base: "Um relatório afirma que a triagem antecipada reduziu a espera e que o formulário obrigatório diminuiu o retrabalho. A equipe só pode anexar o trecho abaixo a uma afirmação.", changed: "O relatório excluiu a afirmação sobre a redução da espera e manteve apenas a afirmação sobre o menor retrabalho com o formulário. Só se pode anexar trecho que apoie a afirmação mantida." },
      inputs: { a: "Após a triagem antecipada, o tempo mediano de fila caiu de 35 para 12 minutos.", b: "Como o formulário passou a exigir o preenchimento de todos os campos, a equipe deixou de devolver pedidos incompletos." },
      destinations: {"resultado-1":"À redução da espera, como dado quantitativo.","resultado-2":"Ao menor retrabalho, como explicação causal.","resultado-3":"Deixar o trecho sem vínculo com a afirmação mantida."},
      routes: {
        base: {"a":{"target":"resultado-1","explanation":"A medida compara a espera antes e depois da triagem."},"b":{"target":"resultado-2","explanation":"O trecho liga o preenchimento mais completo às devoluções evitadas."}},
        changed: {"a":{"target":"resultado-3","explanation":"A medida da espera não demonstra redução de retrabalho."},"b":{"target":"resultado-2","explanation":"O trecho ainda explica as devoluções evitadas."}},
      },
    },
    r5: {
      nodes: ["r5.1","r5.2","r5.3"], conditionNode: "r5.3", inputNode: "r5.1",
      question: "Qual recurso citar na revisão?",
      conditions: { base: "O último período da introdução defende o uso comunitário da escola. A revisão precisa nomear o recurso que o primeiro período usa para preparar essa tese.", changed: "O último período defende o uso comunitário da escola. A revisão agora avalia o trecho intermediário, que relata como uma moradora chegou à porta fechada no sábado." },
      inputs: { a: "Há dois aspectos a considerar antes de abrir a escola aos fins de semana: custo e segurança.", b: "O que acontece com o bairro quando a escola fecha os portões às cinco?" },
      destinations: {"resultado-1":"Divisão dos aspectos a discutir.","resultado-2":"Indagação dirigida ao leitor.","resultado-3":"Narração de um episódio."},
      routes: {
        base: {"a":{"target":"resultado-1","explanation":"A frase antecipa os dois aspectos que serão discutidos."},"b":{"target":"resultado-2","explanation":"A pergunta convida o leitor a refletir. A tese continua no último período."}},
        changed: {"a":{"target":"resultado-3","explanation":"O trecho sob revisão conta um episódio. A pergunta ou a divisão continua no primeiro período."},"b":{"target":"resultado-3","explanation":"O trecho sob revisão conta um episódio. A pergunta ou a divisão continua no primeiro período."}},
      },
    },
    r6: {
      nodes: ["r6.1","r6.2","r6.3"], conditionNode: "r6.3", inputNode: "r6.1",
      question: "Qual é o próximo passo apropriado para esse leitor?",
      conditions: { base: "O texto relata que o posto passou a abrir à noite, registrou 26 atendimentos e recebeu uma avaliação favorável da autora. O enunciado pede a ideia central.", changed: "O texto relata a abertura à noite, 26 atendimentos e uma avaliação favorável da autora. Desta vez o enunciado pede a opinião da autora, explicitamente atribuída no último período." },
      inputs: { a: "A primeira leitura identificou o assunto, mas o leitor ainda confunde a avaliação da autora com a ideia que organiza o relato.", b: "A releitura distinguiu a mudança de horário, o dado que a exemplifica e a opinião da autora." },
      destinations: {"resultado-1":"Reler o texto para reconstruir a hierarquia entre a mudança, o dado e a avaliação.","resultado-2":"Marcar a mudança de horário e conferir se ela responde ao enunciado.","resultado-3":"Voltar à avaliação atribuída à autora e conferir sua formulação."},
      routes: {
        base: {"a":{"target":"resultado-1","explanation":"A releitura vem antes da marcação quando ainda há dúvida sobre o que é central."},"b":{"target":"resultado-2","explanation":"A hierarquia já está compreendida. O leitor pode marcar a ideia principal e conferi-la com o pedido."}},
        changed: {"a":{"target":"resultado-3","explanation":"O comando pede uma informação explícita sobre a opinião. A mudança de horário e o número ajudam a diferenciá-la."},"b":{"target":"resultado-3","explanation":"O comando pede uma informação explícita sobre a opinião. A mudança de horário e o número ajudam a diferenciá-la."}},
      },
    },
    r7: {
      nodes: ["r7.1","r7.2","r7.3"], conditionNode: "r7.3", inputNode: "r7.1",
      question: "O item preserva a relação entre as duas ações?",
      conditions: { base: "O arquivo ampliou o atendimento e digitalizou catálogos no mesmo semestre. Um item afirma que a ampliação permitiu a digitalização.", changed: "O arquivo ampliou o atendimento e digitalizou catálogos no mesmo semestre. O item agora afirma apenas que as duas ações ocorreram no mesmo período." },
      inputs: { a: "O relatório descreve as duas ações na mesma seção e não associa a execução de uma à outra.", b: "Segundo o relatório, a ampliação permitiu manter uma equipe disponível para digitalizar os catálogos." },
      destinations: {"resultado-1":"Não. O texto só situa as duas ações no mesmo período.","resultado-2":"Sim. O texto estabelece que a ampliação ajudou a viabilizar a digitalização.","resultado-3":"Sim. O item registra apenas a coincidência temporal."},
      routes: {
        base: {"a":{"target":"resultado-1","explanation":"A organização do relatório e a coincidência temporal não dão suporte à relação de causa."},"b":{"target":"resultado-2","explanation":"A nova informação afirma como a ampliação viabilizou a digitalização."}},
        changed: {"a":{"target":"resultado-3","explanation":"A afirmação sobre o período continua fiel, independentemente de o texto também explicar uma causa."},"b":{"target":"resultado-3","explanation":"A afirmação sobre o período continua fiel, independentemente de o texto também explicar uma causa."}},
      },
    },
};
