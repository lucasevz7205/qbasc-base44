export const destinos = Object.freeze({
  dispensa: 'Dispensa',
  inexigibilidade: 'Inexigibilidade',
  insuficiente: 'Fundamento não demonstrado',
});

export const modelos = [
  {
    nome: 'Peça de um equipamento',
    pergunta: 'O fabricante indica um fornecedor. O que muda se não houver prova de exclusividade?',
    escolhas: [
      { fato: 'Exclusividade comprovada', classe: 'inexigibilidade', artigo: 'Art. 74, I e § 1º', porque: 'Documento idôneo comprova que só uma empresa fornece a peça indispensável, sem substituto técnico. A competição é inviável.' },
      { fato: 'Apenas indicação da marca', classe: 'insuficiente', artigo: 'Art. 74, I e § 1º', porque: 'Preferir a marca não comprova fornecedor exclusivo. Sem prova, esse fundamento não está demonstrado.' },
    ],
  },
  {
    nome: 'Alimentos para a merenda',
    pergunta: 'Há vários vendedores. O que muda se a compra passar do tempo necessário para concluir a licitação?',
    escolhas: [
      { fato: 'Só durante a licitação', classe: 'dispensa', artigo: 'Art. 75, IV, e', porque: 'Os alimentos perecíveis são comprados pelo preço do dia e apenas pelo tempo necessário à licitação. A lei autoriza a dispensa mesmo com vários vendedores.' },
      { fato: 'Compra continuada para o ano', classe: 'insuficiente', artigo: 'Art. 75, IV, e', porque: 'O objeto continua perecível, mas a compra não se limita à transição até a licitação. Isso não autoriza a dispensa com esse fundamento.' },
    ],
  },
];

export const casos = [
  {
    id: 'armazem', classe: 'inexigibilidade',
    contexto: 'Um arquivo público precisa alugar um galpão com acesso direto ao acervo e piso reforçado. Um laudo demonstra que apenas um prédio atende aos requisitos. Houve avaliação prévia, não há imóvel público vago adequado e a escolha teve sua vantagem justificada.',
    indicios: ['É uma locação, não uma aquisição', 'As características e a localização impõem a escolha', 'O imóvel tem piso reforçado'],
    chave: 1, artigo: 'Art. 74, V e § 5º',
    porque: 'As necessidades do serviço tornam indispensável aquele imóvel. A avaliação, a inexistência de imóvel público adequado e a vantagem foram demonstradas. Locar por si só não basta.',
  },
  {
    id: 'muro', classe: 'dispensa',
    contexto: 'Após escorregamento de terra, um muro ameaça desabar sobre o acesso de uma escola. Várias empresas conseguem executar o serviço. O órgão limita a contratação imediata à contenção urgente, concluível em três semanas.',
    indicios: ['Há ameaça e o objeto se limita à resposta urgente', 'A escola pertence ao poder público', 'Existe mais de uma empresa apta'],
    chave: 0, artigo: 'Art. 75, VIII',
    porque: 'A urgência ameaça a segurança, e o escopo se limita à contenção necessária. O fundamento é a previsão legal para a emergência, não a inviabilidade de competição.',
  },
  {
    id: 'quarteto', classe: 'insuficiente',
    contexto: 'Um festival público quer contratar um quarteto consagrado, por intermédio de empresário. Ele apresenta uma carta de exclusividade válida apenas para aquele festival. O órgão não pretende contratar diretamente os músicos nem demonstra outro fundamento.',
    indicios: ['O festival é público', 'O quarteto é consagrado', 'A representação é exclusiva apenas para esse evento'],
    chave: 2, artigo: 'Art. 74, II e § 2º',
    porque: 'A consagração não substitui a prova de representação exclusiva permanente e contínua, quando a contratação é por empresário. Uma carta para esse evento não atende ao requisito.',
  },
  {
    id: 'insulina', classe: 'dispensa',
    contexto: 'A rede pública licitou o fornecimento de insulina oito meses atrás, mas nenhuma proposta válida foi apresentada. O órgão quer contratar mantendo integralmente as condições daquele edital. Há fornecedores capazes de atender ao objeto.',
    indicios: ['O resultado do certame anterior, o prazo e a manutenção das condições', 'A insulina exige refrigeração', 'Há fornecedores capazes de entregar'],
    chave: 0, artigo: 'Art. 75, III, a',
    porque: 'A lei admite a dispensa quando não há proposta válida em licitação realizada há menos de um ano, desde que as condições editalícias sejam mantidas.',
  },
  {
    id: 'retabulo', classe: 'inexigibilidade',
    contexto: 'A restauração de um retábulo com técnica rara requer trabalho predominantemente intelectual. A autarquia demonstra que não consegue obter comparação competitiva para esse objeto e comprova que a equipe, de notória especialização nessa técnica, é essencial e reconhecidamente adequada.',
    indicios: ['O objeto integra o patrimônio cultural', 'A equipe é apresentada pelo museu', 'Inviabilidade de competição e atuação essencial da equipe especializada'],
    chave: 2, artigo: 'Art. 74, III, g, e § 3º',
    porque: 'Restaurar bem de valor histórico está na previsão legal. Aqui há inviabilidade justificada e especialização notória ligada à necessidade demonstrada, não apenas reputação ou preferência.',
  },
  {
    id: 'software', classe: 'insuficiente',
    contexto: 'Uma secretaria quer um software de gestão. O fornecedor alega ser o único vendedor da própria marca, mas o estudo técnico mostra duas soluções concorrentes aptas a atender toda a necessidade. Não há hipótese de dispensa demonstrada.',
    indicios: ['A venda da marca se dá por canal exclusivo', 'Há concorrentes aptos ao objeto, sem justificativa para restringi-lo', 'O software é para uso administrativo'],
    chave: 1, artigo: 'Art. 74, I e § 1º',
    porque: 'Exclusividade para vender uma marca não é inviabilidade de competição para atender a necessidade. O estudo apresenta alternativas aptas e a preferência de marca não supre a prova.',
  },
];

export function montarRodada(aleatorio = Math.random) {
  const baralho = [...casos];
  for (let i = baralho.length - 1; i > 0; i--) {
    const j = Math.floor(aleatorio() * (i + 1));
    [baralho[i], baralho[j]] = [baralho[j], baralho[i]];
  }
  return baralho;
}

export function corrigir(caso, destino, indicio) {
  if (!Object.hasOwn(destinos, destino) || !Number.isInteger(indicio) || indicio < 0 || indicio >= caso.indicios.length) return null;
  return { destino: caso.classe === destino, indicio: caso.chave === indicio };
}
