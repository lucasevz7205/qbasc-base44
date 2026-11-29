// Editorial model for only LG 3.2 / Ideia principal. The other LG boards keep their current flow.
export const LG32_MAIN_IDEA_ID = 'kit-arr-lg-3.2-ideia-principal-e-detalhes-de-apoio-2026-11-27-r1';
export const LG32_MAIN_IDEA_VARIANTS = [
  { id: 'a', label: 'Trecho A', evidence: 'As duas mudanças integram o programa de empréstimo anunciado.' },
  { id: 'b', label: 'Trecho B', evidence: 'As duas mudanças pertencem a outro projeto, voltado à circulação no bairro.' },
];

const paragraph = 'A biblioteca lançou um programa para facilitar empréstimos a quem trabalha até tarde. Neste semestre, passou a fechar às 20h nos dias úteis e instalou uma caixa de devolução junto à estação.';
const pieces = [
  { id: 'a1', label: 'A biblioteca quer facilitar empréstimos a quem trabalha até tarde.' },
  { id: 'a2', label: 'A biblioteca quer facilitar empréstimos a quem mora longe.' },
  { id: 'b1', label: LG32_MAIN_IDEA_VARIANTS[0].evidence },
  { id: 'b2', label: LG32_MAIN_IDEA_VARIANTS[1].evidence },
  { id: 'c1', label: 'A unidade passou a fechar às 20h nos dias úteis e instalou uma caixa de devolução junto à estação.' },
  { id: 'c2', label: 'A unidade passou a fechar às 20h aos sábados e instalou uma caixa de devolução junto à estação.' },
  { id: 'd1', label: 'O texto apresenta duas medidas para facilitar empréstimos a quem trabalha até tarde.' },
  { id: 'd2', label: 'O texto anuncia o objetivo de facilitar empréstimos a quem trabalha até tarde, mas não informa medidas desse programa.' },
];

export function lg32MainIdeaBoard(variantId, links) {
  const variant = LG32_MAIN_IDEA_VARIANTS.find(entry => entry.id === variantId);
  if (!variant) return null;
  const linkedSource = suffix => links.find(({ node }) => node.id === suffix || node.id.endsWith('-' + suffix))?.node;
  const main = linkedSource('r1.1');
  const detail = linkedSource('r1.2');
  if (!main?.x?.src || !detail?.x?.src) return null;
  const supported = variantId === 'a';
  const explain = (reason, ...nodes) => reason + ' Fonte no mapa: ' + nodes.map(node => node.t + ' · ' + node.x.src).join('; ') + '.';
  return {
    passage: paragraph + ' ' + variant.evidence,
    puzzle: {
      id: 'lg32-ideia-principal-' + variantId, layout: 'ladder', reviewTogether: true,
      instruction: 'Leia o trecho e use 4 dos 8 fragmentos, um em cada alvo. Encaixe primeiro a afirmação principal, a condição e o dado citado. Depois, escolha o resumo que esses três encaixes sustentam. Sobram 4 fragmentos.',
      pieces,
      slots: [
        { id: 'afirmacao', label: '1. Afirmação principal · qual é o objetivo do programa?', expected: 'a1',
          explanation: explain('O objetivo anunciado é facilitar o empréstimo para quem trabalha até tarde, não para quem mora longe.', main) },
        { id: 'condicao', label: '2. Condição do texto · a que programa as medidas pertencem?', expected: supported ? 'b1' : 'b2',
          explanation: explain(supported
            ? 'O trecho liga as duas medidas ao programa de empréstimo.'
            : 'O trecho atribui as duas medidas a um projeto separado. Estar no mesmo parágrafo não faz delas apoio à afirmação principal.', detail) },
        { id: 'dado', label: '3. Dado citado · o que aconteceu de fato?', expected: 'c1',
          explanation: explain('Os fatos são o fechamento às 20h nos dias úteis e a caixa junto à estação. O texto não menciona sábados.', detail) },
        { id: 'resultado', label: '4. Resultado · qual síntese respeita o que o texto sustenta?', expected: supported ? 'd1' : 'd2',
          dependsOn: ['afirmacao', 'condicao', 'dado'],
          explanation: explain(supported
            ? 'As duas medidas foram citadas como parte do mesmo programa, então podem entrar na síntese como apoio ao objetivo anunciado.'
            : 'Os fatos constam no texto, mas estão ligados a outro projeto. A síntese preserva o objetivo anunciado sem atribuir a ele as duas medidas.', main, detail) },
      ],
    },
  };
}
