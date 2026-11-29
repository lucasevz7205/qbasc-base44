import map from '../../src/data/kits/ti/ti-6/mapa.json' with { type: 'json' };
import { validPuzzle } from '../../src/lib/nexo/association-puzzle.js';

const lgpd = { title: 'LGPD · Lei nº 13.709/2018', url: 'https://www.planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709compilado.htm' };
const lai = { title: 'LAI · Lei nº 12.527/2011', url: 'https://www.planalto.gov.br/ccivil_03/_ato2011-2014/2011/lei/l12527.htm' };
const stf = { title: 'STF · ARE 652777 (Tema 483)', url: 'https://portal.stf.jus.br/jurisprudenciarepercussao/verandamentoprocesso.asp?classeprocesso=are&incidente=4121428&numeroprocesso=652777&numerotema=483' };
const posic = { title: 'Câmara · Ato da Mesa nº 231/2025 (POSIC)', url: 'https://www2.camara.leg.br/legin/int/atomes/2025/atodamesa-231-22-dezembro-2025-798555-publicacaooriginal-177554-cd-mesa.html' };
const portaria = { title: 'Câmara · Portaria DG nº 227/2025 (governança de IA)', url: 'https://www2.camara.leg.br/legin/int/portar/2025/portaria-227-23-dezembro-2025-798596-publicacaooriginal-177616-cd-dg.html' };
const regime = { title: 'Lei nº 8.112/1990 · regime disciplinar', url: 'https://www.planalto.gov.br/ccivil_03/leis/l8112compilado.htm' };

// Casos fictícios. Gabaritos de encaixe escritos para estes cenários; não são os itens
// provisórios do banco. [sufixo do ramo, posição, peça, explicação pós-conferência].
const lessons = {
  r1: {
    references: [lgpd],
    explore: [
      ['Base e finalidade pública', 'No recorte de execução de política pública, identifique o fundamento aplicável e os deveres de transparência e indicação de encarregado (arts. 7º, III, e 23).'],
      ['Necessidade e anonimização', 'Colete somente o necessário. Antes de divulgar uma base, considere se alguém pode voltar a identificar as pessoas por meios razoáveis (arts. 6º, III, e 12).'],
    ],
    rounds: [
      {
        id: 'agendamento', label: 'Formulário de agendamento',
        context: 'Uma autarquia executa política pública prevista em lei. Vai inscrever famílias em atendimento, mas só precisa de um identificador e um contato. O protótipo também exige estado civil sem relação com o atendimento. Um relatório trimestral sairá em totais agregados, sem identificação por meios razoáveis.',
        rows: [
          ['r1.1', 'Fundamento para registrar a inscrição', 'Tratar os dados necessários à execução da política, sem condicionar a inscrição a um aceite genérico.', 'O fundamento deste cenário é a execução da política prevista em lei. Isso não elimina os demais deveres do órgão.'],
          ['r1.2', 'Limite dos campos do formulário', 'Retirar o estado civil e preservar apenas o identificador e o contato necessários.', 'A necessidade limita a coleta à finalidade. A existência de hipótese legal não torna qualquer campo pertinente.'],
          ['r1.2', 'Limite para publicar o acompanhamento', 'Divulgar totais sem nomes e sem recortes que permitam individualização por meios razoáveis.', 'Anonimização exige avaliar possibilidade de identificação, não apenas apagar um campo que contém o nome.'],
        ],
        conclusion: ['Prosseguir com o formulário reduzido; informar finalidade e procedimento do tratamento, indicar o encarregado e publicar só os totais descritos.', 'A base para prestar o serviço, a minimização e a saída anonimizada atuam em pontos distintos. O órgão ainda tem os deveres de transparência e indicação de encarregado.'],
        extra: ['Reduzir os campos e publicar os totais, mas substituir a indicação de encarregado por uma caixa de aceite obrigatória.', 'A caixa de aceite não substitui a indicação de encarregado nem cria a hipótese de tratamento que o cenário já descreveu.'],
      },
      {
        id: 'inspecoes', label: 'Registros da fiscalização',
        context: 'Uma repartição vai registrar visitas de fiscalização no exercício de uma competência legal, com fundamento aplicável em lei. Os telefones particulares de familiares não têm utilidade. Na versão pública, a equipe pretende trocar nome por código, mas manter um arquivo de correspondência fácil de consultar.',
        rows: [
          ['r1.1', 'Ato anterior à operação', 'Documentar a finalidade pública e a hipótese legal pertinente, explicitando como a operação será informada.', 'O exercício de uma competência legal não libera qualquer uso. A operação precisa estar ligada à finalidade e ao fundamento que a justificam.'],
          ['r1.2', 'Mudança no registro interno', 'Excluir os telefones de familiares, mantendo apenas os dados necessários à fiscalização.', 'O cenário não demonstra necessidade dos telefones. Sua coleta adicional é incompatível com a limitação ao mínimo.'],
          ['r1.2', 'Diagnóstico da base proposta para divulgação', 'O código não impede a reidentificação por meios razoáveis se a correspondência permanece facilmente consultável.', 'Trocar nome por código não prova anonimização. A ligação com a pessoa continua possível no cenário.'],
        ],
        conclusion: ['Registrar o que a fiscalização precisa, dar transparência à operação e não liberar como anônima a versão com códigos reversíveis.', 'O fundamento autoriza a operação delimitada, não a exposição de pessoas. A existência da tabela de correspondência muda a decisão sobre a saída pública.'],
        extra: ['Restringir os telefones de familiares a um perfil interno, conservar a coleta e publicar a versão codificada como anônima.', 'Controle de acesso não torna necessária a coleta de um campo inútil; a possibilidade de reidentificação impede tratar a versão como anônima.'],
      },
    ],
  },
  r2: {
    references: [lgpd],
    explore: [
      ['Categorias do art. 5º, II', 'Examine o tipo de informação: origem racial ou étnica, convicção religiosa, opinião política, certas filiações, saúde, vida sexual, dado genético ou biométrico.'],
      ['Vínculo com pessoa natural', 'Um relatório pode tratar de saúde sem conter dado pessoal sensível, se os dados forem de fato anônimos. Já um dado sobre pessoa identificada ou identificável exige examinar seu conteúdo.'],
    ],
    rounds: [
      {
        id: 'identificacao', label: 'Cadastro e biometria',
        context: 'O cadastro de uma repartição tem nome e telefone de contato. Uma segunda base registra um molde de impressão digital associado a uma matrícula identificável. A estatística mensal informa apenas o total de cadastros, sem permitir reidentificação.',
        rows: [
          ['r2.1', 'Registro nominativo de contato', 'Dado pessoal comum neste contexto: identifica a pessoa, mas os campos não integram a lista de categorias sensíveis.', 'A identificação faz o contato ser dado pessoal. Não basta para torná-lo sensível.'],
          ['r2.1', 'Molde da impressão digital', 'Dado biométrico ligado a uma pessoa natural identificável: integra a categoria sensível.', 'O tipo de dado consta do art. 5º, II, e a matrícula mantém o vínculo com a pessoa.'],
          ['r2.2', 'Estatística de volume mensal', 'Indicador sem vínculo pessoal recuperável por meios razoáveis neste cenário.', 'O total não descreve um indivíduo e o cenário exclui a possibilidade razoável de reidentificação.'],
        ],
        conclusion: ['Aplicar o regime de dados pessoais ao contato, o regime correspondente ao dado sensível à biometria e tratar separadamente a estatística anônima.', 'Tipo da informação e vínculo com uma pessoa são dois eixos. Estar no mesmo sistema não iguala a categoria dos três registros.'],
        extra: ['Tratar contato e molde como dados pessoais comuns porque a impressão não contém o nome completo, e deixar a série agregada separada.', 'O nome completo não é requisito: a matrícula identificável conserva o vínculo do molde biométrico com a pessoa.'],
      },
      {
        id: 'recorte', label: 'Pesquisa de condições de trabalho',
        context: 'Uma pesquisa tem três produtos: lista de e-mails funcionais nominativos; registro individual de filiação sindical com um código cuja chave o órgão mantém; e totais de respostas sobre saúde, realmente anônimos conforme o cenário.',
        rows: [
          ['r2.1', 'Lista de endereços de contato', 'Informação pessoal sem categoria sensível indicada: o e-mail identifica, mas não revela, por si, atributo do art. 5º, II.', 'A classificação não depende de o e-mail ser do trabalho. Neste caso é pessoal, mas a lista não revela atributo sensível.'],
          ['r2.1', 'Registros parametrizados pela chave do órgão', 'Informação sensível: filiação sindical vinculada a pessoas identificáveis.', 'A lei inclui filiação sindical. O código reversível não desfaz a ligação com as pessoas.'],
          ['r2.2', 'Totais de saúde sem identificação razoável possível', 'Informação estatística anônima: o tema é saúde, mas o resultado não está vinculado a pessoa natural.', 'Tratar de saúde em nível agregado não basta para transformar o total em dado pessoal sensível quando a identificação foi realmente afastada.'],
        ],
        conclusion: ['Distinguir contato pessoal, filiação sensível codificada e estatística de saúde anônima antes de definir o acesso a cada produto.', 'A categoria “sensível” combina conteúdo listado e vínculo pessoal. A distinção encurta o caminho entre classificação e acesso.'],
        extra: ['Proteger a chave do órgão e classificar como sensível na mesma medida todo produto que mencione filiação ou saúde, mesmo o total anônimo.', 'Proteger a chave é apropriado, mas o assunto não basta sem o vínculo com pessoa natural.'],
      },
    ],
  },
  r3: {
    references: [lai, lgpd, stf],
    explore: [
      ['Publicidade e parcela protegida', 'A publicidade é a regra; se parte do documento estiver protegida, preserve o acesso à parcela pública (LAI, arts. 3º e 7º, § 2º).'],
      ['Dois fundamentos distintos', 'A LAI separa os graus e prazos da classificação do acesso restrito a informações pessoais sobre intimidade, vida privada, honra e imagem (arts. 24 e 31).'],
      ['Remuneração no portal oficial', 'O ARE 652777 reconhece a legitimidade de divulgar nome e remuneração funcional. Não é autorização geral para publicar dados privados sem relação com o cargo.'],
    ],
    rounds: [
      {
        id: 'folha', label: 'Portal de remuneração',
        context: 'Uma unidade deve decidir sobre dados no portal oficial: nomes e valores de remuneração funcional; laudos de saúde com conteúdo íntimo anexados ao processo; e documento que, em outro procedimento válido, recebeu classificação de informação secreta.',
        rows: [
          ['r3.1', 'Dados funcionais de remuneração', 'Divulgação nominal no portal oficial é legítima nos termos do ARE 652777.', 'Nome, vencimentos e vantagens funcionais são o recorte do precedente. Não se deduz daí liberação de laudos médicos.'],
          ['r3.2', 'Laudos de saúde com conteúdo íntimo', 'Restringir o acesso nos termos do art. 31; o limite de até 100 anos não exige classificação em grau de sigilo.', 'Informação pessoal sobre intimidade tem regime próprio, independentemente de grau de classificação administrativa.'],
          ['r3.2', 'Documento classificado como secreto', 'Aplicar o prazo máximo legal de 15 anos a partir da produção, conforme o art. 24.', 'Quinze anos corresponde a secreto; 25 é ultrassecreto e 5 é reservado. Não é o mesmo regime dos dados íntimos.'],
        ],
        conclusion: ['Manter a transparência dos dados funcionais e tratar separadamente a parte íntima e a informação classificada, cada qual sob seu fundamento.', 'LGPD e LAI não se anulam. Publicidade, restrição pessoal e classificação precisam ser aplicadas de acordo com o conteúdo e o regime de cada informação.'],
        extra: ['Divulgar a tabela funcional e submeter laudos íntimos e documentos secretos ao mesmo prazo de 15 anos.', 'O prazo da classificação secreta não se estende a laudo íntimo, que pode ter acesso restrito pelo art. 31 sem classificação.'],
      },
      {
        id: 'pedido', label: 'Pedido de acesso a documentos',
        context: 'Um pedido de acesso alcança um relatório administrativo não classificado com dados públicos e relatos de vida privada, um estudo corretamente classificado como reservado e um memorando corretamente classificado como ultrassecreto. Não há neste caso regra especial de prorrogação ou término antecipado.',
        rows: [
          ['r3.1', 'Resposta para o relatório misto', 'Oferecer a parcela pública do relatório preservando os relatos privados protegidos.', 'A proteção parcial não autoriza negar o que pode ser separado e divulgado. O art. 7º, § 2º, prevê acesso à parte pública.'],
          ['r3.2', 'Prazo máximo do estudo', 'Cinco anos contados da produção para a informação reservada.', 'Reservado é o menor grau da classificação: cinco anos no art. 24.'],
          ['r3.2', 'Prazo máximo inicial do memorando', 'Vinte e cinco anos contados da produção para a informação ultrassecreta.', 'Ultrassecreto tem prazo máximo inicial de 25 anos. Não confundir com os 100 anos da restrição de acesso à informação íntima.'],
        ],
        conclusion: ['Entregar a parte pública e motivar separadamente as restrições pessoais e por classificação, com o fundamento e o prazo aplicáveis.', 'O mapa não pede escolher entre abrir ou fechar tudo. Ele pede separar regimes e explicar por que cada parcela recebe determinado tratamento.'],
        extra: ['Entregar a parte pública; para uniformizar a resposta, aplicar 25 anos ao reservado e ao ultrassecreto.', 'A entrega parcial é adequada, mas a uniformização apaga a diferença entre os prazos de classificação.'],
      },
    ],
  },
  r4: {
    references: [posic, portaria],
    explore: [
      ['POSIC da Câmara', 'Confidencialidade, integridade, disponibilidade e autenticidade são atributos protegidos. A responsabilidade é compartilhada; o CGSIC delibera sobre segurança da informação e cibernética.'],
      ['Governança de IA', 'A Ditec avalia riscos antes da implantação e submete ao CETIA; esse colegiado emite parecer de risco. Quem usa IA generativa deve revisar o conteúdo e responde pelo documento que cria ou publica.'],
      ['Dados pessoais em nuvem pública', 'Quando o tratamento for estritamente necessário, fundamente-o formalmente. A anonimização não dispensa a autorização prévia e expressa do Gestor de Dados e do Encarregado para submissão a IA em nuvem pública (arts. 7º e 8º).'],
      ['Dados com restrição de acesso', 'A IA em nuvem pública é vedada. Para usar IA em nuvem privada ou infraestrutura própria da Câmara, é necessária autorização prévia e expressa do Gestor responsável (arts. 18 e 19). Se também houver dados pessoais, observe as regras de privacidade aplicáveis.'],
      ['Vedações', 'Entre as vedações da Portaria DG nº 227/2025 está o uso e desenvolvimento de sistemas que gerem resultados discriminatórios ilícitos ou abusivos, nos termos do art. 15. Não é um problema resolvido por carimbar o conteúdo “gerado por IA”.'],
    ],
    rounds: [
      {
        id: 'parecer', label: 'Resumo de reunião com IA',
        context: 'Uma unidade da Câmara planeja testar IA para resumir registros de reuniões. A minuta está disponível, mas não há confiança em sua autoria e um trecho foi alterado indevidamente. A Ditec concluiu a avaliação inicial de riscos. A equipe pretende submeter a uma IA em nuvem pública uma base de dados pessoais já anonimizada, sem pedir autorização. A base não é de acesso restrito.',
        rows: [
          ['r4.1', 'Atributos em questão na origem e na alteração da minuta', 'Verificar autoria (autenticidade) e alteração indevida (integridade).', 'O arquivo está disponível. A dúvida sobre origem diz respeito à autenticidade; o trecho alterado indevidamente, à integridade.'],
          ['r4.2', 'Etapa de apreciação do relatório de risco', 'Submeter ao CETIA para análise e emissão de parecer de risco.', 'A Portaria diferencia a avaliação inicial feita pela Ditec e a análise do relatório e o parecer do CETIA.'],
          ['r4.2', 'Antes de submeter a base anonimizada', 'Não enviar sem autorização prévia e expressa tanto do Gestor de Dados quanto do Encarregado.', 'Pelo art. 8º, anonimizar não elimina a exigência de autorização de ambos. O parecer do CETIA sobre riscos não substitui essas autorizações.'],
        ],
        conclusion: ['Conferir origem e integridade, encaminhar a avaliação ao CETIA e aguardar as duas autorizações antes de submeter a base anonimizada.', 'A verificação do registro, o parecer de risco e o controle sobre o envio da base têm finalidades diferentes; nenhum deles substitui os demais.'],
        extra: ['Conferir origem e integridade e consultar o CETIA, mas enviar a base sem as duas autorizações porque ela foi anonimizada.', 'Anonimizar reduz o risco, mas não torna dispensáveis as autorizações exigidas pelo art. 8º.'],
      },
      {
        id: 'triagem', label: 'Apoio digital no atendimento',
        context: 'Um protótipo de atendimento da Câmara desprioriza pessoas em função de crença religiosa. O serviço fica inacessível aos atendentes autorizados no horário de trabalho e, em outro canal, um relatório restrito apareceu para destinatários sem autorização. A equipe propõe enviar esse relatório, protegido por sigilo legal e sem dados pessoais, a uma IA em nuvem pública.',
        rows: [
          ['r4.1', 'Atributos afetados pela interrupção e pela exposição do relatório', 'Restabelecer a disponibilidade aos atendentes e proteger a confidencialidade do relatório.', 'As pessoas autorizadas devem ter acesso quando precisam, e as não autorizadas não devem poder ler a informação restrita. Os dois problemas não se contradizem.'],
          ['r4.2', 'Limite para o modelo de triagem', 'Não usar o sistema com finalidade discriminatória; encaminhar a avaliação de risco e o redesenho pelos fluxos competentes.', 'O art. 15 veda usos discriminatórios no recorte descrito. Antecipar revisão não legitima o viés como regra de triagem.'],
          ['r4.2', 'Ambiente para tratar o relatório restrito com IA', 'Não usar nuvem pública. Em nuvem privada ou infraestrutura da Câmara, exigir autorização prévia e expressa do Gestor responsável.', 'Os arts. 18 e 19 separam a vedação na nuvem pública da autorização exigida nos ambientes permitidos. A dupla autorização para dados pessoais não derruba a vedação de nuvem pública no caso de dados restritos.'],
        ],
        conclusion: ['Restabelecer o acesso autorizado, conter a exposição, bloquear a regra discriminatória e impedir o envio do relatório à nuvem pública.', 'Continuidade do serviço, confidencialidade, não discriminação e escolha do ambiente são controles distintos.'],
        extra: ['Corrigir o acesso e bloquear a triagem por crença, mas permitir o envio do relatório restrito à nuvem pública com aval do Gestor e do Encarregado.', 'O art. 19 proíbe essa operação em nuvem pública; nem a autorização conjunta do art. 8º a permite.'],
      },
    ],
  },
  r5: {
    references: [regime, portaria],
    explore: [
      ['Dever funcional', 'O art. 116, VIII, estabelece o dever de guardar sigilo sobre assunto da repartição.'],
      ['Proibição funcional', 'O art. 117, XVI, proíbe usar pessoal ou recursos materiais da repartição em atividades particulares; o art. 132, XIII, prevê demissão por transgressão desse grupo de proibições.'],
      ['Revelação de segredo', 'O art. 132, IX, tem hipótese própria: revelar segredo de que se tomou conhecimento em razão do cargo. Não aplique pena sem apuração dos fatos.'],
      ['Uso de IA', 'Na Câmara, pelo art. 14 da Portaria DG nº 227/2025, quem usa IA generativa precisa revisar o resultado antes de usar ou publicar e continua responsável pelos documentos que criar ou publicar.'],
    ],
    rounds: [
      {
        id: 'minuta', label: 'Minuta e atividade particular',
        context: 'Uma servidora federal da Câmara recebe pedido de inserir assunto sigiloso da repartição em ambiente externo não autorizado; ainda não há prova de divulgação. Em fato separado, outro servidor usa a estrutura da repartição para atender clientes particulares. Há também uma minuta institucional gerada com IA ainda não revista.',
        rows: [
          ['r5.1', 'Conduta diante do pedido ainda não executado', 'Recusar o compartilhamento e preservar o sigilo funcional.', 'O art. 116, VIII, orienta a conduta. O cenário não demonstra revelação consumada de segredo, que tem hipótese própria de apuração.'],
          ['r5.1', 'Enquadramento do uso da estrutura em favor de clientes', 'Identificar possível violação da proibição de uso particular de recursos da repartição e apurar os fatos.', 'O art. 117, XVI, trata do desvio para atividade particular. Eventual sanção depende da apuração; não se confunde com o dever de sigilo.'],
          ['r5.2', 'Etapa antes de utilizar a minuta institucional', 'Conferir o conteúdo e assumir a responsabilidade sobre o documento final, sem delegá-la ao assistente.', 'Na Câmara, o art. 14 da portaria exige revisão antes do uso, não apenas antes de publicar.'],
        ],
        conclusion: ['Preservar a informação e manter a minuta em revisão; separar a apuração do possível desvio de recursos da hipótese de revelação de segredo.', 'Revisão editorial, dever de sigilo e proibição de uso privado incidem sobre fatos diferentes, embora estejam no mesmo contexto digital.'],
        extra: ['Revisar a minuta, mas tratar o pedido de envio, por si só, como revelação consumada de segredo e aplicar imediatamente a demissão.', 'O pedido ainda não demonstra revelação, e não autoriza sancionar sem apuração dos fatos e observância do processo.'],
      },
      {
        id: 'envio', label: 'Divulgação indevida e revisão',
        context: 'Na Câmara, a apuração encontrou um envio externo não autorizado de segredo a que um servidor teve acesso em razão do cargo. Outro fato relata uso de pessoal da repartição em um negócio particular. Um terceiro servidor preparou uma nota de resposta institucional com auxílio de IA.',
        rows: [
          ['r5.1', 'Hipótese específica do envio, se comprovado no processo', 'Examinar a revelação de segredo obtido em razão do cargo, hipótese própria do art. 132, IX.', 'Não é somente um risco hipotético nem uso pessoal de recurso. O cenário descreve divulgação de segredo funcional; a aplicação da penalidade exige apuração.'],
          ['r5.1', 'Hipótese distinta relacionada ao negócio particular', 'Examinar a proibição de usar pessoal ou recursos materiais da repartição em atividade particular.', 'O fundamento é o art. 117, XVI. O art. 132, XIII, pode incidir sobre sua transgressão; não é preciso enquadrar o fato como revelação de segredo.'],
          ['r5.2', 'Responsabilidade pela nota de resposta', 'Revisar conteúdo e referências antes de usar ou publicar; a autoria responsável não passa para a ferramenta.', 'O uso de IA generativa não elimina a responsabilidade de quem cria e publica o documento.'],
        ],
        conclusion: ['Encaminhar os fatos às instâncias de apuração com enquadramentos distintos e reter a nota até concluir sua revisão.', 'Os dois fatos podem ter gravidade disciplinar sem ter o mesmo fundamento. A nota produzida com apoio de IA exige uma providência editorial separada.'],
        extra: ['Apurar ambos os fatos sob o art. 132, IX, e revisar a nota antes de publicar.', 'É correto revisar a nota, mas uso de pessoal em negócio particular não equivale a divulgar segredo.'],
      },
    ],
  },
};

function buildBoard(topic, nodes, scenario) {
  const bySuffix = new Map(nodes.map(node => [node.id.split('-').at(-1), node]));
  const slots = [];
  const pieces = scenario.rows.map(([suffix, label, text, explanation], index) => {
    const key = 'peca-' + (index + 1);
    const source = bySuffix.get(suffix);
    if (!source) throw new Error('TI 6: evidência fora de ' + topic.id + ': ' + suffix);
    slots.push({ id: 'etapa-' + (index + 1), label, expected: key, explanation });
    return { id: key, label: text, nodeId: source.id, feedback: explanation };
  });
  if (new Set(pieces.map(piece => piece.nodeId)).size !== nodes.length) throw new Error('TI 6: descendente sem peça em ' + topic.id);
  slots.push({
    id: 'encaminhamento', label: 'Encaminhamento integrado', expected: 'desfecho',
    dependsOn: slots.map(slot => slot.id), explanation: scenario.conclusion[1],
  });
  const closing = { id: 'desfecho', label: scenario.conclusion[0], feedback: scenario.conclusion[1], sourceIds: nodes.map(node => node.id) };
  const extra = { id: 'atalho', label: scenario.extra[0], feedback: scenario.extra[1] };
  const board = {
    id: 'ti6-' + scenario.id, label: scenario.label, layout: 'matrix', reviewTogether: true,
    instruction: scenario.context + ' Arraste ou selecione as peças. Monte os três encaixes de análise e depois o encaminhamento do caso. Uma peça não se encaixa.',
    slots, pieces: [extra, pieces[2], pieces[0], closing, pieces[1]], topicNodeId: topic.id, requiredNodes: nodes,
  };
  if (!validPuzzle(board)) throw new Error('TI 6: quadro inválido ' + board.id);
  return board;
}

const kit = { titulo: 'TI 6 · Ética e responsabilidade digital no serviço público', topico: map.topico, materia: map.materia };
const descendantsOf = nodes => nodes.flatMap(node => [node, ...descendantsOf(node.f ?? [])]);

export const TI6_REVISION_ACTIVITIES = map.ramos.map(topic => {
  const data = lessons[topic.id.split('-').at(-1)];
  if (!data?.rounds?.length) throw new Error('TI 6: tópico sem treino ' + topic.id);
  const nodes = descendantsOf(topic.f ?? []);
  return {
    subjectId: map.materia, topicId: map.topico, nodeId: topic.id, topicNodeId: topic.id, label: topic.t, items: [],
    revision: {
      kit, descendants: nodes.map(node => node.id), references: data.references,
      explore: data.explore.map(([label, detail]) => ({ label, detail })),
      lesson: {
        titulo: topic.t, referencia: topic.x.src, explicacao: topic.x.e,
        visual: data.explore, fontes: data.references.map(({ title: label, url }) => ({ label, url })),
        boards: data.rounds.map(scenario => buildBoard(topic, nodes, scenario)),
        rotateScenarios: true,
      },
    },
  };
});
