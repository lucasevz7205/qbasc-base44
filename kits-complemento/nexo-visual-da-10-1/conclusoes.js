import { materialDoNo } from './roteiro.js';

export const conclusoesDaContratacao = {
  r6: {
    contexto: 'Um festival público exige contratar a apresentação de uma artista consagrada por meio de seu empresário e alugar o espaço do evento. Entre os imóveis privados, apenas o espaço escolhido tem as instalações e a localização necessárias. Em cada cenário, indique quais objetos se sustentam pelas hipóteses do art. 74, considerando satisfeitos os demais requisitos.',
    dica: 'A conclusão deve cobrir os dois objetos. Reavalie apenas o que muda quando um dos fatos é substituído.',
    ramos: ['r6.2', 'r6.5'],
    condicoes: [
      ['O documento do empresário comprova representação exclusiva, permanente e contínua no Estado.', 'O documento do empresário só comprova exclusividade para a noite do festival.'],
      ['A vistoria não encontrou imóvel público vago e adequado ao evento.', 'A vistoria encontrou imóvel público vago, disponível e adequado ao evento.'],
    ],
    opcoes: [
      ['espaco', 'Apenas a locação pode seguir.', 'A representação restrita à noite do festival afasta a contratação artística por esse intermediário. A necessidade do espaço escolhido continua demonstrada.'],
      ['nenhum', 'Os dois objetos precisam de novo encaminhamento.', 'A exclusividade restrita ao evento não comprova a representação exigida, e o imóvel público disponível impede sustentar a locação pela hipótese analisada.'],
      ['ambos', 'Os dois objetos podem seguir pelas hipóteses analisadas.', 'A representação satisfaz a exigência do art. 74, II e § 2º. A necessidade da escolha do imóvel e a falta de imóvel público adequado sustentam a hipótese do inciso V e § 5º.'],
      ['artista', 'Apenas a apresentação artística pode seguir.', 'A representação continua válida. A locação deve ser revista porque há um imóvel público disponível que atende ao objeto.'],
    ],
    respostas: ['ambos', 'espaco', 'artista', 'nenhum'],
  },
  r7: {
    contexto: 'Em 2026, uma unidade gestora quer comprar mobiliário comum. O plano prevê dispensa por valor e a publicação do aviso do § 3º em sítio eletrônico oficial para receber mais propostas. Em cada cenário, decida quais partes desse plano se sustentam.',
    dica: 'Compare o total anual ao limite aplicável. Em seguida, avalie a duração do aviso que a equipe decidiu usar.',
    ramos: ['r7.1', 'r7.2'],
    condicoes: [
      ['Com a compra, o total anual da unidade para objetos de mesma natureza fica em R$ 60 mil.', 'Com a compra, o total anual da unidade para objetos de mesma natureza chega a R$ 70 mil.'],
      ['O aviso proposto fica disponível por quatro dias úteis.', 'O aviso proposto fica disponível por dois dias úteis.'],
    ],
    opcoes: [
      ['valor', 'Rever o enquadramento por valor. A duração prevista atende ao § 3º.', 'O total excede R$ 65.492,11. Quatro dias úteis atendem à duração do aviso, mas o aviso não corrige o enquadramento.'],
      ['aviso', 'O enquadramento por valor se sustenta. Ajustar a duração do aviso.', 'O total fica abaixo do limite de 2026, mas o aviso escolhido precisa ficar disponível por pelo menos três dias úteis.'],
      ['manter', 'Manter o enquadramento por valor e a duração prevista para o aviso.', 'R$ 60 mil fica abaixo do limite de 2026 do inciso II, e quatro dias úteis atendem ao prazo mínimo do aviso escolhido.'],
      ['rever', 'Rever o enquadramento por valor e a duração do aviso previsto.', 'O total excede o limite e os dois dias úteis são insuficientes para o aviso que a equipe planejou adotar.'],
    ],
    respostas: ['manter', 'valor', 'aviso', 'rever'],
  },
};

// Each single change is compared with the same initial case.
export const variantesDaConclusao = [
  { id: 'inicial', titulo: 'Situação inicial', mudancas: [0, 0] },
  { id: 'primeira', titulo: 'Muda apenas o primeiro fato', mudancas: [1, 0] },
  { id: 'segunda', titulo: 'Muda apenas o segundo fato', mudancas: [0, 1] },
  { id: 'duas', titulo: 'Mudam os dois fatos', mudancas: [1, 1] },
];

export function tabuleiroDeConclusao(topicoId) {
  const { condicoes, opcoes, ramos, respostas } = conclusoesDaContratacao[topicoId];
  const dispositivos = ramos.map(id => materialDoNo(id).dispositivo).join(' · ');
  return {
    id: `da-10-1-${topicoId}-conclusao`,
    layout: 'ladder',
    instruction: 'Selecione ou arraste uma decisão para cada cenário. Compare os dois fatos antes de encaixar.',
    reviewTogether: true,
    slots: variantesDaConclusao.map(({ id, titulo, mudancas }, indice) => {
      const expected = respostas[indice];
      const [, decisao, explicacao] = opcoes.find(([opcao]) => opcao === expected);
      return {
        id,
        label: [titulo, ...condicoes.map((fatos, i) => fatos[mudancas[i]])].join('\n'),
        expected,
        explanation: `${titulo}. ${decisao} ${explicacao} (${dispositivos})`,
      };
    }),
    pieces: opcoes.map(([id, label]) => ({ id, label })),
  };
}
