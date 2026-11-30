// TI 6: reproducible scenarios, not a compliance checker. No live records are used.
const root = 'kit-arr-ti-6-etica-e-responsabilidade-digital-2026-11-29-r';
const law = {
  lgpd: ['LGPD', 'https://planalto.gov.br/ccivil_03/_ato2015-2018/2018/lei/l13709compilado.htm'],
  lai: ['Lei de Acesso à Informação', 'https://planalto.gov.br/ccivil_03/_ato2011-2014/2011/lei/l12527.htm'],
  stf: ['STF · Tema 483 (ARE 652.777)', 'https://portal.stf.jus.br/jurisprudenciarepercussao/verandamentoprocesso.asp?classeprocesso=are&incidente=4121428&numeroprocesso=652777&numerotema=483'],
  posic: ['Câmara · POSIC', 'https://www2.camara.leg.br/legin/int/atomes/2025/atodamesa-231-22-dezembro-2025-798555-publicacaooriginal-177554-cd-mesa.html'],
  ia: ['Câmara · Governança de IA', 'https://www2.camara.leg.br/legin/int/portar/2025/portaria-227-23-dezembro-2025-798596-publicacaooriginal-177616-cd-dg.html'],
  regime: ['Lei 8.112/1990', 'https://www.planalto.gov.br/ccivil_03/leis/l8112cons.htm'],
};
const laiClock = years => ({ years, classificationLimit: 15, privateLimit: 100 });
const route = {
  release: 'Liberado', review: 'Em análise', protect: 'Protegido',
};
const topic = (number, title, cases) => ({ id: root + number, title, cases });
const scenario = (id, title, brief, control, target, success, sources, options) => ({
  id, title, brief, control, target, success, sources,
  options: options.map(([setting, destination, title, explanation, visible, covered, clock], index) => ({
    id: 'position-' + (index + 1), setting, destination, flag: route[destination], title, explanation, visible, covered, clock,
  })),
});

export const TI6_BENCH = [
  topic(1, 'LGPD no serviço público', [
    scenario('transporte', 'Passe estudantil', 'O órgão opera um passe criado por lei. Nome e vínculo escolar são necessários para verificar o benefício. A religião não entra na análise.', 'Configuração da coleta', 'Selecione a configuração que deixa só o necessário na ficha e dá transparência sobre o tratamento.', 1, [law.lgpd], [
      ['Coletar também a religião', 'protect', 'Campo excedente barrado', 'Ter uma base legal para o passe não autoriza coleta irrestrita. O art. 6º, III, limita o tratamento ao mínimo necessário; religião é dado sensível.', ['Nome', 'Vínculo escolar'], ['Religião']],
      ['Coletar o mínimo, informar e indicar o encarregado', 'release', 'Ficha mínima segue para uso interno', 'Para executar esta política pública, o consentimento não é a base usada. O órgão deve informar o tratamento e indicar encarregado (arts. 7º, III, e 23).', ['Nome', 'Vínculo escolar', 'Informação ao titular'], []],
      ['Coletar o mínimo, mas omitir as informações ao titular', 'review', 'A coleta mínima não resolve a falta de transparência', 'Dispensar o consentimento nesta hipótese não dispensa publicar informações claras sobre o tratamento nem indicar encarregado (art. 23).', ['Nome', 'Vínculo escolar'], ['Informação ao titular']],
    ]),
    scenario('atendimentos', 'Estatística de atendimentos', 'Um órgão quer publicar o total de atendimentos por região. A base original tem nome e identificador de cada atendimento.', 'Saída preparada para o público', 'Prepare uma saída que mantenha os totais úteis sem permitir identificar pessoas com esforços razoáveis.', 2, [law.lgpd], [
      ['Trocar o nome por um código ligado a uma tabela', 'protect', 'A tabela ainda permite religar os dados', 'Trocar o nome por um código não torna os dados anônimos se a identidade puder ser recuperada. O art. 12 leva em conta meios próprios e esforços razoáveis.', ['Código', 'Região'], ['Tabela de ligação']],
      ['Publicar as linhas originais com nome', 'protect', 'Dados pessoais permanecem na saída', 'Nome e identificador não são necessários para divulgar totais por região. A minimização evita levar dados individuais à publicação.', ['Região'], ['Nome', 'Identificador']],
      ['Agregar por região e conferir o risco de reidentificação', 'release', 'Só os totais efetivamente anônimos chegam à saída', 'Neste caso, não há identificação com meios próprios ou esforços razoáveis. Na regra geral do art. 12, dados efetivamente anonimizados não são pessoais.', ['Total por região'], []],
    ]),
  ]),
  topic(2, 'Dado pessoal sensível', [
    scenario('acesso', 'Entrada de visitantes', 'A recepção cadastra visitantes. Compare a mesma finalidade com diferentes campos vinculados a uma pessoa.', 'Campo inserido na ficha', 'Escolha uma ficha com dado pessoal que não pertença, por si, ao rol dos dados sensíveis.', 2, [law.lgpd], [
      ['Impressão digital deste visitante', 'protect', 'Dado biométrico vinculado', 'Biometria ligada a uma pessoa natural entra no rol de dados sensíveis do art. 5º, II, mesmo se usada para uma finalidade administrativa.', ['Registro de visita'], ['Impressão digital']],
      ['Convicção religiosa deste visitante', 'protect', 'Convicção religiosa vinculada', 'Convicção religiosa identificada é sensível pelo art. 5º, II. A finalidade do cadastro não altera a natureza da informação.', ['Registro de visita'], ['Convicção religiosa']],
      ['Número do crachá pessoal do visitante', 'review', 'Dado pessoal, sem natureza sensível por si só', 'O cadastro permite identificar a pessoa pelo crachá, mas o número, isoladamente e neste cenário, não revela uma categoria do art. 5º, II.', ['Número do crachá'], []],
    ]),
    scenario('pesquisa', 'Pesquisa de saúde ocupacional', 'Compare três formas de mostrar resultados sobre saúde. Nesta bancada, “Liberado” significa apenas que a versão da saída é efetivamente anônima.', 'Forma de exibição', 'Mantenha o resultado estatístico sem vínculo recuperável com uma pessoa.', 1, [law.lgpd], [
      ['Exibir a condição de saúde com o nome', 'protect', 'Saúde identificada', 'É dado pessoal sensível: a condição de saúde está explicitamente ligada à pessoa.', [], ['Nome', 'Condição de saúde']],
      ['Exibir somente totais amplos sem reidentificação razoável', 'release', 'Totais sem vínculo com uma pessoa', 'O resultado foi efetivamente anonimizado neste caso. Trata-se da saída agregada, não da base original (arts. 5º, II, e 12).', ['Total agregado'], []],
      ['Trocar nomes por códigos que a unidade consegue religar', 'protect', 'Saúde ainda vinculável', 'Se a unidade conserva meios para restaurar a identidade, a troca de rótulo não elimina o vínculo nem torna o dado anônimo.', ['Código'], ['Condição de saúde', 'Tabela de ligação']],
    ]),
  ]),
  topic(3, 'Transparência (LAI) × proteção de dados (LGPD)', [
    scenario('folha', 'Folha de remuneração e prontuário', 'Um pedido reúne nome e remuneração dos servidores e diagnósticos médicos. Não há autorização ou exceção para divulgar os diagnósticos neste caso.', 'Recorte da resposta', 'Entregue o conteúdo de interesse público sem revelar dados de saúde.', 0, [law.lai, law.stf], [
      ['Publicar nome e remuneração; ocultar diagnósticos', 'release', 'A versão pública segue com o campo protegido coberto', 'O STF reconheceu a legitimidade da publicação nominal da remuneração. A LAI exige fornecer a parte não sigilosa quando separável (art. 7º, § 2º); a proteção do diagnóstico não torna a folha secreta (art. 31).', ['Nome', 'Remuneração'], ['Diagnóstico']],
      ['Publicar a folha com os diagnósticos', 'protect', 'Prontuário não deve seguir para fora', 'Publicidade é a regra, mas isso não elimina o regime de proteção das informações ligadas à vida privada. Separar as duas partes muda o resultado.', ['Nome', 'Remuneração'], ['Diagnóstico']],
      ['Reter folha e prontuário em bloco', 'review', 'A parte pública foi retida sem necessidade', 'Proteger o prontuário não justifica negar a parte separável que pode ser entregue. Observe o art. 7º, § 2º, e o Tema 483.', [], ['Nome', 'Remuneração', 'Diagnóstico']],
    ]),
    scenario('relogios', 'Dois relógios de restrição', 'O caso compara um documento classificado como secreto e um prontuário protegido pelo art. 31. Use o marco de produção, sem evento antecipado, exceção, reclassificação ou renovação.', 'Tempo desde a produção', 'Pare no primeiro marco disponível em que vence o prazo máximo do documento secreto, sem aplicar esse prazo ao prontuário.', 1, [law.lai], [
      ['5 anos', 'protect', 'O prazo máximo do documento secreto não venceu', 'Cinco anos é o prazo máximo do grau reservado. O art. 24 prevê 5, 15 e 25 anos para reservada, secreta e ultrassecreta, respectivamente.', ['5 de 15 anos'], ['Documento secreto', 'Prontuário'], laiClock(5)],
      ['15 anos', 'release', 'Neste caso, só o documento secreto se abre', 'O grau secreto chega ao máximo de 15 anos. O prontuário tem outro regime, independente de classificação, com limite de até 100 anos (art. 31, § 1º, I).', ['15 de 15 anos', 'Documento sem a classificação vencida'], ['Prontuário'], laiClock(15)],
      ['25 anos', 'release', 'Já está aberto, mas o primeiro marco foi anterior', 'Vinte e cinco anos é o máximo do grau ultrassecreto. O relógio do documento secreto deste caso já completou 15 anos antes; o prontuário não segue a tabela de classificação.', ['25 de 15 anos', 'Documento sem a classificação vencida'], ['Prontuário'], laiClock(25)],
    ]),
  ]),
  topic(4, 'Regras da Câmara', [
    scenario('assinatura', 'Sinal de origem de um parecer', 'O parecer está acessível e seus bytes foram conferidos contra uma referência. A equipe quer comprovar quem de fato o assinou. Cada posição representa um teste separado.', 'Instrumento aplicado', 'Escolha o instrumento que testa a lacuna de autenticidade, e não apenas outro atributo.', 2, [law.posic], [
      ['Testar se o parecer está acessível', 'review', 'Disponibilidade testada', 'Conseguir abrir o arquivo demonstra disponibilidade no teste, não a origem do parecer. A POSIC separa disponibilidade, integridade, autenticidade e confidencialidade.', ['Disponibilidade'], ['Origem ainda não provada']],
      ['Comparar o conteúdo com a referência', 'review', 'Integridade testada', 'Comparar os conteúdos permite detectar alterações contra a referência. Sem verificar o vínculo ao signatário, isso não comprova autoria.', ['Integridade'], ['Origem ainda não provada']],
      ['Validar a assinatura e o vínculo com o signatário', 'release', 'Autenticidade testada', 'Validar a assinatura com o vínculo correto ao signatário testa a autoria. A responsabilidade de zelar pelos atributos é de quem acessa ou fornece informações, não só da TI (arts. 1º e 20).', ['Autenticidade', 'Origem verificada'], []],
      ['Verificar se apenas pessoas autorizadas conseguem ler o parecer', 'review', 'Confidencialidade testada', 'Restringir a leitura aos autorizados protege a confidencialidade, sem identificar quem assinou o parecer.', ['Confidencialidade'], ['Origem ainda não provada']],
    ]),
    scenario('ia-nuvem', 'Minuta com apoio de IA', 'Uma equipe da Câmara quer usar IA em nuvem pública. Não há autorização para enviar dados pessoais. A tarefa pode ser cumprida com um modelo totalmente fictício; a ferramenta e o uso de material fictício estão autorizados.', 'Envio à ferramenta e revisão', 'Use apenas o modelo fictício e conclua a revisão humana antes de utilizar a minuta.', 1, [law.ia], [
      ['Enviar a base pessoal anonimizada sem autorização', 'protect', 'O envio em nuvem pública não passa', 'A Portaria DG 227/2025, art. 8º, exige autorização prévia e expressa dos responsáveis previstos na norma mesmo para submissão de dados pessoais anonimizados em nuvem pública.', [], ['Base pessoal tratada']],
      ['Enviar o modelo fictício e revisar antes de usar', 'release', 'Minuta fictícia revisada pela pessoa responsável', 'O modelo criado do zero não contém dados pessoais vindos de registros. O art. 14 exige revisão e mantém a responsabilidade com o usuário que cria e publica documentos com IA generativa.', ['Modelo fictício', 'Minuta revisada'], []],
      ['Enviar o modelo fictício e publicar direto da IA', 'review', 'A saída precisa de revisão humana', 'Quando a ferramenta gera uma minuta, quem a usa é responsável e deve revisar a saída antes de publicar ou utilizar no trabalho (art. 14).', ['Modelo fictício'], ['Minuta sem revisão']],
    ]),
  ]),
  topic(5, 'Conduta do servidor no ambiente digital', [
    scenario('minuta', 'Minuta sigilosa sob custódia', 'Um servidor tem acesso legítimo a uma minuta que contém segredo conhecido pelo cargo. A bancada compara três decisões independentes.', 'Destino do arquivo', 'Preserve o segredo e mantenha a minuta só no fluxo institucional autorizado.', 0, [law.regime], [
      ['Tratar só no canal autorizado', 'release', 'Minuta mantida no fluxo autorizado', 'O dever é guardar sigilo sobre assunto da repartição (art. 116, VIII). O acesso autorizado para trabalhar com o arquivo não autoriza revelá-lo.', ['Canal autorizado'], ['Segredo da repartição']],
      ['Enviar a terceiros sem acesso autorizado', 'protect', 'O segredo foi exposto a quem não podia receber', 'Revelar segredo do qual se apropriou em razão do cargo é hipótese legal de demissão (art. 132, IX). A aplicação a um caso real exige apuração.', ['Exposição simulada a terceiro'], ['Segredo da repartição']],
      ['Levar a minuta para um arquivo pessoal', 'review', 'A cópia sai do fluxo institucional', 'A cópia pessoal põe em risco o dever de sigilo. Sem indicar que alguém recebeu o segredo, o cenário não permite presumir que houve a revelação do art. 132, IX.', ['Saída do fluxo autorizado'], ['Cópia pessoal']],
    ]),
    scenario('recursos', 'Recursos públicos e responsabilidade', 'Um servidor precisa produzir um documento oficial com apoio de IA e recebe um pedido para usar a estrutura da repartição em trabalho particular.', 'Alocação e revisão', 'Separe o trabalho particular e entregue o documento institucional com revisão humana.', 2, [law.regime, law.ia], [
      ['Usar equipamentos da repartição no trabalho particular', 'protect', 'Recurso público desviado para finalidade particular', 'Usar pessoal ou recursos materiais da repartição em serviços ou atividades particulares é vedado (art. 117, XVI).', [], ['Equipamento da repartição']],
      ['Manter a finalidade oficial, mas repassar a revisão à IA', 'review', 'A revisão ainda é responsabilidade humana', 'A destinação é oficial, mas a IA não assume responsabilidade pelo documento. Na Câmara, o usuário deve revisar a saída antes de publicar ou utilizar (Portaria DG 227/2025, art. 14).', ['Finalidade oficial'], ['Documento sem revisão']],
      ['Usar recursos só na atividade oficial e revisar a saída', 'release', 'Finalidade pública e documento revisado', 'A decisão respeita o uso institucional de recursos e mantém a revisão e a responsabilidade com a pessoa que usa o documento.', ['Finalidade oficial', 'Documento revisado'], []],
    ]),
  ]),
];

export const getTi6Topic = id => TI6_BENCH.find(entry => entry.id === id);

export function inspectTi6(scenario, id) {
  const index = scenario.options.findIndex(option => option.id === id);
  if (index === -1) return null;
  return { ...scenario.options[index], fulfills: index === scenario.success };
}
