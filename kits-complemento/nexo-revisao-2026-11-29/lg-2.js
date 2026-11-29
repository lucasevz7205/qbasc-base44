import mapa from '../../src/data/kits/lg/lg-2/mapa.json' with { type: 'json' };

// Companion practice only. The canonical map and its provisional C/E keys are not changed or used as solutions.
export const LG2_VISUAL_MAP = mapa;

const fontes = {
  genero: { label: 'Schwindt · Exponência de gênero e classe temática, § 2', url: 'https://www.scielo.br/j/delta/a/FpZtSbJtQpLsw4MMtPNhrnR/?lang=pt' },
  tratamento: { label: 'Manual de Redação da Presidência da República, § 4.1.1 (concordância)', url: 'https://portaldalegislacao-classico.presidencia.gov.br/assets/docs/manual-de-redacao.pdf' },
  numero: { label: 'A distinção contável-massivo e a expressão de número no sistema nominal · DELTA', url: 'https://www.scielo.br/pdf/delta/v23nspe/v23nspea06.pdf' },
  pessoa: { label: 'Lopes · Nós e a gente no português falado culto do Brasil', url: 'https://www.scielo.br/j/delta/a/KQmrjr5yGgL49JPWMSGGhSj/?lang=pt' },
  aspecto: { label: 'Souza · (Im)perfectividade, acionalidade e ensino', url: 'https://cadernos.abralin.org/index.php/cadernos/article/view/769' },
  condicionais: { label: 'Subjetividade e intersubjetividade em condicionais · Alfa (forma verbal e interpretação temporal)', url: 'https://www.scielo.br/j/alfa/a/LTMLK4YJfWfZXjwNKFC37pm/?lang=pt' },
  modalidade: { label: 'Poder e conseguir · Linguagem em (Dis)curso (modalidade)', url: 'https://www.scielo.br/j/ld/a/WsDVZVnfMvyhdSyg97ftThs/' },
  imperativo: { label: 'Reflexões sobre o imperativo em Português · DELTA', url: 'https://www.scielo.br/j/delta/a/mLMWCgJb7ydNtXSJsYDvdCj/?lang=pt' },
  papeis: { label: 'Cançado · Posições argumentais e propriedades semânticas', url: 'https://www.scielo.br/j/delta/a/BS5N8qTGnJkzH3FTsgBWvzh/?lang=pt' },
  nominalizacao: { label: 'Semântica de eventos no domínio nominal · DELTA', url: 'https://www.scielo.br/j/delta/a/h7mcC7xJxDFhJTZmn3DqYrc/?lang=pt' },
};

const group = (instruction, sourceKeys, scenarios) => ({ instruction, sourceKeys, scenarios });
const scenario = (label, pairs, conclusion) => ({ label, pairs, conclusion });

const content = {
  r1: group('Associe cada trecho ao critério que explica a marcação destacada. Observe com o que a expressão concorda.',
    ['genero', 'tratamento'], [
      scenario('Registro de uma audiência', [
        ['Nome feminino com referente masculino', 'Paulo era ‹a única testemunha› no recinto.',
          'O referente é Paulo, mas “testemunha” mantém o gênero feminino. “A” e “única” concordam com esse substantivo.'],
        ['Nome masculino terminado em -a', 'A servidora retomou ‹o mapa antigo›.',
          '“O” e “antigo” revelam o gênero masculino. O -a de “mapa” não basta para classificá-lo.'],
        ['Cargo no feminino', 'A equipe entrevistou Rosa, ‹a nova diretora›.',
          'A forma feminina “diretora” designa Rosa; o artigo e o adjetivo acompanham o gênero do nome.'],
        ['Adjetivo ligado ao tratamento · referente masculino', 'A fala se dirige ao senador Paulo: “Vossa Excelência está ‹convidado›”.',
          '“Convidado” acompanha o gênero da pessoa interpelada. O feminino de “excelência” não determina essa concordância.'],
      ], ['Como justificar “a testemunha” e “Vossa Excelência está convidado” no mesmo texto?',
        'O artigo acompanha o gênero do substantivo; o adjetivo ligado ao pronome de tratamento acompanha o referente.',
        'A marca masculina deve prevalecer nas duas expressões, pois a referência a um homem resolve toda a concordância.',
        '“A testemunha” preserva o feminino lexical, enquanto “convidado” segue a pessoa tratada. Os dois contextos não usam o mesmo critério.']),
      scenario('Apresentação dos participantes', [
        ['Nome feminino com referente masculino', 'Após o incidente, Daniel foi ‹a primeira vítima› atendida.',
          '“Vítima” permanece feminino com Daniel como referente. A primeira ocorrência de “a” e a forma “primeira” acompanham o nome.'],
        ['Nome feminino terminado em -e', 'O relatório retrata ‹a ponte antiga›.',
          'O artigo e o adjetivo mostram o feminino; a terminação -e de “ponte” não informa isso sozinha.'],
        ['Cargo no feminino', 'Lia apresentou o resultado como ‹a nova relatora›.',
          '“Relatora” identifica a função exercida por Lia, e as marcas de concordância apresentam a função no feminino.'],
        ['Adjetivo ligado ao tratamento · referente feminino', 'A fala dirige-se à senadora Lia: “Vossa Excelência está ‹inscrita›”.',
          '“Inscrita” concorda com Lia. Nesse uso, a leitura da pessoa tratada explica a forma do adjetivo.'],
      ], ['Qual afirmação relaciona os quatro casos sem confundir nome e referente?',
        'A concordância interna pode revelar gênero não visível na terminação; no tratamento, o referente orienta o adjetivo.',
        'A terminação do nome determina seu gênero, e é sempre a forma do pronome de tratamento que determina o adjetivo.',
        'A forma “ponte” não traz -a, mas o sintagma está no feminino. Em “Vossa Excelência está inscrita”, a flexão alude à pessoa tratada.']),
    ]),
  r2: group('Encaixe as expressões pela forma de número e pela maneira como o trecho identifica o referente.',
    ['numero'], [
      scenario('Do acervo à oficina', [
        ['Singular coletivo · grupo delimitado', '‹A equipe de seis revisores› encerrou a triagem.',
          'O núcleo “equipe” está no singular e explica “encerrou”. O referente é um grupo numericamente delimitado.'],
        ['Singular genérico · classe, não indivíduo', 'O texto de zoologia começa assim: “‹O golfinho› é um mamífero”.',
          'O singular com artigo definido representa a classe dos golfinhos, não um exemplar escolhido.'],
        ['Plural lexical · não conta objetos separados', 'O custo final inclui ‹as custas processuais›.',
          'No sentido jurídico de encargos do processo, “custas” integra uma expressão plural que não dá por si só uma contagem de itens.'],
        ['Plural com referência indefinida', '‹Alguns anexos› faltam. A lista de quais ainda não saiu.',
          '“Alguns” sinaliza um subconjunto sem identificar os anexos. O plural informa multiplicidade; o determinante restringe a identificação.'],
      ], ['Por que não se pode usar só singular/plural para identificar o referente?',
        'Uma forma singular pode designar grupo ou classe; o determinante e o sentido lexical refinam a leitura.',
        'O singular identifica sempre um indivíduo, enquanto qualquer plural informa um conjunto já identificado.',
        '“Equipe” designa grupo e “golfinho” designa a classe. “Alguns anexos” é plural, mas não identifica os integrantes.']),
      scenario('Comunicação da comissão', [
        ['Singular coletivo · grupo delimitado', '‹A comissão de sete membros› entregou o relatório.',
          'O verbo acompanha o núcleo “comissão”, que é singular, embora o sintagma indique sete membros.'],
        ['Singular genérico · classe, não indivíduo', 'O verbete explica: “‹O triângulo› tem três lados”.',
          'O trecho descreve propriedades da classe dos triângulos. Não se refere a uma figura particular.'],
        ['Plural lexical · nome de publicação', 'Os discursos antigos foram reunidos nos ‹anais oficiais›.',
          '“Anais” nomeia uma forma de publicação. A forma plural não permite calcular quantos volumes foram publicados.'],
        ['Plural com referência definida', 'O setor recebeu três recursos. ‹Os três recursos› estão nos autos.',
          'O artigo definido, o numeral e a frase anterior identificam o mesmo conjunto; não são quaisquer três recursos.'],
      ], ['Compare “anais oficiais” e “os três recursos”: o que o plural informa nos dois contextos?',
        'A forma plural sozinha não mede volumes nem identifica referentes; em “os três recursos”, o numeral e o contexto fazem esse trabalho.',
        'A forma plural permite medir os volumes de anais e recuperar exatamente quais recursos estão nos autos, sem os demais elementos.',
        '“Anais” nomeia a publicação sem contar volumes. A contagem e a identificação dos recursos vêm do numeral, do artigo e da retomada contextual.']),
    ]),
  r3: group('Associe cada fala ao vínculo do participante com a conversa e à concordância verbal. Leia quem fala e a quem se dirige.',
    ['pessoa', 'tratamento'], [
      scenario('Distribuição de tarefas', [
        ['Nós inclusivo · 1ª do plural na concordância', 'Lia fala a Rui: “Eu e você ficamos com a ata. ‹Nós› a revisaremos juntos”.',
          'A fala inclui a locutora e o destinatário. A forma “revisaremos” é da primeira pessoa do plural.'],
        ['Nós exclusivo · 1ª do plural na concordância', 'Lia fala a Rui: “Você cuida da pauta. Eva e eu ficamos com a ata. ‹Nós› a revisaremos”.',
          'O grupo de revisão inclui quem fala, mas não Rui. A mesma forma verbal mantém a primeira do plural.'],
        ['Interlocutor · 3ª do singular na concordância', 'Lia pergunta ao senador Rui: “Vossa Excelência ‹aceita› a pauta?”.',
          'O senador é o destinatário da pergunta. “Aceita” tem forma de terceira pessoa do singular, como a concordância do tratamento.'],
        ['Referente mencionado · não participante da interlocução', 'Lia fala a Rui sobre Davi, que está ausente: “Ele ‹aceita› a pauta”.',
          'O pronome identifica Davi, de quem se fala. Nesse sentido, a terceira pessoa fica fora do par locutor–interlocutor.'],
      ], ['O que explica a mesma flexão em duas relações discursivas diferentes?',
        'A forma verbal não revela sozinha se o ouvinte integra o grupo nem se a pessoa é interpelada ou apenas mencionada.',
        'A mesma flexão identifica sempre a mesma relação com o ouvinte, mesmo quando a fala nomeia grupos diferentes.',
        'A primeira do plural serve tanto à inclusão quanto à exclusão. A terceira do singular aparece no tratamento dirigido ao senador e na fala sobre Davi.']),
      scenario('Diálogo na secretaria', [
        ['Grupo que inclui o falante · forma de 1ª do plural', 'Nara a Ivo: “Eu e Eva cuidamos do arquivo. ‹Nós fechamos› a pasta”.',
          '“Nós” retoma Nara e Eva; “fechamos” concorda na primeira pessoa do plural.'],
        ['Grupo que inclui o falante · forma de 3ª do singular', 'Nara a Ivo: “Eu e Eva cuidamos do arquivo. ‹A gente fecha› a pasta”.',
          'O grupo inclui Nara como na formulação com “nós”, mas “fecha” tem forma da terceira pessoa do singular.'],
        ['Interlocutor · forma de 3ª do singular', 'Nara pergunta a Ivo: “‹Você confere› os anexos?”.',
          'A pergunta é dirigida a Ivo. “Confere” é terceira pessoa do singular na flexão empregada, não indicação de um referente ausente.'],
        ['Referente mencionado · forma de 3ª do singular', 'Nara, falando a Ivo sobre Eva: “‹Ela confere› os anexos”.',
          'Eva é assunto da fala, não destinatária. “Confere” tem a mesma flexão do trecho anterior.'],
      ], ['Que diferença resta se o verbo conserva a mesma forma?',
        'O contexto ainda permite distinguir quem ouve, quem é mencionado e um grupo que inclui quem fala.',
        'A terceira pessoa do singular exclui necessariamente da conversa qualquer referente de uma forma nominal.',
        '“Você” aponta ao ouvinte, e “ela” aponta a Eva. Em “a gente fecha”, até a locutora integra o referente, apesar da terceira pessoa verbal.']),
    ]),
  r4: group('Encaixe cada situação pela relação entre a forma verbal, o momento da fala e o ponto de referência indicado.',
    ['aspecto', 'condicionais'], [
      scenario('Cronologia de uma sessão', [
        ['Forma de presente · evento posterior à fala', 'Hoje é quinta. A comissão ‹vota› a matéria amanhã.',
          '“Vota” é presente do indicativo, mas “amanhã” situa a votação programada depois da fala.'],
        ['Evento anterior a outro ponto já passado', 'Quando a sessão começou, a equipe já ‹havia anexado› o parecer.',
          'O anexo antecede o início da sessão, e o início é anterior à fala: evento do anexo, referência passada, momento atual.'],
        ['Evento ocorrido no passado · sem referência passada intermediária', 'Ontem a equipe ‹anexou› o parecer às 15h.',
          '“Ontem” localiza o anexo em relação à fala; aqui não há outro evento passado servindo de referência para ordenar os dois.'],
        ['Forma de futuro · valor de regra', 'O regulamento dispõe: “O ato ‹será› publicado no mural oficial”.',
          'O contexto regulamentar enuncia uma regra de publicação, não uma previsão sobre um ato particular marcado no calendário.'],
      ], ['Por que o mapa temporal não pode ser montado só pela flexão?',
        'A data e o ponto de referência podem divergir da forma verbal; “amanhã” e “quando começou” orientam relações diferentes.',
        'A forma verbal determina a data de cada evento por si só; marcadores e outros eventos apenas repetem essa informação.',
        '“Vota” descreve uma ocorrência futura; “havia anexado” é anterior a outro fato no passado. A forma e o contexto atuam juntos.']),
      scenario('Edição de boletim', [
        ['Forma de presente · evento posterior à fala', 'A nota é de segunda-feira: “Na quarta, o colegiado ‹retoma› o debate”.',
          'A forma está no presente. A data da nota e a indicação de quarta situam a retomada depois da escrita.'],
        ['Evento anterior a outro ponto já passado', 'Quando o boletim foi ao ar, o presidente já ‹assinara› a ata.',
          '“Assinara” é mais-que-perfeito; a assinatura é anterior à divulgação, que já é anterior ao relato.'],
        ['Futuro do pretérito · informação não assumida como confirmada', 'Segundo relato ainda não confirmado, a equipe ‹teria publicado› a versão errada ontem.',
          'A forma composta e a atribuição à fonte marcam distanciamento. “Ontem” fixa o possível evento no passado, não no futuro da fala.'],
        ['Futuro do pretérito · posterioridade em relação a um ponto passado', 'Na segunda, a equipe anunciou que ‹publicaria› a ata na terça.',
          'A publicação anunciada é posterior à segunda, ponto de referência em que ocorreu o anúncio; o trecho não informa se já aconteceu.'],
      ], ['O que distingue “teria publicado” e “publicaria” nestes registros?',
        'O primeiro apresenta notícia não confirmada sobre ontem; o segundo coloca uma publicação prevista depois do anúncio.',
        'Os dois colocam uma publicação confirmada depois do momento em que o boletim está sendo escrito.',
        'A ressalva da fonte e “ontem” explicam a leitura do primeiro. A relação segunda–terça, não o horário da escrita, orienta o segundo.']),
    ]),
  r5: group('Encaixe cada trecho pelo modo da forma marcada e pelo efeito de sentido. Em casos com a mesma forma, use o contexto para desempatar.',
    ['modalidade', 'imperativo'], [
      scenario('Poder, relato e orientação', [
        ['Indicativo · relato', 'A comissão ‹registrou› a votação antes do intervalo.',
          '“Registrou” está no pretérito perfeito do indicativo e apresenta o registro como ocorrido.'],
        ['Subjuntivo · hipótese condicional', 'Se a comissão ‹registrar› a votação, divulgaremos o resultado.',
          '“Registrar” é futuro do subjuntivo nesta oração com sujeito explícito e introduzida por “se”.'],
        ['Indicativo · possibilidade epistêmica', 'Os sinais são inconclusivos. O erro ‹pode› estar no microfone.',
          '“Pode” está no indicativo; faltam evidências para excluir essa possibilidade. Não é uma permissão dada ao erro.'],
        ['Indicativo · permissão deôntica', 'Pelas regras da sessão, cada parlamentar ‹pode› pedir a palavra uma vez.',
          'O indicativo se mantém, mas o contexto normativo autoriza uma conduta. Não é uma avaliação das chances de ela ocorrer.'],
      ], ['O que permite distinguir os dois casos de “pode”?',
        'As duas formas são de indicativo; a primeira considera o que pode ser verdadeiro, a segunda o que as regras permitem.',
        'As duas expressam permissão; o indicativo torna irrelevante a diferença entre avaliação da evidência e regra de conduta.',
        'No microfone, a possibilidade é inferida a partir de indícios. Na sessão, a regra concede autorização ao parlamentar.']),
      scenario('Entre pedido e parecer', [
        ['Subjuntivo · desejo', 'A Presidência espera que a secretaria ‹publique› a ata às 17h.',
          'A forma está na oração dependente de um verbo de expectativa; a publicação é desejada, não relatada.'],
        ['Imperativo · pedido', 'Secretária, por favor, ‹publique› a ata às 17h.',
          'A forma idêntica é usada como pedido direto à interlocutora. A cortesia não apaga o uso imperativo.'],
        ['Indicativo · inferência epistêmica', 'Pelos indícios de hoje, o registro ‹deve› estar nos arquivos.',
          '“Deve” flexiona no indicativo, mas introduz uma inferência baseada em evidências, não uma ordem.'],
        ['Indicativo · obrigação deôntica', 'De acordo com o regulamento, a secretaria ‹deve› arquivar a ata.',
          '“Deve” continua no indicativo; o regulamento impõe a conduta à secretaria.'],
      ], ['Que diferença o quadro revela entre forma, atitude e conduta?',
        'A construção permite distinguir desejo de pedido; os indícios e as regras separam conjectura de obrigação mesmo com a mesma forma modal.',
        'A classificação decorre do verbo isolado: “publique” só pode ser subjuntivo, e “deve” exprime obrigação nas duas ocorrências.',
        'A oração dependente expressa expectativa, e o pedido direto é imperativo. A evidência e a norma geram leituras distintas de “deve”.']),
    ]),
  r6: group('Encaixe cada trecho pela perspectiva sobre o evento. Separe a flexão gramatical, as perífrases e o tipo de acontecimento expresso pelo predicado.',
    ['aspecto'], [
      scenario('Trabalho de revisão', [
        ['Evento longo visto como um todo', 'A revisora ‹trabalhou das 8h às 18h› ontem.',
          'Dez horas não impedem a leitura perfectiva. A frase apresenta a jornada inteira como delimitada.'],
        ['Evento em andamento no ponto de referência', 'Às 14h, a revisora ‹estava conferindo› o áudio.',
          '“Estava conferindo” é perífrase progressiva; oferece uma visão interna da conferência sem afirmar seu término.'],
        ['Hábito em período passado', 'No semestre passado, a revisora ‹ouvia› a gravação todas as segundas.',
          '“Todas as segundas” indica repetição habitual; não é uma ocorrência única observada durante seu curso.'],
        ['Predicado de atividade · sem ponto final inerente', 'Por orientação, a revisora passou o intervalo a ‹observar a sala›.',
          '“Observar a sala” é uma atividade que pode prosseguir sem atingir um resultado inerente; o fim do intervalo só delimita a situação no contexto.'],
      ], ['O que a duração da jornada prova sobre a leitura perfectiva?',
        'Um evento longo pode ser apresentado como um todo; essa perspectiva difere de vê-lo em curso ou como hábito.',
        'A duração longa determina a perspectiva imperfectiva; a perfectiva se limita a acontecimentos breves.',
        'A jornada de dez horas aparece inteira; na perífrase progressiva, só se focaliza a conferência em curso. A duração não decide o aspecto por si só.']),
      scenario('Entrada de uma sessão', [
        ['Evento visto como um todo · verbo simples', 'Ontem a relatora ‹leu› o parecer inteiro em dez minutos.',
          'A frase apresenta a leitura integral como um todo, com limite contextual; o verbo aparece no pretérito perfeito.'],
        ['Evento em andamento · perífrase progressiva', 'Quando o áudio caiu, a relatora ‹estava lendo› o parecer.',
          'A queda do áudio fixa o ponto em que a leitura estava em curso; o trecho não garante que ela tenha sido concluída.'],
        ['Estado · predicado sem desenvolvimento interno', 'Antes da votação, a relatora ‹sabia o procedimento›.',
          'Nesse contexto, “saber” descreve um estado de conhecimento, não um processo construído em etapas.'],
        ['Mudança pontual · predicado com culminação', 'Às 17h em ponto, o mensageiro ‹chegou ao plenário›.',
          '“Chegar ao plenário” identifica o ponto de culminação do deslocamento. Isso é uma propriedade do predicado, além da flexão no enunciado.'],
      ], ['Por que “leu” e “estava lendo” não significam a mesma coisa?',
        'As duas situações estão no passado, mas uma leitura é apresentada como um todo e a outra como em andamento.',
        'Como as duas formas colocam o evento no passado, ambas confirmam que o parecer foi lido até o fim.',
        'A leitura integral aparece com “leu” e “inteiro”. A perífrase “estava lendo” focaliza o processo, sem afirmar o desfecho.']),
    ]),
  r7: group('Encaixe pelo papel do participante marcado e, quando indicado, pela sua posição na oração. Use o predicado para distinguir participantes de detalhes circunstanciais.',
    ['papeis'], [
      scenario('Movimentação de documentos', [
        ['Agente · sujeito', '‹A servidora› lacrou voluntariamente o pacote.',
          'A servidora ocupa a posição de sujeito e controla a ação de lacrar.'],
        ['Paciente · objeto direto', 'A servidora lacrou ‹o pacote›.',
          'O pacote é objeto direto e muda de estado ao ser lacrado.'],
        ['Experienciador · sujeito', '‹A servidora› temia o atraso da entrega.',
          'Com “temer”, o sujeito vive o sentimento. A posição de sujeito não implica controle ou intenção.'],
        ['Destinatário · participante selecionado', 'O mensageiro entregou o pacote ‹à secretária› no corredor.',
          'A secretária é a pessoa que recebe o pacote e participa da relação de entrega. “No corredor” apenas localiza o evento.'],
      ], ['O que o predicado ajuda a descobrir que a posição de sujeito não informa?',
        'Se o sujeito controla ou sente e se outro termo integra a entrega ou apenas situa o acontecimento.',
        'Quem controla a ação, pois todo sujeito é agente; os demais termos só dão circunstâncias.',
        'A servidora controla “lacrou”, mas sente em “temia”. A secretária integra a entrega, diferentemente do local em que ela ocorreu.']),
      scenario('Preparação do salão', [
        ['Agente · sujeito', '‹A técnica› empurrou deliberadamente a porta.',
          'A técnica controla a ação deliberada e ocupa a posição de sujeito da ativa.'],
        ['Causa · sujeito sem intenção', '‹A ventania› abriu a porta.',
          'A ventania desencadeia a abertura sem ser um participante intencional; ainda assim, é sujeito.'],
        ['Instrumento · meio empregado pela agente', 'A técnica abriu a caixa ‹com uma chave›.',
          'A chave é o recurso usado pela técnica. Ela não controla a ação.'],
        ['Adjunto · localização do evento de entrega', 'O auxiliar entregou o formulário ao diretor ‹no saguão›.',
          'A entrega envolve quem dá, o que se dá e quem recebe. O saguão apenas localiza o ato, sem ser um participante exigido por “entregar”.'],
      ], ['O que distingue “a técnica” e “a ventania” apesar da função de sujeito?',
        'Uma controla a ação; a outra provoca a abertura sem intenção. A sintaxe de sujeito não resolve esse contraste semântico.',
        'Ambas controlam intencionalmente a ação: iniciar um acontecimento e controlar um acontecimento são a mesma relação.',
        'O contexto “deliberadamente” explicita a intenção da técnica. A ventania causa a abertura, mas não a decide.']),
    ]),
  r8: group('Encaixe as versões pelo que acontece com agente e paciente ao mudar a voz ou transformar o verbo em nome. Use apenas o trecho destacado.',
    ['papeis', 'nominalizacao'], [
      scenario('Reescrita de uma ata', [
        ['Voz ativa · sujeito agente', '‹A comissão› aprovou o relatório.',
          'O sujeito da ativa é quem pratica a aprovação. O relatório é o termo afetado pela decisão.'],
        ['Voz passiva · sujeito paciente, agente expresso', '‹O relatório› foi aprovado pela comissão.',
          'O relatório passa a sujeito sem virar agente. “Pela comissão” preserva de forma explícita quem aprovou.'],
        ['Voz passiva · sujeito paciente, agente omitido', '‹O relatório› foi aprovado ontem.',
          'A passiva mantém o relatório como sujeito e paciente, mas o trecho já não diz quem aprovou.'],
        ['Nominalização · termo com “de” representa o paciente', 'A aprovação ‹do relatório› pela comissão encerrou o debate.',
          'A comissão aprovou o relatório, não o contrário. Na análise tradicional do material, “do relatório” completa o nome “aprovação”.'],
      ], ['O que muda quando a mesma aprovação vira passiva ou nominalização?',
        'A função sintática pode mudar e o agente pode ser omitido, sem trocar os papéis semânticos do acontecimento descrito.',
        'Ao virar sujeito da passiva, o relatório adquire o papel de agente; a nominalização inverte de novo os papéis.',
        'O relatório continua sendo aquilo que se aprova. O que varia é a forma de apresentá-lo e a presença explícita da comissão.']),
      scenario('Apuração de um ataque', [
        ['Passiva com “se” · sujeito paciente no plural', 'Destruíram-se ‹as duas torres› durante o ataque.',
          'O plural de “destruíram” concorda com “as duas torres”; na análise da passiva com “se”, elas são sujeito e paciente.'],
        ['Nominalização · termo com “de” interpreta-se como agente', 'A notícia confirmou a destruição ‹dos invasores›: eles destruíram as pontes para bloquear a passagem.',
          'A continuação atribui a ação aos invasores. Nesse recorte de leitura, eles são os destruidores, e não aquilo que foi destruído.'],
        ['Nominalização · termo com “de” interpreta-se como paciente', 'A notícia confirmou a destruição ‹das pontes› pelos invasores.',
          'As pontes foram destruídas; “pelos invasores” explicita o agente. Na análise tradicional do mapa, o termo paciente completa o nome.'],
        ['Nominalização · agente não identificado', 'A destruição ‹da única ponte› interrompeu o tráfego. O laudo não identificou como ela aconteceu.',
          '“Da única ponte” designa o paciente. Não há no trecho um termo que identifique quem ou o que causou a destruição.'],
      ], ['Como o contexto resolve “de + nome” depois de “destruição”?',
        'A preposição não fixa o papel: a continuação pode apontar quem destruiu ou o que foi destruído.',
        'A preposição identifica sempre aquilo que foi destruído, mesmo quando o texto explicita quem atuou.',
        'No segundo trecho, os invasores destruíram as pontes. No terceiro, “das pontes” recupera o objeto da ação original.']),
    ]),
};

const directNodes = mapa.ramos;
const descendants = node => (node.f ?? []).flatMap(child => [child, ...descendants(child)]);
const kit = { titulo: 'Linguística 2 · Categorias semânticas', topico: mapa.topico, materia: mapa.materia };

function boardFor(node, spec, entry, index) {
  const matches = entry.pairs.map(([label, text, explanation], i) => ({
    slot: { id: 'alvo-' + (i + 1), label, expected: 'peca-' + (i + 1), explanation },
    piece: { id: 'peca-' + (i + 1), label: text },
  }));
  const [prompt, correct, rival, explanation] = entry.conclusion;
  const associationSlots = matches.map(match => match.slot);
  const pieces = matches.map(match => match.piece).reverse();
  pieces.splice(1, 0, { id: 'rival', label: rival });
  pieces.splice(pieces.length - 1, 0, { id: 'conclusao', label: correct });
  return {
    id: 'lg-2-' + node.id.split('-').at(-1) + '-cenario-' + (index + 1),
    label: entry.label,
    topicNodeId: node.id,
    layout: 'matrix',
    reviewTogether: true,
    instruction: spec.instruction + ' Depois, encaixe a síntese que o conjunto permite sustentar. Sobra uma peça.',
    slots: [...associationSlots, { id: 'sintese', label: prompt, expected: 'conclusao', explanation,
      dependsOn: associationSlots.map(slot => slot.id) }],
    pieces,
    requiredNodes: descendants(node),
  };
}

export const LG2_REVISION_ACTIVITIES = directNodes.map(node => {
  const key = node.id.split('-').at(-1);
  const spec = content[key];
  const sourceNodes = descendants(node);
  return {
    subjectId: mapa.materia,
    topicId: mapa.topico,
    nodeId: node.id,
    label: node.t,
    topicNodeId: node.id,
    items: [],
    revision: {
      kit,
      descendants: sourceNodes.map(child => child.id),
      lesson: {
        id: node.id,
        titulo: node.t,
        referencia: node.x.src,
        explicacao: node.x.e,
        visual: sourceNodes.map(child => [child.t, child.x.e]),
        fontes: spec.sourceKeys.map(id => fontes[id]),
        boards: spec.scenarios.map((entry, index) => boardFor(node, spec, entry, index)),
      },
    },
  };
});
