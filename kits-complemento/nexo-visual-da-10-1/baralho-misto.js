export const fonteOficial = 'https://www.planalto.gov.br/ccivil_03/_ato2019-2022/2021/lei/l14133.htm';

export const classesDaContratacao = Object.freeze({
  dispensa: 'Dispensa',
  inexigibilidade: 'Inexigibilidade',
  insuficiente: 'Fundamento ainda não demonstrado',
});

export const casosDaContratacao = Object.freeze([
  {
    id: 'sensor', classe: 'inexigibilidade', artigo: 'Art. 74, I e § 1º',
    texto: 'Um laboratório público necessita de um sensor que nenhuma alternativa disponível substitui tecnicamente. A pesquisa de mercado e documentos idôneos comprovam que uma só empresa fornece o objeto.',
    explicacao: 'A Administração comprovou que não há competição para o objeto. A preferência por uma marca, sozinha, não provaria exclusividade.',
  },
  {
    id: 'bomba', classe: 'dispensa', artigo: 'Art. 75, IV, a',
    texto: 'A estação de tratamento precisa de uma peça para manter uma bomba em funcionamento. A garantia técnica está vigente e só permanece válida se a peça for adquirida do fornecedor original.',
    explicacao: 'A lei prevê a dispensa específica para manutenção em garantia quando a compra do fornecedor original for indispensável à vigência da garantia. A palavra “exclusivo”, por si, não distingue os dois regimes.',
  },
  {
    id: 'enchente', classe: 'dispensa', artigo: 'Art. 75, VIII',
    texto: 'Uma enchente rompe a rede de água e interrompe o abastecimento. Há várias empresas aptas. O órgão contrata só os reparos urgentes, que podem ser concluídos em poucas semanas a partir da ocorrência.',
    explicacao: 'O fundamento é a urgência que compromete a continuidade do serviço, não a impossibilidade de competir. A hipótese alcança apenas o necessário e as parcelas de obras e serviços concluíveis no prazo legal.',
  },
  {
    id: 'show', classe: 'inexigibilidade', artigo: 'Art. 74, II e § 2º',
    texto: 'Para a programação cultural, o município pretende contratar uma cantora consagrada pela opinião pública. O empresário comprova ser seu representante exclusivo, de forma permanente e contínua no país, não apenas para aquele show.',
    explicacao: 'A contratação da profissional consagrada pode ocorrer diretamente ou por empresário que comprove a representação exigida. Exclusividade limitada àquele evento não seria suficiente.',
  },
  {
    id: 'terminal', classe: 'inexigibilidade', artigo: 'Art. 74, V e § 5º',
    texto: 'Um serviço precisa alugar um imóvel acessível ao lado do terminal. A vistoria identifica um único prédio adequado às instalações e à localização. O órgão o avalia, certifica que não dispõe de imóvel público vago apto e demonstra a vantagem.',
    explicacao: 'As características e a localização tornam necessária a escolha daquele imóvel. A avaliação prévia, a inexistência de imóvel público vago apto e a demonstração da singularidade e da vantagem integram o enquadramento.',
  },
  {
    id: 'edital', classe: 'dispensa', artigo: 'Art. 75, III, a',
    texto: 'Um órgão licitou a compra de equipamentos há oito meses. Recebeu propostas, mas nenhuma era válida. Agora pretende contratar preservando integralmente as condições do edital.',
    explicacao: 'A ausência de proposta válida, dentro do prazo inferior a um ano e com todas as condições do edital mantidas, permite a dispensa nessa hipótese. Não é preciso presumir fornecedor único.',
  },
  {
    id: 'alimentacao', classe: 'dispensa', artigo: 'Art. 75, IV, e',
    texto: 'Enquanto termina a licitação para o abastecimento de uma escola, o órgão precisa comprar verduras perecíveis só para esse intervalo. Há vários vendedores e a aquisição usa o preço do dia.',
    explicacao: 'A lei autoriza a compra de perecíveis pelo preço do dia durante o tempo necessário à realização da licitação correspondente. A existência de vários vendedores não afasta essa hipótese.',
  },
  {
    id: 'parecer', classe: 'inexigibilidade', artigo: 'Art. 74, III, b e §§ 3º e 4º',
    texto: 'Uma autarquia precisa de parecer sobre falha estrutural inédita e demonstra, pelas características do objeto, que não consegue comparar propostas de modo viável. A equipe escolhida tem especialização reconhecida no problema, e seu trabalho é demonstrado como essencial e adequado ao objeto.',
    explicacao: 'Não basta a reputação da equipe: o caso combina parecer predominantemente intelectual, notória especialização pertinente e inviabilidade de competição. Não se pode substituir a equipe que justificou o enquadramento.',
  },
  {
    id: 'garantia-vencida', classe: 'insuficiente', artigo: 'Arts. 74, I, e 75, IV, a',
    texto: 'Uma estação precisa trocar uma peça para manter a bomba. O manual indica o fornecedor original, mas a garantia técnica já venceu. O órgão ainda não apurou se alguém mais fornece peça compatível.',
    explicacao: 'Não há garantia vigente a preservar nem prova de que a competição seja inviável. Com os dados apresentados, falta demonstrar o fundamento da contratação direta; outra hipótese só poderia ser usada se seus requisitos fossem comprovados.',
  },
]);

export const indiciosDaContratacao = Object.freeze([
  { id: 'peca-1', caso: 'edital', texto: 'Certame com menos de um ano, nenhuma proposta válida e condições mantidas.' },
  { id: 'peca-2', caso: 'bomba', texto: 'Comprar a peça do fornecedor original é indispensável para preservar a garantia técnica vigente.' },
  { id: 'peca-3', caso: 'show', texto: 'Consagração pública e representação exclusiva permanente, não limitada ao evento.' },
  { id: 'peca-4', caso: 'enchente', texto: 'Ameaça à continuidade do serviço e contratação limitada à resposta urgente.' },
  { id: 'peca-5', caso: 'sensor', texto: 'Ausência de substituto técnico e exclusividade demonstrada por prova idônea.' },
  { id: 'peca-6', caso: 'alimentacao', texto: 'Perecíveis ao preço do dia pelo tempo necessário à licitação.' },
  { id: 'peca-7', caso: 'terminal', texto: 'Localização e instalações determinam a escolha; faltam imóveis públicos vagos adequados.' },
  { id: 'peca-8', caso: 'garantia-vencida', texto: 'A garantia terminou e a indicação do fabricante não comprova exclusividade.' },
  { id: 'peca-9', caso: 'parecer', texto: 'Análise intelectual essencial por equipe de notória especialização e comparação inviável.' },
]);

function embaralhar(cartas, aleatorio) {
  const rodada = [...cartas];
  for (let i = rodada.length - 1; i > 0; i--) {
    const j = Math.floor(aleatorio() * (i + 1));
    [rodada[i], rodada[j]] = [rodada[j], rodada[i]];
  }
  return rodada;
}

export const embaralharCasos = (aleatorio = Math.random) => embaralhar(casosDaContratacao, aleatorio);
export const embaralharIndicios = (aleatorio = Math.random) => embaralhar(indiciosDaContratacao, aleatorio);

export function conferirClassificacoes(rodada, respostas, pareamentos) {
  if (!rodada.every(caso => Object.hasOwn(classesDaContratacao, respostas[caso.id]))) return null;
  const escolhas = rodada.map(caso => pareamentos[caso.id]);
  if (new Set(escolhas).size !== rodada.length ||
      !escolhas.every(id => indiciosDaContratacao.some(indicio => indicio.id === id))) return null;
  return Object.fromEntries(rodada.map(caso => [caso.id, {
    classe: respostas[caso.id] === caso.classe,
    indicio: indiciosDaContratacao.some(indicio => indicio.id === pareamentos[caso.id] && indicio.caso === caso.id),
  }]));
}
