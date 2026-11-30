import map from '../../data/kits/lg/lg-2/mapa.json' with { type: 'json' };

const leitura = (pergunta, sentido, marcas, motivos) => ({ pergunta, sentido, marcas, motivos });
const caso = (title, edit, parts, original, revised) => ({ title, edit, parts, original, revised });

// Cada par em parts ocupa o mesmo lugar no texto. A correção usa essas mesmas frases.
const cases = {
  r1: [
    caso('Quem foi ouvido?', 'Trocar a pessoa ouvida', [
      ['Paulo entrou na sala.', 'Lia entrou na sala.'],
      'Era a única testemunha da sessão.',
      'A audiência começou às dez.',
    ],
    leitura('Marque a frase em que o artigo e o adjetivo concordam com “testemunha”.',
      'O substantivo “testemunha” é feminino, mesmo quando designa Paulo.', [1],
      ['“Paulo” identifica a pessoa ouvida; nenhuma palavra aqui concorda com “testemunha”.', '“A” e “única” concordam com o substantivo “testemunha”.', 'O horário não traz a concordância do nome.']),
    leitura('Agora que Lia foi ouvida, marque a frase que mostra se a concordância mudou.',
      'A troca de Paulo por Lia muda a pessoa. “A única testemunha” fica no feminino nas duas versões.', [1],
      ['“Lia” identifica a nova pessoa. A concordância do nome aparece na frase seguinte.', 'O mesmo artigo e o mesmo adjetivo permanecem no feminino.', 'O horário não ajuda a identificar a concordância.'])),
    caso('Convite da Mesa', 'Trocar a pessoa interpelada', [
      ['A Mesa dirigiu-se ao senador Rui.', 'A Mesa dirigiu-se à senadora Eva.'],
      ['“Vossa Excelência está convidado para a sessão.”', '“Vossa Excelência está convidada para a sessão.”'],
      'O convite foi registrado na ata.',
    ],
    leitura('Marque quem recebe o convite e a frase que mostra a concordância do adjetivo.',
      '“Convidado” concorda com Rui, a pessoa interpelada.', [0, 1],
      ['“Ao senador Rui” identifica o destinatário.', 'A terminação de “convidado” mostra a concordância, apesar da forma fixa “Vossa Excelência”.', 'O registro na ata não identifica o destinatário nem mostra a flexão.']),
    leitura('Marque a nova destinatária e a frase em que o adjetivo acompanha essa troca.',
      '“Convidada” acompanha Eva. “Vossa Excelência” permanece igual.', [0, 1],
      ['“À senadora Eva” identifica a destinatária.', '“Convidada” muda para o feminino; a forma de tratamento continua a mesma.', 'A ata é apenas o local de registro do convite.'])),
  ],
  r2: [
    caso('Equipe ou classe?', 'Trocar o grupo por uma classe', [
      ['A equipe de seis peritos', 'O perito forense, como categoria profissional,'],
      'examina documentos.',
      'O exemplo consta no caderno.',
    ],
    leitura('Marque onde aparece uma forma singular que designa um grupo delimitado.',
      '“Equipe” é singular e designa um grupo de seis pessoas.', [0],
      ['“Equipe” é o núcleo singular; “de seis peritos” delimita o grupo.', '“Examina” concorda com o núcleo no singular, mas não identifica os seis.', 'O local do exemplo não define o referente.']),
    leitura('Marque o trecho que agora permite ler o singular como referência à classe inteira.',
      'O singular definido apresenta a categoria profissional, sem escolher um indivíduo.', [0],
      ['“Como categoria profissional” explicita o alcance genérico de “O perito forense”.', 'O verbo no singular continua compatível com as duas leituras.', 'O caderno não identifica o referente.'])),
    caso('Quais recursos?', 'Mudar o determinante', [
      'Foram protocolados três recursos.',
      ['Alguns recursos', 'Os três recursos'],
      'já foram distribuídos.',
    ],
    leitura('Marque a expressão plural que deixa em aberto quais recursos foram distribuídos.',
      '“Alguns” indica um subconjunto sem individualizar os recursos.', [1],
      ['A frase informa quantos foram protocolados, mas não quais foram distribuídos.', '“Alguns” não recupera o conjunto inteiro nem enumera seus integrantes.', '“Já” informa o estado da distribuição, sem identificar os recursos.']),
    leitura('Marque a expressão que recupera o conjunto inteiro e a frase anterior que dá o antecedente.',
      '“Os três recursos” retoma o conjunto de três recursos já introduzido.', [0, 1],
      ['A primeira frase introduz o conjunto de três recursos.', 'O artigo definido e o numeral recuperam o conjunto introduzido antes.', 'O acontecimento continua sendo a distribuição; essa frase não identifica o conjunto.'])),
  ],
  r3: [
    caso('Destinatário ou assunto?', 'Trocar o pronome', [
      'Lia fala a Rui sobre Eva.',
      ['“Você registra', '“Ela registra'],
      'a pauta.”',
    ],
    leitura('Marque a identificação de quem ouve e a forma que aponta para essa pessoa.',
      'Rui é o interlocutor. “Você” se dirige a ele, com verbo na terceira pessoa do singular.', [0, 1],
      ['“A Rui” identifica quem ouve Lia.', '“Você” aponta para o ouvinte; “registra” tem a mesma flexão usada com “ela”.', 'A pauta é o objeto do registro, não um participante da interlocução.']),
    leitura('Marque a identificação de quem é mencionado e a forma que passa a apontar para essa pessoa.',
      'Eva passa a ser quem registra. Rui continua sendo quem ouve, e “registra” conserva a flexão.', [0, 1],
      ['“Sobre Eva” introduz a pessoa mencionada, enquanto Rui continua como destinatário.', '“Ela” retoma Eva; o verbo permanece na terceira pessoa do singular.', 'O objeto registrado não mudou.'])),
    caso('Quem entra no “nós”?', 'Trocar uma pessoa do grupo', [
      'Lia fala a Rui.',
      ['“Eu e você ficamos com a ata.', '“Eu e Eva ficamos com a ata.'],
      'Nós a revisaremos hoje.”',
    ],
    leitura('Marque a frase que inclui Rui no grupo de revisão.',
      'O “nós” inclui Lia e o ouvinte, Rui.', [1],
      ['A abertura informa que Rui é o ouvinte, mas não diz se ele está no grupo.', '“Eu e você” inclui a pessoa que ouve e identifica o grupo retomado.', '“Nós” retoma o grupo; sozinho, não diz se ele inclui Rui.']),
    leitura('Marque a frase que agora exclui Rui do grupo, embora ele continue ouvindo.',
      'O “nós” passa a designar Lia e Eva, com a mesma primeira pessoa do plural.', [1],
      ['Rui continua como ouvinte; essa frase não atribui a ele o trabalho.', '“Eu e Eva” delimita o grupo sem Rui.', '“Revisaremos” conserva a flexão; o contexto decide quem integra o grupo.'])),
  ],
  r4: [
    caso('Quando será a votação?', 'Mudar a indicação de tempo', [
      'O boletim informa:',
      '“A comissão vota a matéria',
      ['amanhã.”', 'agora.”'],
    ],
    leitura('Marque o verbo no presente e a palavra que situa o evento depois da fala.',
      '“Vota” está no presente. “Amanhã” situa a votação depois do momento da fala.', [1, 2],
      ['A abertura indica a origem da informação, sem localizar a votação.', '“Vota” é a forma de presente, que pode ser usada em um anúncio de evento futuro.', '“Amanhã” ancora o evento após o momento em que se fala.']),
    leitura('Marque o mesmo verbo e a palavra que aproxima a votação do momento da fala.',
      'O verbo continua “vota”. A troca por “agora” muda a localização do evento.', [1, 2],
      ['O boletim continua como fonte e não muda o tempo do evento.', 'A forma verbal de presente permanece a mesma.', '“Agora” ancora o evento no momento da fala, em vez de projetá-lo para amanhã.'])),
    caso('Qual aconteceu primeiro?', 'Inverter a ordem dos eventos', [
      'O registro foi escrito no dia seguinte.',
      ['Quando a sessão começou,', 'Depois que a sessão começou,'],
      ['a equipe já havia anexado o parecer.', 'a equipe anexou o parecer.'],
    ],
    leitura('Marque o evento de referência e o trecho que coloca o anexo antes dele.',
      'O anexo vem antes da abertura. Ambos são anteriores à escrita do registro.', [1, 2],
      ['“No dia seguinte” localiza a escrita do registro; não ordena por si só os dois eventos anteriores.', 'O início da sessão fornece o ponto de referência passado.', '“Já havia anexado” coloca o anexo antes do começo da sessão.']),
    leitura('Marque a referência e o trecho do anexo que agora formam a ordem inversa.',
      'A sessão começa primeiro. O anexo vem depois, embora os dois fatos continuem no passado.', [1, 2],
      ['O relato ainda foi escrito no dia seguinte; mudar a ordem não muda esse ponto.', '“Depois que” localiza o anexo após o ponto de referência.', '“Anexou” relata o evento situado depois da abertura pela oração anterior.'])),
  ],
  r5: [
    caso('Desejo ou pedido?', 'Falar diretamente à secretária', [
      ['A presidente disse ao assessor:', 'A presidente disse à secretária:'],
      ['“Espero que a secretária', '“Secretária, por favor,'],
      'publique a ata às 17h.”',
    ],
    leitura('Marque a construção de expectativa e a forma verbal que ela governa.',
      '“Espero que” apresenta o evento como desejado. A oração dependente traz “publique” no subjuntivo.', [1, 2],
      ['O assessor é quem ouve a fala, mas isso não identifica o modo de “publique”.', '“Espero que” introduz uma oração de conteúdo desejado.', '“Publique” é a forma subordinada à expectativa.']),
    leitura('Marque o apelo direto e o verbo que agora funciona como pedido.',
      '“Secretária, por favor” introduz um pedido direto. “Publique” conserva a forma, agora com valor imperativo.', [1, 2],
      ['A abertura nomeia a destinatária; o pedido aparece na fala citada.', 'O vocativo e a fórmula de cortesia marcam o apelo direto.', '“Publique” ordena ou solicita a ação nessa construção.'])),
    caso('Possibilidade ou autorização?', 'Passar da apuração para o regulamento', [
      ['Sem confirmação da agenda,', 'Pelo regulamento da sala,'],
      'a equipe pode',
      ['estar na sala neste momento.', 'entrar na sala durante o intervalo.'],
    ],
    leitura('Marque a ressalva sobre o que se sabe e o núcleo verbal que expressa possibilidade.',
      'A frase expressa uma conjectura sobre onde a equipe está, com “pode” no indicativo.', [0, 1],
      ['A agenda sem confirmação delimita a informação disponível.', '“Pode” introduz uma possibilidade, sem conceder permissão.', 'O restante identifica a situação possível. A origem da leitura está na ressalva e no modal.']),
    leitura('Marque a fonte da autorização e o núcleo verbal que a expressa.',
      'O regulamento permite uma conduta. “Pode” continua no indicativo, com leitura deôntica.', [0, 1],
      ['“Pelo regulamento” identifica a norma que concede a autorização.', 'A mesma forma “pode” agora expressa permissão.', 'O intervalo delimita quando a permissão vale, sem ser a sua fonte.'])),
  ],
  r6: [
    caso('A jornada vista por dentro', 'Mostrar a atividade em andamento', [
      'Ontem,',
      ['a revisora trabalhou das 8h às 18h.', 'a revisora estava trabalhando'],
      ['Esse foi seu horário de trabalho.', 'quando o telefone tocou às 14h.'],
    ],
    leitura('Marque onde a jornada é apresentada como um todo, mesmo sendo longa.',
      'A jornada de dez horas aparece inteira e delimitada, com perspectiva perfectiva.', [1],
      ['“Ontem” situa o evento no passado, sem indicar como ele é visto.', '“Trabalhou das 8h às 18h” apresenta a jornada com limites, apesar da duração.', 'A frase resume o horário; a perspectiva vem da construção verbal com o intervalo.']),
    leitura('Marque a perífrase em andamento e o acontecimento que fornece o ponto de observação.',
      'O trabalho continua no passado. A perífrase o mostra em curso no momento do toque, sem explicitar seu fim.', [1, 2],
      ['“Ontem” continua localizando ambos os eventos.', '“Estava trabalhando” mostra a atividade em curso.', 'O toque das 14h localiza o momento dentro da atividade.'])),
    caso('A tarefa tem um ponto de chegada?', 'Mudar o predicado da tarefa', [
      'A técnica começou a',
      ['observar a sala', 'redigir a ata inteira'],
      'no fim da manhã.',
    ],
    leitura('Marque o predicado que descreve uma atividade sem ponto final inerente.',
      'Observar a sala pode continuar sem produzir um resultado que encerre a atividade.', [1],
      ['“Começou” informa o início, não o comportamento interno da atividade.', '“Observar a sala” não prevê uma meta que precise ser atingida para que a ação exista.', 'O horário situa o início, não cria um ponto final inerente.']),
    leitura('Marque o predicado que agora inclui um resultado a atingir.',
      'Redigir a ata inteira tem uma meta: terminar a ata. “Começou” não diz que ela foi alcançada.', [1],
      ['O início da tarefa continua explícito, sem afirmar seu término.', '“A ata inteira” dá à atividade de redigir um resultado delimitado.', 'O horário continua situando o começo da atividade.'])),
  ],
  r7: [
    caso('Quem abriu a janela?', 'Trocar o sujeito da mesma ação', [
      ['O zelador, por decisão própria,', 'Uma rajada de vento'],
      'abriu a janela.',
      'O corredor ficou mais frio.',
    ],
    leitura('Marque onde o texto identifica quem controla e pretende realizar a abertura.',
      'O zelador é sujeito e agente: o texto atribui a ele controle e intenção.', [0],
      ['“Por decisão própria” explicita o controle e a intenção do zelador.', '“Abriu” descreve a abertura; “a janela” é o que sofre a mudança.', 'O corredor mais frio é uma consequência da abertura.']),
    leitura('Marque o sujeito que agora provoca a abertura sem intenção.',
      'A rajada permanece na função de sujeito, com papel de causa.', [0],
      ['A rajada de vento provoca a abertura sem decidir fazê-la.', 'A janela continua sendo o elemento afetado pelo evento.', 'A consequência no corredor não é a causa da abertura.'])),
    caso('A perita participa de que forma?', 'Trocar a ação praticada com o laudo', [
      'A assessora',
      ['remeteu o laudo à perita', 'assinou o laudo diante da perita'],
      'no saguão.',
    ],
    leitura('Marque onde se encontra a destinatária do envio, prevista na construção com “remeter”.',
      'A perita é destinatária. A assessora envia e o laudo é o que se envia.', [1],
      ['A assessora realiza a ação, sem ser a destinatária.', '“À perita” identifica o destino humano da remessa.', 'O saguão é o local em que ocorre a ação.']),
    leitura('Marque onde a perita passa a ser uma presença circunstancial na assinatura.',
      '“Diante da perita” diz na presença de quem se assinou. Assinar não pressupõe uma destinatária.', [1],
      ['A assessora continua realizando a ação.', '“Diante da perita” informa uma circunstância da assinatura, sem realizar o papel de destinatário da remessa.', 'O saguão também é circunstancial, mas informa lugar, não na presença de quem.'])),
  ],
  r8: [
    caso('Quem aprovou o projeto?', 'Passar para a voz passiva', [
      ['A comissão', 'O projeto'],
      ['aprovou o projeto', 'foi aprovado'],
      'ontem.',
    ],
    leitura('Marque o agente e o trecho que identifica o que foi aprovado.',
      'A comissão pratica a ação. O projeto é o paciente, realizado como objeto direto.', [0, 1],
      ['“A comissão” é o sujeito da ativa e identifica quem aprova.', '“O projeto” é o objeto de “aprovou”, aquilo que foi aprovado.', '“Ontem” informa quando, sem identificar participantes.']),
    leitura('Marque o novo sujeito paciente e a forma verbal passiva que o apresenta.',
      'O projeto vira sujeito e permanece paciente. A frase reescrita deixa o agente sem identificar.', [0, 1],
      ['“O projeto” é agora sujeito, mas continua sendo o elemento afetado.', '“Foi aprovado” é a forma passiva; o trecho não diz quem aprovou.', 'A marca temporal se manteve e não revela o agente.'])),
    caso('A comissão avaliou ou foi avaliada?', 'Mudar a frase que esclarece a avaliação', [
      'A avaliação da comissão foi publicada.',
      ['A comissão avaliou os convênios.', 'A corregedoria avaliou a comissão.'],
      'O diário oficial registrou a publicação.',
    ],
    leitura('Marque a frase que permite ler “da comissão” como quem avaliou.',
      'A comissão é agente da avaliação dos convênios.', [1],
      ['A nominalização admite mais de uma leitura antes de aparecer o contexto.', '“A comissão avaliou” atribui explicitamente a ação à comissão.', 'O diário oficial é citado como registro da publicação, não como agente da avaliação.']),
    leitura('Marque a frase que agora permite ler “da comissão” como aquilo que foi avaliado.',
      'O trecho nominal continua igual. A comissão agora é paciente da avaliação feita pela corregedoria.', [1],
      ['“Da comissão” conserva a forma, que não determina por si só o papel.', '“A corregedoria avaliou a comissão” coloca a comissão como objeto da ação.', 'O registro de publicação não define os papéis de quem avaliou e de quem foi avaliado.'])),
  ],
};

export const LG2_TEXT_EXPERIMENTS = map.ramos.map(topic => ({
  id: topic.id,
  title: topic.t,
  cases: cases[topic.id.split('-').at(-1)].map((entry, index) => ({
    ...entry,
    source: { id: topic.f[index].id, title: topic.f[index].t, reference: topic.f[index].x.src },
  })),
}));

export function lg2Passage(experiment, version) {
  return experiment.parts.map((part, index) => ({
    index,
    text: typeof part === 'string' ? part : part[version === 'original' ? 0 : 1],
    changed: typeof part !== 'string',
  }));
}

export function reviewLg2Passage(experiment, version, selection) {
  const { marcas, motivos, sentido } = experiment[version];
  const parts = lg2Passage(experiment, version).map(part => {
    const expected = marcas.includes(part.index);
    const selected = selection.includes(part.index);
    return {
      ...part, expected, selected, reason: motivos[part.index],
      state: selected ? (expected ? 'correct' : 'extra') : (expected ? 'missing' : 'unselected'),
    };
  });
  return { sentido, parts, correct: parts.every(part => part.expected === part.selected) };
}
