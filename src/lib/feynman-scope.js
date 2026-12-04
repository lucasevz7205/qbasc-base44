export const FEYNMAN_SCOPE_LIMITS = { subject: 200, topic: 300, node: 240, path: 12, summary: 1800 };
// Avaliações por IA por conta e por dia (data de Brasília). A resposta-modelo só aparece a partir da 2ª avaliação do mesmo recorte.
export const FEYNMAN_DAILY_LIMIT = 20;
export const FEYNMAN_MODEL_ANSWER_FROM_ATTEMPT = 2;

export function feynmanMapGroups(maps, topicId) {
  if (!topicId) return [];
  return maps.filter(map => map.topicId === topicId && map.nodes.length).map(map => {
    const byId = new Map(map.nodes.map(node => [node.id, node]));
    return {
      id: map.id,
      title: map.title,
      nodes: map.nodes.map(node => {
        const path = [node.label];
        const visited = new Set([node.id]);
        for (let parent = byId.get(node.parent); parent && !visited.has(parent.id); parent = byId.get(parent.parent)) {
          visited.add(parent.id);
          path.unshift(parent.label);
        }
        return { id: node.id, label: node.label, path };
      }),
    };
  });
}

// Orientação de avaliação por matéria (ids do edital). Matéria sem entrada usa só a avaliação geral.
const GUIA_JURIDICO = 'Matéria jurídica: verifique se o estudante enuncia a regra com o sujeito, o alcance, o prazo, o quórum ou a competência quando houver, e a exceção. Aponte generalizações ("sempre", "nunca", "apenas") e trocas de conceito que tornariam um item Cebraspe errado. Cite dispositivo só se constar do resumo do nó ou da explicação; não invente artigo.';
const GUIA_LINGUA = 'Língua portuguesa e linguística: o exemplo deve ser uma frase ou trecho concreto. Verifique se a explicação traz a regra, o efeito de sentido ou de correção que ela produz e o contraste com o caso que costuma ser confundido.';
const GUIA_TI = 'Tecnologia da informação: verifique se o funcionamento é explicado em etapas, se os termos técnicos são definidos e se há um cenário ou comando prático. Aponte confusão entre conceitos parecidos.';
export const FEYNMAN_SUBJECT_GUIDES = {
  da: GUIA_JURIDICO, pl: GUIA_JURIDICO, dc: GUIA_JURIDICO,
  lp: GUIA_LINGUA, lg: GUIA_LINGUA,
  li: 'Língua inglesa: a explicação pode ser em português, mas o exemplo deve ser uma frase em inglês. Verifique a regra gramatical ou o recurso de leitura, o contraste com o caso confundido e como o erro aparece em itens Cebraspe.',
  ti: GUIA_TI, rf: GUIA_TI,
  cp: 'Ciência política: verifique a definição do conceito, o autor ou a corrente a que pertence, o contraste com a corrente vizinha e um exemplo histórico ou institucional.',
};

export const FEYNMAN_AUDIENCES = {
  child: { label: 'Criança de 10 anos', listener: 'uma criança curiosa de 10 anos', guide: 'Use palavras do dia a dia e uma comparação que a criança consiga imaginar.' },
  peer: { label: 'Colega iniciante', listener: 'um colega de estudo iniciante', guide: 'Apresente a ideia passo a passo e explique cada termo técnico na primeira vez que aparecer.' },
  exam: { label: 'Banca Cebraspe', listener: 'uma banca avaliadora Cebraspe', guide: 'Enuncie a regra com precisão e aplique-a a um caso. Indique a exceção quando for relevante.' },
};
