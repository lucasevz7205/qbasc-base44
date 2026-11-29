import lg from '../../data/kits/lg/lg-3-2/mapa.json' with { type: 'json' };
import { resolveTopicDecision } from './topic-decisions.js';
import { LG32_DECISIONS } from './lg32-topic-decisions.js';

const scenarios = [
    ['Monte a leitura de um texto sobre o atendimento da biblioteca. Associe a afirmação mais abrangente e o conjunto de detalhes que a sustenta.', [
      ['r1.1', 'Afirmação sustentada', 'A biblioteca decidiu facilitar o empréstimo para quem trabalha longe.'],
      ['r1.2', 'Evidência que sustenta a afirmação', 'Atendeu até as oito da noite e instalou uma caixa de devolução junto à estação.'],
    ]],
    ['Reconstrua os três blocos de um texto sobre um ônibus para o hospital aos domingos.', [
      ['r2.1', '1º bloco', 'A prefeitura começou a testar uma rota de ônibus para o hospital aos domingos.'],
      ['r2.2', '2º bloco', 'Durante o teste, o tempo médio de viagem até o hospital caiu em vinte minutos.'],
      ['r2.3', '3º bloco', 'Portanto, a cidade deveria manter a ligação de domingo com o hospital.'],
    ]],
    ['Uma estudante escreve sobre uma feira de troca de livros. Relacione a frase central, a posição no parágrafo e o fecho.', [
      ['r3.1', 'Ideia que unifica os dados', 'A feira de troca aproximou os leitores dos livros que procuravam.'],
      ['r3.2', 'Posição depois de um exemplo', 'Comece pelo exemplo de duas vizinhas que trocaram romances e só então formule a ideia central.'],
      ['r3.3', 'Fecho que preserva a unidade', 'Retome o acesso a livros e deixe a organização das próximas feiras para outro parágrafo.'],
    ]],
    ['Em um relatório sobre atendimento, cada evidência cumpre uma função. Ligue as três evidências à função que desempenham.', [
      ['r4.1', 'Medir a mudança na espera', 'O tempo mediano na fila caiu de 42 para 18 minutos.'],
      ['r4.2', 'Mostrar como o acesso difere entre os locais', 'Enquanto o terminal atende por senha, o posto do bairro recebe apenas por agendamento.'],
      ['r4.3', 'Explicar por que houve menos devoluções', 'Como os campos do formulário passaram a ser obrigatórios, os pedidos já chegam completos.'],
    ]],
    ['Três redatores abrem textos sobre as ciclovias do bairro. Ligue cada começo à estratégia que prepara a tese.', [
      ['r5.1', 'Anunciar os aspectos a discutir', 'A expansão das ciclovias envolve dois pontos: segurança e conexão entre bairros.'],
      ['r5.2', 'Convidar o leitor a refletir com uma pergunta', 'Como ir de bicicleta ao trabalho se a faixa exclusiva termina no meio do caminho?'],
      ['r5.3', 'Introduzir o assunto por meio de um episódio', 'Na terça-feira, uma ciclista desmontou ao chegar ao cruzamento sem faixa demarcada.'],
    ]],
    ['Você vai responder a um item sobre a mudança de horário do posto. Organize a leitura, a marcação e a conferência da resposta.', [
      ['r6.1', 'Compreender antes de marcar', 'Leia o relato inteiro e releia para identificar o que os períodos sobre o horário, os atendimentos e a avaliação acrescentam.'],
      ['r6.2', 'Selecionar as marcações', 'Sublinhe a mudança de horário; diferencie os 26 atendimentos da avaliação “melhor mudança do ano”.'],
      ['r6.3', 'Checar antes de julgar', 'Volte ao enunciado para verificar se ele pede a ideia principal ou a opinião da autora e confira no texto.'],
    ]],
    ['Um relatório informa que o arquivo ampliou o horário e digitalizou catálogos no mesmo semestre. Ele também contrapõe o acesso remoto à consulta presencial, sem recomendar a extinção de nenhuma modalidade. Associe cada diagnóstico à leitura que ele corrige ou confirma.', [
      ['r7.1', 'Causalidade acrescentada', '“O novo horário fez a digitalização acontecer.”'],
      ['r7.2', 'Conclusão que extrapola a oposição', '“O acesso remoto deve substituir a consulta presencial.”'],
      ['r7.3', 'Paráfrase sustentada pelo texto', '“As duas mudanças ocorreram no mesmo semestre.”'],
    ]],
];

const descendants = nodes => nodes.flatMap(node => [node, ...descendants(node.f ?? [])]);

export const TOPIC_ASSEMBLIES = lg.ramos.map((topic, index) => {
  const [instruction, examples] = scenarios[index];
  const nodes = descendants(topic.f ?? []);
  const links = examples.map(([suffix, label, piece, feedback], i) => {
    const node = nodes.find(node => node.id === suffix || node.id.endsWith('-' + suffix));
    if (!node?.x?.e || !node.x.src) throw new Error(`Peça sem fonte: ${topic.id}/${suffix}`);
    return { id: 'p' + (i + 1), node, label, piece, feedback };
  });
  const pieces = links.map(({ id, piece }) => ({ id, label: piece }));
  const slots = links.map(({ id, node, label, feedback }) => ({
    id: 's' + id, label, expected: id, explanation: `${feedback ?? node.x.e} ${node.t} · ${node.x.src}.`,
  }));
  return {
    topicId: lg.topico, subjectId: lg.materia, topic, links,
    decision: resolveTopicDecision(LG32_DECISIONS, topic.id, links),
    puzzle: { id: topic.id, layout: 'ladder', reviewTogether: true, instruction, slots, pieces },
  };
});

export function verifiedTopicAssembly(topicId, nodeId, sources) {
  const assembly = TOPIC_ASSEMBLIES.find(entry => entry.topicId === topicId && entry.topic.id === nodeId);
  if (!assembly) return null;
  const { topic, links, subjectId } = assembly;
  const nodes = new Set([topic, ...links.map(link => link.node)]);
  const verified = [...nodes].every(node => {
    const matches = sources.filter(source => source.nodeId === node.id &&
      source.topicId === topicId && source.subjectId === subjectId);
    const [source] = matches;
    return matches.length === 1 && source.central && source.referenceLevel === 'node' &&
      source.reference === node.x.src && source.lines?.[0] === node.x.e;
  });
  return verified ? assembly : null;
}
