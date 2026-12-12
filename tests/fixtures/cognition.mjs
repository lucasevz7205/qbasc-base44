import { randomUUID } from 'node:crypto';

export const testTopics = [
  ['lg-2','lg','Linguística','Gêneros e tipos textuais'],
  ['ti-5-1','ti','Tecnologia da Informação','Engenharia de prompts'],
  ['cp-99','cp','Ciência Política','Consentimento e legitimidade (recorte fictício sem mapa)'],
  ['da-99','da','Direito Administrativo','Recorte fictício sem texto-fonte'],
].map(([id,subjectId,subject,title])=>({id,subjectId,subject,title}));

export const examples = {
  'lg-2': {
    text: 'Gênero textual descreve uma forma de ação social, enquanto tipo textual descreve a organização linguística predominante.',
    labels: ['finalidade social', 'organização linguística'],
    expected: ['ação social na comunicação', 'estrutura linguística predominante'],
    answers: ['forma de agir num contexto de comunicação', 'como o enunciado organiza a linguagem'],
  },
  'ti-5-1': {
    text: 'Contexto delimita o que o modelo precisa saber para a tarefa, enquanto o formato define como a saída deve ser apresentada.',
    labels: ['recorte do contexto', 'estrutura da saída'],
    expected: ['premissas necessárias à tarefa', 'formato da resposta do modelo'],
    answers: ['as informações que ajudam a delimitar o pedido', 'a forma de organizar o que será devolvido'],
  },
  'cp-99': {
    text: 'Legitimidade diz respeito à aceitação do poder como justificado, enquanto legalidade diz respeito à conformidade com a norma vigente.',
    labels: ['justificação do poder', 'conformidade normativa'],
    expected: ['aceitação da autoridade', 'conformidade com a norma vigente'],
    answers: ['as pessoas reconhecem o poder como justificável', 'o ato obedece à regra em vigor'],
  },
};

export function fixtureModel(prompt) {
  const params = JSON.parse(prompt.split('\n\n').at(-1));
  const example = examples[params.topic.id];
  const source = { id: params.sources[0].id, quote: params.sources[0].text };
  const [first, second] = example.answers;
  if (params.answer) return {
    directAnswer: true,
    source,
    matches: [first, second].flatMap((excerpt, criterion) => params.answer.includes(excerpt) ? [{ criterion, excerpt }] : []),
    contradictions: [],
    hint: 'Separe o primeiro critério do segundo.',
    feedback: 'As ideias da resposta não distinguem os dois critérios da pergunta.',
  };
  if (params.action === 'ensinar') {
    return { source, text: example.text, criteria: example.labels.map((label, i) => ({ label, expected: example.expected[i] })) };
  }
  return {
    source,
    text: {
      evocar: 'Em suas palavras, como você distingue os dois critérios? Situação: exemplo ' + params.previousQuestions.length + '.',
      corrigir: 'Em uma situação diferente, explique a relação entre as duas noções.',
      transferir: 'Uma associação confunde os dois critérios ao justificar uma decisão. Como você distinguiria os critérios nesse caso?',
      revisar: 'Em outro contexto, compare as duas noções sem consultar. Exemplo ' + params.previousQuestions.length + '.',
    }[params.action],
    criteria: [],
  };
}

export function fakeStore() {
  const rows = [];
  let count = 0;
  return {
    rows,
    entity: {
      async filter(query, sort, limit, skip = 0) {
        const [key, order] = sort.startsWith('-') ? [sort.slice(1), -1] : [sort, 1];
        return rows.filter(row => Object.entries(query).every(([k,v])=>row[k] === v))
          .sort((a,b) => order * String(a[key]).localeCompare(String(b[key])))
          .slice(skip, skip + limit);
      },
      async create(row) {
        const saved = { ...row, id: String(++count).padStart(6, '0'), created_date: row.recorded_at };
        rows.push(saved);
        return saved;
      },
    },
  };
}

export const scenario = (kernel, context) => async (topicId, command, options = {}) => {
  const before = await kernel.readCognitionImpl({ data: { topicId }, context });
  return kernel.cognitionTurnImpl({ data: { topicId, cursor: before.cursor, requestId: randomUUID(),
    command, ...options }, context });
};
