// Situações autorais com base no texto consolidado do RCCN, arts. 22–52.
// Cada linha associa uma situação à providência e à sua justificativa, revelada ao conferir.
export const PL31_RCCN_SOURCE = 'https://legis.senado.leg.br/norma/561098/publicacao/36852069';

export const PL31_SECTION_SCENES = {
  'r1.1': [
    ['Na hora marcada e durante a sessão', [
      ['falta-na-abertura', 'O horário chegou, mas uma das Casas ainda não tem um sexto.', 'Aguardar a recomposição por até 30 minutos.', 'Arts. 28 e 29, § 1º. A presença mínima se mede em cada Casa. Se a falta persistir ao fim da espera, a sessão não se realiza.'],
      ['abertura', 'O mínimo foi alcançado nas duas Casas e a Presidência abriu a sessão.', 'O 1º Secretário lê o expediente.', 'Art. 30. A leitura do expediente é posterior à abertura e cabe ao 1º Secretário.'],
      ['queda-durante', 'Depois da abertura, uma das Casas ficou abaixo do mínimo.', 'Encerrar os trabalhos; a Presidência pode agir de ofício.', 'Art. 29, § 2º. Não se repete a tolerância de 30 minutos da abertura.'],
      ['votacao-andamento', 'Acabaram as quatro horas, com uma votação em curso.', 'Concluir a votação mesmo sem pedido de prorrogação.', 'Art. 22, parágrafo único. A votação já iniciada prossegue até o fim.'],
      ['pedido-prazo', 'Com matéria ainda por tratar e sem votação em curso, uma congressista pede mais tempo.', 'Ouvir o Plenário; a prorrogação, se concedida, será por prazo fixo.', 'Art. 23. Um congressista pode requerer a prorrogação; também cabe proposta da Presidência. O pedido não passa por discussão ou encaminhamento.'],
    ]],
    ['Ordem, acesso e registros', [
      ['suspensao', 'A Presidência precisa de uma pausa por conveniência da ordem.', 'Suspender a sessão.', 'Art. 24. A suspensão nesse caso não se confunde com levantar a sessão por falecimento.'],
      ['falecimento', 'Chega notícia do falecimento de um congressista.', 'A sessão pode ser levantada a qualquer momento.', 'Art. 25. A hipótese também se aplica ao falecimento de Chefe de um dos Poderes da República.'],
      ['imprensa', 'Uma jornalista credenciada quer acompanhar os trabalhos no recinto.', 'Admiti-la na bancada reservada à imprensa.', 'Art. 26. O acesso da imprensa credenciada é na bancada correspondente.'],
      ['proposta-reservada', 'Um líder propõe sessão secreta, com finalidade expressa na proposta e data prefixada.', 'Apreciar a proposta em segredo, sem divulgar sua finalidade.', 'Art. 27 e §§ 1º–2º. A decisão é do Plenário; a finalidade consta da proposta, mas não é divulgada.'],
      ['ata-reservada', 'É necessário preparar e aprovar a ata de uma sessão secreta.', 'O 2º Secretário lavra a ata para apreciação antes de levantar a sessão, com qualquer número.', 'Art. 27, § 5º. Após assinaturas e lacre, a ata vai ao arquivo. A regra ordinária da ata é outra (art. 30).'],
      ['oradores', 'Um orador inscrito quer falar no período destinado às inscrições iniciais.', 'Conceder até cinco minutos improrrogáveis dentro da primeira meia hora.', 'Art. 31. O prazo não é o de vinte minutos previsto para a discussão de matéria.'],
    ]],
  ],
  'r1.2': [
    ['Da circulação da pauta à abertura', [
      ['circulacao', 'A equipe vai distribuir os avulsos eletrônicos da pauta.', 'Distribuir com pelo menos 24 horas de antecedência.', 'Art. 33. A antecedência mínima é de 24 horas.'],
      ['expediente', 'O expediente acabou.', 'Passar à Ordem do Dia.', 'Art. 32. A transição ocorre ao fim do expediente.'],
      ['ordem-pauta', 'A equipe monta a pauta sem inversão autorizada.', 'Colocar as proposições em votação antes das que estão em discussão.', 'Art. 34. A precedência é do que já chegou à votação.'],
      ['inversao', 'Um líder pede que a pauta seja invertida.', 'Submeter a inversão ao Plenário.', 'Art. 34, parágrafo único. O requerimento é admissível, mas não inverte a ordem por si só.'],
    ]],
    ['Quórum de deliberação na pauta', [
      ['sem-votos', 'Falta número para votar o projeto da pauta, mas há quórum para manter a sessão e outra matéria em discussão.', 'Passar a essa matéria em discussão.', 'Art. 35, caput. A falta de número para deliberar não impõe parar os trabalhos imediatamente.'],
      ['discussao-esgotada', 'A discussão acabou e ainda não há número para deliberar; o mínimo da sessão está mantido.', 'A Presidência pode suspender por até 30 minutos ou dar a palavra a um congressista.', 'Art. 35, § 1º. Essas opções surgem depois de esgotada a discussão, se persistir a falta para deliberar.'],
      ['retomada', 'O número para deliberar volta com um orador ainda na tribuna.', 'Interromper o orador e voltar à matéria em votação.', 'Art. 35, § 2º. A recomposição do quórum faz retomar a votação.'],
      ['queda-minimo', 'Não só falta número para votar: uma Casa caiu abaixo do mínimo para manter a sessão.', 'Encerrar os trabalhos, em vez de avançar a pauta.', 'Art. 35, § 1º, ressalva o art. 29, § 2º. Não confunda quórum de deliberação com o mínimo da sessão.'],
    ]],
  ],
  'r1.3': [
    ['Discussão, preliminar e adiamento', [
      ['turno', 'Sem preliminar, estão prontos o projeto principal, duas emendas e uma subemenda.', 'Discutir em conjunto e apreciar em um único turno.', 'Arts. 36 e 37. A presença de emendas e subemendas não cria novo turno nem discussões separadas.'],
      ['preliminar', 'A Comissão Mista arguiu a inconstitucionalidade da proposição.', 'Discutir e votar a preliminar antes de apreciar a matéria.', 'Art. 37, parágrafo único. A preliminar suscitada pela Comissão Mista precede a apreciação.'],
      ['inscritos', 'Ainda há inscritos para discutir o mérito.', 'Respeitar a ordem de inscrição, até 20 minutos, de preferência alternando posições.', 'Art. 38. A preferência pela alternância não substitui a ordem de inscrição.'],
      ['encerramento', 'Após falarem quatro senadores e seis deputados, um líder quer encerrar a discussão.', 'Pode requerer por escrito; antes de votar o pedido, o relator pode falar por até 20 minutos.', 'Art. 39, §§ 1º–2º. Já se atingiu o mínimo de oradores de cada Casa.'],
      ['adiar', 'Um líder pede mais 36 horas para votar, sem pôr em risco o prazo constitucional.', 'O adiamento da votação cabe nessas condições, sem adiar a discussão.', 'Art. 40. Só a votação admite esse pedido, por até 48 horas e com preservação do prazo constitucional.'],
    ]],
    ['Requerimentos e apuração por Casa', [
      ['requerimento', 'Uma proposição da pauta acabou de ser anunciada e há requerimento a seu respeito que segue a regra geral.', 'Apresentar logo após o anúncio, sem discussão, com encaminhamento por até dois membros de cada Casa.', 'Art. 41. O encaminhamento dura até cinco minutos por orador, com preferência por um favorável e um contrário em cada Casa.'],
      ['retirada', 'O próprio autor pede para retirar a proposição com a votação já iniciada.', 'Submeter a retirada ao Plenário.', 'Art. 42. Fora dessa hipótese cabe despacho da Presidência; o início da votação transfere a decisão ao Plenário.'],
      ['veto-senado', 'É um projeto de lei vetado de iniciativa de senadores.', 'Começar a votação pelo Senado e apurar cada Casa separadamente.', 'Art. 43, caput e § 2º. Essa é a exceção à regra de começar pela Câmara.'],
      ['casas-divergem', 'A Câmara aprova uma matéria e o Senado a rejeita.', 'Reconhecer a rejeição, sem somar os votos das duas Casas.', 'Art. 43, § 1º. Uma Casa contrária basta para a rejeição.'],
    ]],
  ],
  'r1.4': [
    ['Simbólico, nominal, secreto e impedimento', [
      ['regra', 'A deliberação não tem quórum especial nem mudança de processo autorizada.', 'Usar o simbólico: favoráveis sentados, contrários de pé.', 'Arts. 44 e 45. O processo simbólico é a regra. O pronunciamento do líder representa os liderados presentes, admitida declaração de voto.'],
      ['quorum-especial', 'A votação requer quórum especial e não trata de veto.', 'Usar a votação nominal pelo painel eletrônico.', 'Art. 46. Para vetos, o dispositivo prevê cédula com apuração eletrônica em vez dessa modalidade de registro.'],
      ['secreta-cabivel', 'O processo secreto é cabível e chegou a hora da coleta.', 'Usar cabina e sobrecarta opaca; na apuração, a Mesa conta com um escrutinador de cada Casa.', 'Art. 47. A Mesa conduz a apuração e o resultado é anunciado pela Presidência.'],
      ['impedimento', 'Uma congressista presente comunica à Mesa interesse pessoal na matéria.', 'Ela pode deixar de votar, mas seu comparecimento continua no quórum.', 'Art. 48. O impedimento afasta o voto, não a presença no cômputo.'],
    ]],
    ['Mudança de processo e verificação', [
      ['pedido-mudanca', 'Antes da votação, um sexto dos senadores requer mudança do processo simbólico.', 'A mudança por essa via depende de deliberação do Plenário.', 'Art. 44, parágrafo único. Não é o rito de verificar resultado já proclamado.'],
      ['verificar', 'Cinco senadores pedem verificação depois de proclamado o resultado simbólico da Casa e não pedem votação nominal.', 'Fazer a contagem de favoráveis e contrários por bancada.', 'Art. 45, §§ 1º–2º. Também podem pedir líder ou vinte deputados.'],
      ['nominal-imediata', 'O líder pede verificação do resultado proclamado e inclui pedido de votação nominal imediata.', 'Passar à votação nominal imediata.', 'Art. 45, § 2º, e art. 46. O pedido expresso substitui a contagem por bancada.'],
      ['novo-pedido', 'A verificação constatou número legal, e chega outro pedido 20 minutos depois.', 'Não repetir a verificação antes de uma hora.', 'Art. 45, § 3º. O intervalo se aplica quando a primeira verificação apurou número legal.'],
    ]],
  ],
  'r1.5': [
    ['Do fim da discussão aos destaques', [
      ['encaminhar', 'Encerrou-se a discussão e os parlamentares querem encaminhar o voto.', 'Passar imediatamente à votação; podem encaminhar quatro senadores e quatro deputados, até cinco minutos cada.', 'Art. 49, caput. A regra geral de requerimentos do art. 41 tem outro limite de oradores.'],
      ['projeto', 'Não há substitutivo com preferência, nem destaques ao projeto.', 'Votar primeiro o projeto.', 'Art. 49, §§ 1º e 4º. A precedência do projeto é a regra, sujeita às ressalvas regimentais.'],
      ['blocos', 'Chega a vez das emendas, nenhuma com subemenda ou destacada.', 'Agrupar as de parecer favorável e as de parecer contrário; as da Comissão entram entre as favoráveis.', 'Art. 49, §§ 2º–3º. Há disciplina distinta para as destacadas e para as que tenham subemendas.'],
      ['ordem-destaques', 'Há uma emenda supressiva, uma substitutiva, uma modificativa e uma aditiva, todas destacadas.', 'Votar na ordem: supressiva, substitutiva, modificativa e aditiva.', 'Art. 49, § 2º. A aditiva vem por último entre os destaques.'],
    ]],
    ['Preferência, substitutivo e subemendas', [
      ['preferencia', 'O substitutivo tem parecer favorável da Comissão, sem deliberação em contrário.', 'Dar preferência ao substitutivo sobre o projeto.', 'Art. 49, § 4º. A mesma preferência vale se o substitutivo for de autoria da Comissão.'],
      ['substitutivo-aprovado', 'O substitutivo foi aprovado e não houve destaque na forma regimental.', 'Considerar prejudicados o projeto e as emendas.', 'Art. 49, § 6º, ressalvado o § 5º. Se houve destaque permitido pelo § 5º, não se ignora a ressalva.'],
      ['subemenda', 'Uma emenda tem subemenda supressiva; não houve decisão em contrário quanto à votação individual.', 'Votar a subemenda antes da emenda, examinando a emenda individualmente.', 'Art. 49, § 3º. Tanto a subemenda supressiva quanto a substitutiva vêm antes da emenda correspondente.'],
      ['pedido-destaque', 'Antes do anúncio da votação, um líder apresenta requerimento de destaque.', 'Admitir o requerimento sem discussão nem encaminhamento.', 'Art. 50. O prazo vai até o anúncio da votação, e a autoria é privativa de líder.'],
      ['destaque-parte', 'O projeto, e não o substitutivo, tem preferência de votação.', 'É possível destacar parte do substitutivo para incluir no projeto.', 'Art. 49, § 5º. Se o substitutivo tiver a preferência, podem ser destacadas partes do projeto ou emendas.'],
    ]],
  ],
  'r1.6': [
    ['Da aprovação à redação final', [
      ['retorno', 'O projeto foi aprovado com emendas e a redação final precisa ser elaborada.', 'Devolver à Comissão Mista, interrompendo a sessão; pode-se conceder até 24 horas.', 'Art. 51. A interrupção dura o tempo necessário; as 24 horas são prazo máximo que pode ser concedido, não prazo automático.'],
      ['mesa', 'A Comissão Mista entrega o texto final à Mesa.', 'Ler a redação e submetê-la de imediato à discussão e à votação.', 'Art. 51, § 1º. O texto não segue diretamente da Comissão para sanção.'],
      ['dispensar', 'Um substitutivo integral foi aprovado e o texto pode ser aceito em definitivo.', 'Dispensar a redação final.', 'Art. 51, § 2º. O requisito de aptidão também vale para o projeto aprovado sem emendas.'],
      ['autografos', 'Está aprovado em definitivo um projeto sujeito à sanção.', 'Enviar os autógrafos ao Presidente da República.', 'Art. 52, caput. Esse é o encaminhamento para sanção, diferente de promulgação pelo Congresso.'],
    ]],
    ['Aptidão do texto e destino da matéria', [
      ['apto', 'O projeto foi aprovado sem emendas e o Plenário considera o texto apto à aceitação definitiva.', 'Não é preciso devolver só para lavrar a redação final.', 'Art. 51, § 2º. A dispensa exige aprovação sem emendas ou por substitutivo integral e texto em condições de aceitação.'],
      ['nao-apto', 'O projeto foi aprovado sem emendas, mas o texto não está em condições de aceitação definitiva.', 'A ausência de emendas não basta: encaminhar para redação final.', 'Art. 51, caput e § 2º. Falta a condição de aptidão do texto.'],
      ['projeto-sancao', 'O texto definitivo pertence a projeto que exige sanção.', 'Remeter em autógrafos à Presidência da República para sanção.', 'Art. 52, caput. A sanção é o destino desse tipo de projeto.'],
      ['competencia-exclusiva', 'O texto definitivo cuida de matéria da competência exclusiva do Congresso.', 'Cabe ao Presidente do Senado promulgá-lo, sem remessa para sanção.', 'Art. 52, parágrafo único. A autoridade e o ato final mudam em relação ao projeto sujeito a sanção.'],
    ]],
  ],
};
