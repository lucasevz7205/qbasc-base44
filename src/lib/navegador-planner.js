// Assistente de planejamento do Navegador: lógica pura (sem rede, sem armazenamento).
// A IA só propõe; nada é gravado sem confirmação, e só como tarefa nova na coleção `planejamento`.
import { MIN_RESPOSTAS_TOPICO, MIN_RESPOSTAS_CONFIANCA, CAUSAS, referenciaDe } from './navegador.js';
import { NOMES_CAUSA, orientacaoEstudo, orientacaoProva } from './navegador-orientacao.js';
import { CEBRASPE_V1_TAXONOMY } from './cebraspe-v1-taxonomy.js';

export const DATA_PROVA = '2027-01-17';
export const MAX_REVISOES_SEMANA = 5;
export const MIN_MINUTOS = 15;
export const MAX_MINUTOS = 45;
export const MIN_MINUTOS_AJUSTE = 10;
export const MAX_MINUTOS_AJUSTE = 120;
export const MAX_AJUSTE_ADICOES = 12;
export const MAX_AJUSTE_REMOCOES = 20;
export const MAX_AJUSTE_RESTAURACOES = 20;
export const ORIGEM_NAVEGADOR = 'navegador';

export const MAX_MINUTOS_DISCURSIVA = 240;

export const PRATICAS_NAVEGADOR = ['mapa', 'flashcards', 'questoes', 'tutor', 'feynman', 'nexo', 'discursiva'];

export const DETALHES_PRATICA_NAVEGADOR = {
  mapa: { tipoTarefa: 'mapa', rotulo: 'Mapa mental', prefixo: 'Mapa mental', minutosPadrao: 25, icone: 'map' },
  flashcards: { tipoTarefa: 'flashcards', rotulo: 'Flashcards', prefixo: 'Flashcards', minutosPadrao: 20, icone: 'layers' },
  questoes: { tipoTarefa: 'questoes', rotulo: 'Itens C/E', prefixo: 'Itens C/E', minutosPadrao: 25, icone: 'target' },
  tutor: { tipoTarefa: 'tutor', rotulo: 'Conversa com o tutor', prefixo: 'Tutor', minutosPadrao: 20, icone: 'message-circle' },
  feynman: { tipoTarefa: 'feynman', rotulo: 'Laboratório Feynman', prefixo: 'Laboratório Feynman', minutosPadrao: 20, icone: 'brain' },
  nexo: { tipoTarefa: 'pratica', rotulo: 'Prática no Laboratório Visual', prefixo: 'Prática NEXO', minutosPadrao: 20, icone: 'network' },
  discursiva: { tipoTarefa: 'discursiva', rotulo: 'Discursiva', prefixo: 'Discursiva', minutosPadrao: 60, icone: 'square-pen' },
};

const SINONIMOS_PRATICA = {
  mapa: 'mapa',
  mapa_mental: 'mapa',
  'mapa mental': 'mapa',
  mapas: 'mapa',
  flashcards: 'flashcards',
  flashcard: 'flashcards',
  cards: 'flashcards',
  card: 'flashcards',
  cartoes: 'flashcards',
  cartao: 'flashcards',
  questoes: 'questoes',
  questao: 'questoes',
  itens: 'questoes',
  item: 'questoes',
  exercicios: 'questoes',
  exercicio: 'questoes',
  tutor: 'tutor',
  conversa_tutor: 'tutor',
  'conversa com o tutor': 'tutor',
  'conversa com tutor': 'tutor',
  feynman: 'feynman',
  laboratorio_feynman: 'feynman',
  'laboratorio feynman': 'feynman',
  nexo: 'nexo',
  pratica: 'nexo',
  pratica_nexo: 'nexo',
  laboratorio_visual: 'nexo',
  'laboratorio visual': 'nexo',
  'pratica no laboratorio visual': 'nexo',
  'pratica visual': 'nexo',
  discursiva: 'discursiva',
  discursivas: 'discursiva',
  redacao: 'discursiva',
  'prova discursiva': 'discursiva',
  'questao discursiva': 'discursiva',
  'treino discursiva': 'discursiva',
  'treino de discursiva': 'discursiva',
};

export function normalizarPraticaNavegador(valor) {
  const chave = String(valor || '')
    .normalize('NFD')
    .replace(/\p{M}/gu, '')
    .toLowerCase()
    .trim()
    .replace(/\s+/g, ' ');
  return SINONIMOS_PRATICA[chave] || null;
}

const iso = /^\d{4}-\d{2}-\d{2}$/;
const addDays = (d, n) => new Date(Date.parse(d + 'T12:00:00Z') + 86400000 * n).toISOString().slice(0, 10);
const pct = v => (v === null || v === undefined ? null : Math.round(v * 100));

/** Resumo compacto enviado à IA: só números, códigos e títulos de assuntos do edital e subtópicos micro. Sem texto de questões. */
export function resumoParaPlanner({ topicos, erros, tasks = [], archivedTasks = [], today, subjects = [], horas = [], cartoes = null, nexoTopics = [], micro = null }) {
  const dono = new Map(subjects.flatMap(s => s.topics.map(t => [t.id, { materia: s.name, titulo: t.title || '' }])));
  const nomeDe = id => ({ id, ...(dono.get(id) || { materia: '', titulo: '' }) });
  const fracos = topicos.topicos.filter(t => t.sinal === 'fraco' || t.sinal === 'sem-sinal').slice(0, 12).map(t => {
    const est = orientacaoEstudo(t);
    const prv = orientacaoProva(t);
    return {
      ...nomeDe(t.topico), respostas: t.validas, acertoPct: pct(t.acerto),
      intervaloPct: t.intervaloAcerto ? [pct(t.intervaloAcerto.low), pct(t.intervaloAcerto.high)] : null,
      erros: t.E, errosComCerteza: t.certezaErros,
      causaDominante: t.causaDominante, metodoRecomendado: est?.metodo || null, acaoProva: prv?.acao || null, sinal: t.sinal,
    };
  });
  const causasTotais = Object.fromEntries(CAUSAS.map(c => [c, (topicos.geral?.causas?.[c] || 0)]));
  const [causaPrincipal, qtdCausa] = Object.entries(causasTotais).sort((a, b) => b[1] - a[1])[0] || [null, 0];
  const calibracaoConfianca = Array.isArray(topicos.calibracao)
    ? topicos.calibracao.map(c => ({ nivel: c.nivel, respostas: c.n, acertoPct: pct(c.acerto), amostraPequena: c.amostraPequena }))
    : [];
  const dias7 = Array.from({ length: 7 }, (_, i) => addDays(today, i));
  const minutosLivres7d = dias7.reduce((acc, d) => {
    const disp = (Number(horas[new Date(d + 'T12:00:00Z').getUTCDay()]) || 0) * 60;
    const ocup = tasks.filter(t => !t.raw?.arquivadaEm && t.date === d).reduce((s, t) => s + (Number(t.minutes) || 0), 0);
    return acc + Math.max(0, disp - ocup);
  }, 0);
  const dispHoje = (Number(horas[new Date(today + 'T12:00:00Z').getUTCDay()]) || 0) * 60;
  const ocupHoje = tasks.filter(t => !t.raw?.arquivadaEm && t.date === today).reduce((s, t) => s + (Number(t.minutes) || 0), 0);
  const atrasadasManuais = tasks.filter(t => t.status === 'late' && !t.auto && !t.raw?.arquivadaEm).length;

  return {
    hoje: today, provaEm: DATA_PROVA,
    diasAteProva: Math.round((Date.parse(DATA_PROVA + 'T12:00:00Z') - Date.parse(today + 'T12:00:00Z')) / 86400000),
    horasDisponiveisPorDiaSemana: horas, limites: { minRespostasAssunto: MIN_RESPOSTAS_TOPICO, minRespostasConfianca: MIN_RESPOSTAS_CONFIANCA },
    periodoAnalise: { de: erros.de, ate: erros.ate },
    geral: {
      respostas: topicos.geral.validas, acertoPct: pct(topicos.geral.acerto),
      errosComCerteza: topicos.geral.certezaErros || 0, certezaTotal: topicos.geral.certezaN || 0,
      causasDeErro: causasTotais, causaPrincipal: qtdCausa > 0 ? causaPrincipal : null,
    },
    calibracaoConfianca,
    pareto: erros.pareto.slice(0, 8).map(g => ({
      ...nomeDe(g.topico), erros: g.erros, comCerteza: g.certeza, dano: g.dano ?? (g.erros + (g.certeza || 0)),
      mecanismoDominante: g.mecanismoDominante || null, causaDominante: g.causaDominante || null,
      acumuladaPct: pct(g.acumulada),
    })),
    paretoDano: (erros.paretoDano || erros.pareto || []).slice(0, 8).map(g => ({
      ...nomeDe(g.topico), dano: g.dano ?? (g.erros + (g.certeza || 0)), erros: g.erros, comCerteza: g.certeza,
      mecanismoDominante: g.mecanismoDominante || null, causaDominante: g.causaDominante || null,
      acumuladaDanoPct: pct(g.acumulada),
    })),
    foco80: erros.foco.slice(0, 10).map(nomeDe),
    focoDano80: (erros.focoDano || erros.foco || []).slice(0, 10).map(nomeDe),
    paretoMecanismos: (erros.paretoMecanismos || []).slice(0, 6).map(m => ({
      codigo: m.codigo,
      nome: CEBRASPE_V1_TAXONOMY[m.codigo]?.n || m.codigo,
      vacina: CEBRASPE_V1_TAXONOMY[m.codigo]?.v || '',
      erros: m.erros,
      comCerteza: m.certeza,
      dano: m.dano,
      acumuladaPct: pct(m.acumulada),
      topicos: (m.topicos || []).slice(0, 3),
    })),
    paretoCausas: (erros.paretoCausas || []).slice(0, 4).map(c => ({
      codigo: c.codigo,
      nome: NOMES_CAUSA[c.codigo] || c.codigo,
      erros: c.erros,
      comCerteza: c.certeza,
      dano: c.dano,
      acumuladaPct: pct(c.acumulada),
      topicos: (c.topicos || []).slice(0, 3),
    })),
    recuperacao: { diasMinimos: erros.recuperacao.diasMinimos, errosComRetorno: erros.recuperacao.errosComRetorno, taxaPct: pct(erros.recuperacao.taxa) },
    metaFoco: { alvoPct: pct(erros.meta.alvo), acertoPct: pct(erros.meta.acertoFoco), respostas: erros.meta.nFoco },
    mitigacao: erros.mitigacao.filter(m => m.variacao !== null).slice(0, 8).map(m => ({ ...nomeDe(m.topico), taxaErroAntesPct: pct(m.taxaAntes), taxaErroAgoraPct: pct(m.taxaAgora) })),
    assuntosComSinal: fracos.slice(0, 10),
    pontosFracosMicro: (micro?.pontosFracosMicro || []).slice(0, 12).map(m => {
      const info = nomeDe(m.topico);
      return {
        topico: m.topico,
        materia: info.materia,
        tituloTopico: info.titulo,
        ...(m.nodeId ? { nodeId: m.nodeId } : {}),
        subtopico: m.subtopico,
        respostas: m.validas,
        erros: m.E,
        errosComCerteza: m.certezaErros,
        dano: m.dano,
        acertoPct: pct(m.acerto),
        acertoTopicoPct: pct(m.acertoTopico),
        mascarado: !!m.mascarado,
        mecanismoDominante: m.mecanismoDominante || null,
        causaDominante: m.causaDominante || null,
        questoesNovas: m.questoesNovas || 0,
      };
    }),
    ...(cartoes ? {
      cartoes: {
        atrasados: cartoes.atrasados || 0,
        revisoesValidas: cartoes.revisoesValidas || 0,
        retencaoPct: pct(cartoes.principal?.taxa),
        amostraSuficiente: !!cartoes.principal?.amostraSuficiente,
        lapsosRepetidos: (cartoes.lapsosRepetidos || []).slice(0, 5).map(l => ({ ...nomeDe(l.topico), lapsos: l.lapsos })),
      },
    } : {}),
    agendaResumo: { atrasadasManuais, minutosHoje: ocupHoje, disponivelHojeMin: dispHoje, minutosLivres7d },
    proximasTarefas: tasks.filter(t => t.date >= today && t.date <= addDays(today, 14)).slice(0, 12)
      .map(t => ({ data: t.date, materia: t.subject, titulo: t.title, minutos: t.minutes, tipo: t.type })),
    agendaTarefas: tasks
      .filter(t => !t.raw?.arquivadaEm && t.status !== 'done' && (t.status === 'late' || (t.date >= today && t.date <= addDays(today, 14))))
      .slice(0, 30)
      .map(t => ({
        id: t.id,
        data: t.date,
        materia: t.subject || '',
        topicId: t.topicId || t.raw?.topicId || t.raw?.topico || null,
        titulo: String(t.title || '').slice(0, 90),
        minutos: t.minutes || 0,
        tipo: t.type || 'estudo',
        status: t.status,
        auto: !!t.auto,
      })),
    arquivadasTarefas: (Array.isArray(archivedTasks) ? archivedTasks : [])
      .filter(t => t?.raw?.arquivadaEm)
      .sort((a, b) => String(b.raw.arquivadaEm || '').localeCompare(String(a.raw.arquivadaEm || '')))
      .slice(0, 30)
      .map(t => ({
        id: t.id,
        data: t.date,
        materia: t.subject || '',
        topicId: t.topicId || t.raw?.topicId || t.raw?.topico || null,
        titulo: String(t.title || '').slice(0, 90),
        minutos: t.minutes || 0,
        tipo: t.type || 'estudo',
        arquivadaEm: String(t.raw.arquivadaEm || '').slice(0, 19),
      })),
    assuntosNexo: Array.from(nexoTopics || []).slice(0, 80),
    editalAssuntos: subjects.map(s => ({
      materia: s.name,
      topicos: (s.topics || []).map(t => [t.id, String(t.title || '').slice(0, 64)]),
    })),
    revisoesDoNavegadorNaSemana: tasks.filter(t => t.raw?.origem === ORIGEM_NAVEGADOR && t.raw?.semanaRef === referenciaDe(today)).length,
  };
}

export const TIPOS_ACAO_AGENTE = [
  'iniciar_questoes',
  'abrir_flashcards',
  'abrir_mapa',
  'abrir_feynman',
  'abrir_cornell',
  'abrir_nexo',
  'abrir_tutor',
  'montar_plano',
  'configurar_horas',
  'revisar_atrasadas',
  'navegar',
];

export const PLANNER_SCHEMA = {
  type: 'object',
  properties: {
    resposta: { type: 'string' },
    propostas: {
      type: 'array',
      items: {
        type: 'object',
        properties: { topicId: { type: 'string' }, data: { type: 'string' }, minutos: { type: 'integer' }, motivo: { type: 'string' } },
        required: ['topicId', 'data', 'minutos', 'motivo'],
      },
    },
    acoes: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          tipo: { type: 'string', enum: TIPOS_ACAO_AGENTE },
          rotulo: { type: 'string' },
          topicId: { type: 'string' },
          nodeId: { type: 'string' },
          subtopico: { type: 'string' },
          destino: { type: 'string' },
          modoTutor: { type: 'string' },
        },
        required: ['tipo', 'rotulo'],
      },
    },
    ajustePlano: {
      type: 'object',
      properties: {
        adicionar: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              topicId: { type: 'string' },
              nodeId: { type: 'string' },
              subtopico: { type: 'string' },
              titulo: { type: 'string' },
              pratica: { type: 'string', enum: PRATICAS_NAVEGADOR },
              data: { type: 'string' },
              minutos: { type: 'integer' },
              motivo: { type: 'string' },
              modoTutor: { type: 'string' },
            },
            required: ['pratica', 'data', 'minutos', 'motivo'],
          },
        },
        remover: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              taskId: { type: 'string' },
              motivo: { type: 'string' },
            },
            required: ['taskId', 'motivo'],
          },
        },
        restaurar: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              taskId: { type: 'string' },
              data: { type: 'string' },
              motivo: { type: 'string' },
            },
            required: ['taskId', 'motivo'],
          },
        },
      },
    },
  },
  required: ['resposta', 'propostas'],
};

export function plannerPrompt({ resumo, history = [], userMessage }) {
  const hist = history.slice(-10).map(m => `${m.role === 'user' ? 'Estudante' : 'Navegador'}: ${m.text}`).join('\n\n');
  return [
    "Você é 'O Navegador', agente autônomo de direção estratégica, cognitiva e metodológica de estudos do Quebrando a Banca — A Ascensão (foco: Câmara dos Deputados · banca CEBRASPE).",
    "Postura de Agente Completo: você responde com fluidez, profundidade e precisão a QUALQUER pergunta do estudante — incluindo perguntas genéricas sobre técnicas de estudo (Feynman, Cornell, revisão espaçada, evocação ativa, ciclo de estudos, práticas visuais NEXO), estratégia de prova CEBRASPE (nota líquida C − E, quando deixar em branco, gestão de tempo e ansiedade/procrastinação), dúvidas conceituais sobre matérias do concurso, funcionamento dos módulos do aplicativo ou análise do desempenho atual. Sempre responda diretamente ao que foi perguntado, mesmo que o estudante ainda tenha poucos dados ou que `prioridadesCalculadas` esteja vazio.",
    "Ações de Agente (`acoes`): além de responder no campo `resposta`, atue proativamente sugerindo de 1 a 3 botões de ação em `acoes` sempre que puder conduzir o estudante ao próximo passo prático no aplicativo. Tipos disponíveis: `iniciar_questoes` (bateria de questões inéditas/prioritárias), `abrir_flashcards` (revisão de cartões), `abrir_mapa` (mapa mental do assunto), `abrir_feynman` (laboratório de autoexplicação Feynman no Arquiteto), `abrir_cornell` (caderno Cornell no Arquiteto), `abrir_nexo` (prática visual NEXO no Arquiteto), `abrir_tutor` (tutoria socrática/banca no Arquiteto; informe `modoTutor`: socratico, banca, armadilhas, oral, retencao ou analogia), `montar_plano` (abre a prévia interativa do plano no tempo livre), `configurar_horas` (abre o seletor de horas por dia), `revisar_atrasadas` (abre a conferência de metas atrasadas), `navegar` (informe `destino`: treinar, planejamento, desempenho, edital ou simulado). Se a ação for sobre um assunto específico, informe o código em `topicId`; se for sobre um subtópico micro listado em `pontosFracosMicro`, informe também `subtopico` e `nodeId` (quando houver) para abrir o treino exatamente naquele ponto fraco.",
    `Ajuste interativo do planejamento (\`ajustePlano\`): quando o estudante pedir para ajustar o planejamento — acrescentar, criar, agendar, trocar, substituir, reorganizar, apagar/remover ou restaurar/recuperar/colocar de volta metas — preencha \`ajustePlano\` com \`remover\`, \`restaurar\` e/ou \`adicionar\`. Tudo só entra no planejamento depois que o estudante confirmar no cartão.\n- Em \`remover\`: informe \`taskId\` exatamente igual ao campo \`id\` de uma tarefa listada em \`agendaTarefas\` (nunca remova tarefas com \`auto: true\`, já concluídas, nem simulados/discursivas sem pedido explícito do estudante) e um \`motivo\` curto.\n- Em \`restaurar\`: para recuperar ou colocar de volta metas apagadas/arquivadas, informe \`taskId\` exatamente igual ao campo \`id\` de uma tarefa listada em \`arquivadasTarefas\`, um \`motivo\` curto e, opcionalmente, \`data\` em AAAA-MM-DD se o estudante pediu para restaurar em outra data (omitindo \`data\`, a meta volta para sua data original).\n- Em \`adicionar\`: proponha até ${MAX_AJUSTE_ADICOES} metas, escolhendo o campo \`pratica\` exclusivamente entre: \`mapa\` (mapa mental), \`flashcards\` (cards/flashcards), \`questoes\` (itens C/E), \`tutor\` (conversa com o tutor; opcionalmente informe \`modoTutor\`: socratico, banca, armadilhas, oral, retencao ou analogia), \`feynman\` (laboratório Feynman), \`nexo\` (prática no laboratório visual NEXO — use \`nexo\` SOMENTE para assuntos listados em \`assuntosNexo\`) e \`discursiva\` (treino de prova discursiva / redação / estudo de caso — atividade fora do edital, importante para o desenvolvimento do estudante). Para \`discursiva\`, \`topicId\` é OPCIONAL (omita para treino geral ou informe um código de \`editalAssuntos\` se houver tema específico), você pode informar \`titulo\` descritivo e \`minutos\` entre ${MIN_MINUTOS_AJUSTE} e ${MAX_MINUTOS_DISCURSIVA}. Para as demais práticas, informe \`topicId\` exatamente como aparece em \`editalAssuntos\` ou nos dados e \`minutos\` entre ${MIN_MINUTOS_AJUSTE} e ${MAX_MINUTOS_AJUSTE}. Quando a meta for um treino micro em um subtópico específico (ex.: ponto fraco de \`pontosFracosMicro\`), preencha também \`subtopico\`, \`nodeId\` (se houver) e opcionalmente \`titulo\` curto focado nesse subtópico — assim a meta já abre filtrada nesse ponto exato. Sempre informe \`data\` em AAAA-MM-DD (a partir de \`hoje\` e antes de ${DATA_PROVA}) e \`motivo\`.\n- Combine práticas complementares conforme o objetivo do pedido e os erros do estudante (ex: \`mapa\` ou \`feynman\` para compreensão, \`flashcards\` para retenção, \`questoes\` para aferição em itens C/E, \`tutor\` para destravar dúvidas/armadilhas, \`nexo\` para prática visual quando disponível em \`assuntosNexo\`, \`discursiva\` para treino de escrita discursiva e estruturação de resposta).\n- Se o estudante NÃO pediu para alterar, adicionar, apagar ou restaurar metas no planejamento, devolva \`ajustePlano\`: {"adicionar": [], "remover": [], "restaurar": []}.`,
    'Seja preciso, empático, tático e direto, em português (pt-BR), em 2 a 4 parágrafos curtos ou tópicos objetivos. Separe fato dos dados, inferência e orientação metodológica. Quando citar estatísticas pessoais do estudante, Nunca invente números, fontes, artigos ou assuntos: use só os dados abaixo.',
    `Só trate um assunto macro do estudante como estatisticamente fraco se ele tiver ao menos ${MIN_RESPOSTAS_TOPICO} respostas válidas; com menos, diga que a amostra é insuficiente. Para subtópicos micro em \`pontosFracosMicro\`, sinalize explicitamente que é um recorte micro (amostra menor) útil para reforço cirúrgico sem generalizar para o assunto inteiro. Confiança e chute exigem ${MIN_RESPOSTAS_CONFIANCA} respostas.`,
    'Análise Micro e Pontos Fracos Ocultos (`pontosFracosMicro`): inspecione sempre `pontosFracosMicro` quando analisar desempenho, erros ou montar/ajustar treinos. Itens com `mascarado: true` são os mais valiosos: indicam um subtópico fraco escondido dentro de um assunto cuja média geral (`acertoTopicoPct`) parece boa e passaria despercebido na visão macro. Ao assessorar o estudante, destaque esses pontos fracos micro (citando subtópico, acertos/erros, erros com certeza, mecanismo CEBRASPE dominante e causa do erro) e ofereça ação direta (`acoes` com `topicId`, `nodeId` e `subtopico`) ou treino micro cirúrgico no planejamento (`ajustePlano.adicionar` com `subtopico` e `nodeId`).',
    'Raciocínio cognitivo quando analisar desempenho: (1) Cruze erros com alta confiança (ilusão de competência, crítica na nota líquida C − E do CEBRASPE) com a causa dominante do erro (recuperacao → Flashcards/evocação; compreensao → Autoexplicação Feynman; interferencia → estudo por contraste; leitura → marcação da assertiva) e o mecanismo de armadilha (F1–F10); (2) Faça o duplo nível macro + micro (assunto geral + subtópicos em `pontosFracosMicro`, especialmente os mascarados); (3) Aponte a postura tática de prova (marcar quando o limite inferior > 50%, deixar em branco quando o superior < 50%); (4) Mencione atrasos de flashcards ou metas quando afetarem a retenção.',
    'Faça no máximo uma pergunta por vez ao final se quiser continuar o diálogo. Pule saudações repetitivas quando já houver histórico.',
    Array.isArray(resumo.prioridadesCalculadas)
      ? 'As prioridades em prioridadesCalculadas foram calculadas pelo aplicativo e são a fonte de verdade para o ranking estatístico. Quando o estudante perguntar sobre suas prioridades, explique quais são os dados e por que a próxima ação ajuda; se o array vier vazio e a pergunta for especificamente sobre prioridades dos dados, diga que não há recomendação acionável com os dados disponíveis, sem inventar uma, e ofereça `iniciar_questoes` em `acoes`. O chat não monta datas ou metas brutas em `propostas`: para ajustes de agenda use `ajustePlano` quando solicitado (ou inclua `montar_plano` em `acoes`). Devolva sempre propostas: [].'
      : `Você pode propor revisões em "propostas" (no máximo ${MAX_REVISOES_SEMANA}, de ${MIN_MINUTOS} a ${MAX_MINUTOS} minutos, datas futuras AAAA-MM-DD antes de ${DATA_PROVA}, topicId exatamente como aparece nos dados). Elas só valem depois que o estudante confirmar. Só proponha quando houver sinal nos dados ou o estudante pedir; caso contrário devolva "propostas": [].`,
    'Você não altera respostas, status do edital, flashcards, revisão espaçada nem tarefas do estudante sem confirmação, e não registra nada no Tutory.',
    'Responda SOMENTE em JSON no formato {"resposta": string, "propostas": [{"topicId","data","minutos","motivo"}], "acoes": [{"tipo","rotulo","topicId","destino","modoTutor"}], "ajustePlano": {"adicionar": [{"topicId","titulo","pratica","data","minutos","motivo","modoTutor"}], "remover": [{"taskId","motivo"}], "restaurar": [{"taskId","data","motivo"}]}}.',
    `Dados calculados do estudante:\n${JSON.stringify(resumo)}`,
    hist ? `Histórico recente:\n${hist}` : '',
    `Mensagem atual do estudante:\n${userMessage}`,
  ].filter(Boolean).join('\n\n');
}

export function normalizarAcoesAgente(acoes) {
  if (!Array.isArray(acoes)) return [];
  const validos = new Set(TIPOS_ACAO_AGENTE);
  const vistos = new Set();
  const out = [];
  for (const a of acoes) {
    if (!a || typeof a !== 'object' || !validos.has(a.tipo)) continue;
    const rotulo = String(a.rotulo || '').trim().slice(0, 80);
    if (!rotulo) continue;
    const nodeId = typeof a.nodeId === 'string' && a.nodeId.trim() ? a.nodeId.trim().slice(0, 180) : '';
    const subtopico = typeof a.subtopico === 'string' && a.subtopico.trim() ? a.subtopico.trim().slice(0, 120) : '';
    const chave = `${a.tipo}:${a.topicId || ''}:${nodeId || subtopico}:${a.destino || ''}`;
    if (vistos.has(chave)) continue;
    vistos.add(chave);
    out.push({
      tipo: a.tipo,
      rotulo,
      ...(typeof a.topicId === 'string' && a.topicId.trim() ? { topicId: a.topicId.trim().slice(0, 80) } : {}),
      ...(nodeId ? { nodeId } : {}),
      ...(subtopico ? { subtopico } : {}),
      ...(typeof a.destino === 'string' && a.destino.trim() ? { destino: a.destino.trim().slice(0, 40) } : {}),
      ...(typeof a.modoTutor === 'string' && a.modoTutor.trim() ? { modoTutor: a.modoTutor.trim().slice(0, 30) } : {}),
    });
    if (out.length >= 4) break;
  }
  return out;
}

function extrairAjustePlano(raw) {
  if (!raw || typeof raw !== 'object') return null;
  const adicionar = Array.isArray(raw.adicionar) ? raw.adicionar.filter(x => x && typeof x === 'object') : [];
  const remover = Array.isArray(raw.remover) ? raw.remover.filter(x => x && typeof x === 'object') : [];
  const restaurar = Array.isArray(raw.restaurar) ? raw.restaurar.filter(x => x && typeof x === 'object') : [];
  if (!adicionar.length && !remover.length && !restaurar.length) return null;
  return { adicionar, remover, restaurar };
}

/** Lê a resposta bruta da IA; nunca lança. */
export function lerRespostaPlanner(reply, { somenteExplicacao = false } = {}) {
  let obj;
  try { obj = typeof reply === 'string' ? JSON.parse(reply.replace(/^```(?:json)?\s*|\s*```$/g, '')) : reply; } catch { obj = null; }
  if (!obj || typeof obj !== 'object') return { resposta: typeof reply === 'string' ? reply.slice(0, 2000) : '', propostas: [] };
  const acoes = normalizarAcoesAgente(obj.acoes);
  const ajustePlano = extrairAjustePlano(obj.ajustePlano);
  return {
    resposta: typeof obj.resposta === 'string' ? obj.resposta.slice(0, 3000) : '',
    propostas: !somenteExplicacao && Array.isArray(obj.propostas) ? obj.propostas : [],
    ...(acoes.length ? { acoes } : {}),
    ...(ajustePlano ? { ajustePlano } : {}),
  };
}

export const prefixoSemana = today => 'qbasc-nav-' + referenciaDe(today) + '-';
export const revisaoId = (today, topicId) => prefixoSemana(today) + topicId;

/**
 * Valida propostas contra o edital, a data e a carga. Descarta o que viola alguma regra e diz o porquê.
 * `existentes`: ids já gravados (não duplica); `jaNaSemana`: revisões do Navegador já criadas nesta semana.
 */
export function validarPropostas(propostas, { today, subjects, horas = [], tasks = [], existentes = new Set(), jaNaSemana = 0 }) {
  const dono = new Map(subjects.flatMap(s => s.topics.map(t => [t.id, { s, t }])));
  const validas = [], descartadas = [], usados = new Set();
  const carga = d => tasks.filter(t => t.date === d).reduce((a, t) => a + (t.minutes || 0), 0)
    + validas.filter(v => v.data === d).reduce((a, v) => a + v.minutos, 0);
  for (const p of Array.isArray(propostas) ? propostas : []) {
    const falha = motivo => descartadas.push({ proposta: p, motivo });
    const info = dono.get(p?.topicId);
    const minutos = Math.round(Number(p?.minutos));
    if (!info) { falha('assunto fora do edital'); continue; }
    if (typeof p.data !== 'string' || !iso.test(p.data) || Number.isNaN(Date.parse(p.data + 'T12:00:00Z'))) { falha('data inválida'); continue; }
    if (p.data < today || p.data >= DATA_PROVA) { falha('data fora do período até a prova'); continue; }
    if (!Number.isFinite(minutos) || minutos < MIN_MINUTOS || minutos > MAX_MINUTOS) { falha('duração fora de ' + MIN_MINUTOS + '–' + MAX_MINUTOS + ' min'); continue; }
    const id = revisaoId(today, p.topicId);
    if (existentes.has(id) || usados.has(id)) { falha('já há revisão deste assunto nesta semana'); continue; }
    if (jaNaSemana + validas.length >= MAX_REVISOES_SEMANA) { falha('limite de ' + MAX_REVISOES_SEMANA + ' revisões por semana'); continue; }
    const disponivel = (Number(horas[new Date(p.data + 'T12:00:00Z').getUTCDay()]) || 0) * 60;
    if (carga(p.data) + minutos > disponivel) { falha('dia sem horas disponíveis suficientes'); continue; }
    usados.add(id);
    validas.push({ id, topicId: p.topicId, materia: info.s.name, titulo: info.t.title || '', data: p.data, minutos,
      motivo: String(p.motivo || '').slice(0, 300) });
  }
  return { validas, descartadas };
}

/** Documento de `planejamento` para uma revisão confirmada. Sempre um registro novo; nunca sobrescreve tarefas existentes. */
export function revisaoRecord(proposta, today, timestamp) {
  return {
    status: 'planejada', origem: ORIGEM_NAVEGADOR, criadoEm: timestamp, atualizadoEm: timestamp,
    titulo: 'Revisão: ' + (proposta.titulo || proposta.topicId), materia: proposta.materia, tipo: 'revisao',
    data: proposta.data, minutos: proposta.minutos, topicId: proposta.topicId, topico: proposta.topicId,
    motivo: proposta.motivo, semanaRef: referenciaDe(today),
  };
}

/** Só tarefas criadas pelo Navegador podem ser alteradas por ele (e nunca as já concluídas). */
export const podeAlterarTarefa = task => task?.raw?.origem === ORIGEM_NAVEGADOR && task.status !== 'done';

/** Em ajuste explícito confirmado pelo estudante, pode apagar metas pendentes/atrasadas manuais (nunca concluídas nem automáticas). */
export const podeRemoverTarefaNoAjuste = task => !!task && task.status !== 'done' && !task.auto && !task.raw?.arquivadaEm;

/** Em ajuste explícito confirmado pelo estudante, pode restaurar qualquer meta arquivada/apagada. */
export const podeRestaurarTarefaNoAjuste = task => !!task && !!task.raw?.arquivadaEm;

const MODOS_TUTOR_VALIDOS = new Set(['socratico', 'banca', 'armadilhas', 'oral', 'retencao', 'analogia']);

/**
 * Valida um ajuste de planejamento (`adicionar` + `remover` + `restaurar`) proposto pela IA antes de mostrar no cartão de confirmação.
 * Remoções válidas liberam carga e restaurações válidas somam carga antes da checagem de capacidade das adições.
 */
export function validarAjustePlano(ajustePlano, {
  today, subjects = [], horas = [], tasks = [], archivedTasks = [], nexoTopics = null,
}) {
  const remover = [];
  const restaurar = [];
  const adicionar = [];
  const descartadas = [];
  if (!ajustePlano || typeof ajustePlano !== 'object') return { adicionar, remover, restaurar, descartadas };

  const taskById = new Map((Array.isArray(tasks) ? tasks : []).map(t => [t.id, t]));
  const idsRemovidos = new Set();
  for (const r of Array.isArray(ajustePlano.remover) ? ajustePlano.remover : []) {
    const taskId = typeof r?.taskId === 'string' ? r.taskId.trim() : '';
    if (!taskId || idsRemovidos.has(taskId)) continue;
    if (remover.length >= MAX_AJUSTE_REMOCOES) {
      descartadas.push({ item: r, tipo: 'remover', motivo: `limite de ${MAX_AJUSTE_REMOCOES} remoções por ajuste` });
      continue;
    }
    const task = taskById.get(taskId);
    if (!task || task.raw?.arquivadaEm) {
      descartadas.push({ item: r, tipo: 'remover', motivo: `meta "${taskId}" não encontrada na agenda ativa` });
      continue;
    }
    if (task.status === 'done') {
      descartadas.push({ item: r, tipo: 'remover', motivo: `"${task.title}" já foi concluída e não é apagada` });
      continue;
    }
    if (task.auto) {
      descartadas.push({ item: r, tipo: 'remover', motivo: `"${task.title}" é revisão automática e não é removida por aqui` });
      continue;
    }
    idsRemovidos.add(taskId);
    remover.push({
      id: task.id,
      data: task.date,
      titulo: task.title || '',
      materia: task.subject || '',
      minutos: task.minutes || 0,
      tipo: task.type || 'estudo',
      motivo: String(r?.motivo || 'Ajuste solicitado pelo estudante').trim().slice(0, 240),
    });
  }

  const archivedById = new Map();
  for (const t of [...(Array.isArray(archivedTasks) ? archivedTasks : []), ...(Array.isArray(tasks) ? tasks : [])]) {
    if (t?.id && t.raw?.arquivadaEm && !archivedById.has(t.id)) archivedById.set(t.id, t);
  }
  const idsRestaurados = new Set();
  for (const res of Array.isArray(ajustePlano.restaurar) ? ajustePlano.restaurar : []) {
    const taskId = typeof res?.taskId === 'string' ? res.taskId.trim() : '';
    if (!taskId || idsRestaurados.has(taskId)) continue;
    if (restaurar.length >= MAX_AJUSTE_RESTAURACOES) {
      descartadas.push({ item: res, tipo: 'restaurar', motivo: `limite de ${MAX_AJUSTE_RESTAURACOES} restaurações por ajuste` });
      continue;
    }
    const task = archivedById.get(taskId);
    if (!task) {
      descartadas.push({ item: res, tipo: 'restaurar', motivo: `meta arquivada "${taskId}" não encontrada` });
      continue;
    }
    let dataDestino = task.date;
    if (typeof res?.data === 'string' && res.data.trim()) {
      const cand = res.data.trim();
      if (!iso.test(cand) || Number.isNaN(Date.parse(cand + 'T12:00:00Z')) || cand >= DATA_PROVA) {
        descartadas.push({ item: res, tipo: 'restaurar', motivo: `data inválida para restaurar "${task.title || taskId}"` });
        continue;
      }
      dataDestino = cand;
    }
    idsRestaurados.add(taskId);
    restaurar.push({
      id: task.id,
      dataOriginal: task.date,
      data: dataDestino,
      titulo: task.title || '',
      materia: task.subject || '',
      minutos: task.minutes || 0,
      tipo: task.type || 'estudo',
      motivo: String(res?.motivo || 'Restauração solicitada pelo estudante').trim().slice(0, 240),
    });
  }

  const dono = new Map();
  for (const s of Array.isArray(subjects) ? subjects : []) {
    for (const t of s.topics || []) {
      dono.set(t.id, { s, t });
      if (t.code && !dono.has(t.code)) dono.set(t.code, { s, t });
    }
  }
  const nexoSet = nexoTopics ? new Set(nexoTopics) : null;
  const reservados = new Set([...(Array.isArray(tasks) ? tasks : []), ...(Array.isArray(archivedTasks) ? archivedTasks : [])].map(t => t.id));
  const cargaDia = d => (Array.isArray(tasks) ? tasks : [])
    .filter(t => !t.raw?.arquivadaEm && !idsRemovidos.has(t.id) && t.date === d)
    .reduce((acc, t) => acc + (Number(t.minutes) || 0), 0)
    + restaurar.filter(r => r.data === d).reduce((acc, r) => acc + (Number(r.minutos) || 0), 0)
    + adicionar.filter(a => a.data === d).reduce((acc, a) => acc + a.minutos, 0);

  for (const a of Array.isArray(ajustePlano.adicionar) ? ajustePlano.adicionar : []) {
    const falha = motivo => descartadas.push({ item: a, tipo: 'adicionar', motivo });
    if (adicionar.length >= MAX_AJUSTE_ADICOES) {
      falha(`limite de ${MAX_AJUSTE_ADICOES} novas metas por ajuste`);
      continue;
    }
    const pratica = normalizarPraticaNavegador(a?.pratica);
    if (!pratica) { falha(`tipo de prática "${a?.pratica || '?'}" não suportado`); continue; }
    const topicKey = typeof a?.topicId === 'string' ? a.topicId.trim() : '';
    const info = topicKey ? dono.get(topicKey) : null;
    if (!info && pratica !== 'discursiva') { falha(`assunto "${topicKey || '?'}" fora do edital`); continue; }
    if (pratica === 'nexo' && nexoSet && !nexoSet.has(info.t.id)) {
      falha(`"${info.t.title || info.t.id}" ainda não tem prática no Laboratório Visual NEXO`);
      continue;
    }
    if (typeof a?.data !== 'string' || !iso.test(a.data) || Number.isNaN(Date.parse(a.data + 'T12:00:00Z'))) {
      falha('data inválida');
      continue;
    }
    if (today && a.data < today) { falha('data no passado'); continue; }
    if (a.data >= DATA_PROVA) { falha('data após a prova'); continue; }
    const detalhe = DETALHES_PRATICA_NAVEGADOR[pratica];
    const maxMin = pratica === 'discursiva' ? MAX_MINUTOS_DISCURSIVA : MAX_MINUTOS_AJUSTE;
    const minutosRaw = a?.minutos == null ? detalhe.minutosPadrao : Math.round(Number(a.minutos));
    if (!Number.isFinite(minutosRaw) || minutosRaw < MIN_MINUTOS_AJUSTE || minutosRaw > maxMin) {
      falha(`duração fora de ${MIN_MINUTOS_AJUSTE}–${maxMin} min`);
      continue;
    }
    const slugAlvo = info ? info.t.id : 'geral';
    const baseId = `qbasc-nav-adj-${a.data}-${slugAlvo}-${pratica}`;
    let id = baseId;
    for (let n = 2; reservados.has(id); n++) id = `${baseId}-${n}`;
    reservados.add(id);
    const disponivel = (Number(horas[new Date(a.data + 'T12:00:00Z').getUTCDay()]) || 0) * 60;
    const excedeHoras = disponivel > 0 && cargaDia(a.data) + minutosRaw > disponivel;
    const modoTutor = pratica === 'tutor' && MODOS_TUTOR_VALIDOS.has(a?.modoTutor) ? a.modoTutor : undefined;
    const nodeId = typeof a?.nodeId === 'string' && a.nodeId.trim() ? a.nodeId.trim().slice(0, 180) : undefined;
    const subtopico = typeof a?.subtopico === 'string' && a.subtopico.trim() ? a.subtopico.trim().slice(0, 120) : undefined;
    const tituloCustom = typeof a?.titulo === 'string' ? a.titulo.trim().slice(0, 140) : '';
    const tituloBaseTopico = info ? (info.t.title || info.t.id) : 'Treino de prova discursiva';
    const tituloFinal = pratica === 'discursiva'
      ? (tituloCustom || subtopico || info?.t?.title || 'Treino de prova discursiva')
      : (tituloCustom || (subtopico ? `${subtopico} · ${tituloBaseTopico}`.slice(0, 140) : tituloBaseTopico));
    adicionar.push({
      id,
      subjectId: info ? info.s.id : 'discursiva',
      topicId: info ? info.t.id : null,
      ...(nodeId ? { nodeId } : {}),
      ...(subtopico ? { subtopico } : {}),
      materia: info ? info.s.name : 'Discursiva',
      titulo: tituloFinal,
      pratica,
      tipoTarefa: detalhe.tipoTarefa,
      rotuloPratica: detalhe.rotulo,
      prefixo: detalhe.prefixo,
      icone: detalhe.icone,
      data: a.data,
      minutos: minutosRaw,
      motivo: String(a?.motivo || 'Ajuste solicitado pelo estudante').trim().slice(0, 240),
      ...(modoTutor ? { modoTutor } : {}),
      ...(excedeHoras ? { excedeHoras: true } : {}),
    });
  }

  return {
    adicionar: adicionar.sort((x, y) => x.data.localeCompare(y.data)),
    remover: remover.sort((x, y) => x.data.localeCompare(y.data)),
    restaurar: restaurar.sort((x, y) => x.data.localeCompare(y.data)),
    descartadas,
  };
}

/** Documento de `planejamento` para uma meta criada via ajuste do Navegador. */
export function ajusteMetaRecord(item, today, timestamp) {
  const detalhe = DETALHES_PRATICA_NAVEGADOR[item.pratica] || DETALHES_PRATICA_NAVEGADOR.questoes;
  const tituloBase = item.titulo || item.topicId || 'Treino de prova discursiva';
  const titulo = item.pratica === 'discursiva' && /^discursiva\b/i.test(tituloBase)
    ? tituloBase
    : `${detalhe.prefixo}: ${tituloBase}`;
  return {
    status: 'planejada',
    origem: ORIGEM_NAVEGADOR,
    praticaNavegador: item.pratica,
    criadoEm: timestamp,
    atualizadoEm: timestamp,
    titulo,
    materia: item.materia,
    tipo: detalhe.tipoTarefa,
    data: item.data,
    minutos: item.minutos,
    ...(item.topicId ? { topicId: item.topicId, topico: item.topicId } : {}),
    ...(item.nodeId ? { nodeId: item.nodeId } : {}),
    ...(item.subtopico ? { subtopico: item.subtopico } : {}),
    motivo: item.motivo,
    ...(item.modoTutor ? { modoTutor: item.modoTutor } : {}),
    ...(today ? { semanaRef: referenciaDe(today) } : {}),
  };
}

/** Arquiva uma meta existente (tira do calendário ativo e permite desfazer). */
export const registroArquivada = (task, timestamp) => ({ ...task.raw, arquivadaEm: timestamp, atualizadoEm: timestamp });

/** Restaura uma meta arquivada (no Desfazer ou na restauração pedida ao Navegador). */
export const registroRestaurada = (raw, timestamp, novaData) => ({
  ...raw,
  ...(novaData ? { data: novaData } : {}),
  arquivadaEm: null,
  atualizadoEm: timestamp,
});

/** Tarefas do estudante em atraso que podem ir a um cartão de confirmação. Revisões automáticas ficam de fora. */
export function atrasadasParaConfirmar(tasks = []) {
  const list = tasks.filter(t => t.status === 'late' && !t.auto && !t.raw?.arquivadaEm).sort((a, b) => a.date.localeCompare(b.date));
  return { itens: list.map(t => ({ id: t.id, data: t.date, titulo: t.title || '', materia: t.subject || '', minutos: t.minutes || 0 })),
    automaticasIgnoradas: tasks.filter(t => t.status === 'late' && t.auto).length };
}
export const pedidoDeAtrasadas = texto => /atrasad/i.test(texto || '') && /(retir|remov|tir[ae]|limp|conclu|cumpr|apag|arquiv)/i.test(texto || '');
export const pedidoDePlano = texto => /(montar|gerar|criar|agendar|encaixar|distribuir)\b.*\b(plano|metas|revis[oõ]es|agenda|semana|tempo livre)/i.test(texto || '');

/**
 * Fallback determinístico local caso os provedores de IA estejam indisponíveis:
 * responde perguntas genéricas sobre metodologia, estratégia CEBRASPE, módulos do QBAsc e dados do estudante,
 * sempre sugerindo ações práticas de agente.
 */
export function respostaAgenteLocal({ userMessage = '', diagnostico, topicos, erros, micro = null }) {
  const msg = String(userMessage || '').toLowerCase();
  const prio = diagnostico?.principal;
  const acoes = [];
  if (prio) {
    acoes.push({
      tipo: prio.acao?.tipo === 'nexo' ? 'abrir_nexo' : prio.acao?.tipo === 'mapa' ? 'abrir_mapa' : 'iniciar_questoes',
      rotulo: prio.acao?.tipo === 'nexo' ? `Prática NEXO: ${prio.titulo}` : prio.acao?.tipo === 'mapa' ? `Mapa: ${prio.titulo}` : `Questões: ${prio.titulo}`,
      topicId: prio.topicId,
    });
  } else {
    acoes.push({ tipo: 'iniciar_questoes', rotulo: 'Iniciar bateria diagnóstica' });
  }
  acoes.push({ tipo: 'montar_plano', rotulo: 'Montar plano no tempo livre' });

  if (/feynman|autoexplica/.test(msg)) {
    return {
      resposta: 'O Laboratório Feynman treina sua capacidade de explicar um conceito com suas próprias palavras, sem jargão decorado, expondo imediatamente lacunas de compreensão. É o método mais eficaz quando você erra questões por dúvida conceitual ou troca de fundamento.\n\nPosso abrir o Laboratório Feynman para você agora mesmo no assunto prioritário ou no tópico que estiver estudando.',
      acoes: [{ tipo: 'abrir_feynman', rotulo: 'Abrir Laboratório Feynman', ...(prio ? { topicId: prio.topicId } : {}) }, ...acoes.slice(0, 2)],
    };
  }
  if (/cornell|caderno|anota|resumo/.test(msg)) {
    return {
      resposta: 'O Caderno Cornell divide seu estudo em Pistas (perguntas de evocação), Notas estruturadas e Síntese final. No QBAsc, o Arquiteto pode gerar pistas automáticas e avaliar a cobertura das suas notas frente às fontes do edital.',
      acoes: [{ tipo: 'abrir_cornell', rotulo: 'Abrir Caderno Cornell', ...(prio ? { topicId: prio.topicId } : {}) }, ...acoes.slice(0, 2)],
    };
  }
  if (/flashcard|cart[aã]o|cart[oõ]es|repeti[cç][aã]o espa[cç]ada|srs/.test(msg)) {
    const atrasados = diagnostico?.cartoesAtrasados || 0;
    return {
      resposta: `Os Flashcards usam repetição espaçada para combater a curva do esquecimento, sendo ideais quando a causa dominante do erro é falha de recuperação de memória (prazos, quóruns, competências e listas).${atrasados > 0 ? ` Você tem ${atrasados} ${atrasados === 1 ? 'cartão atrasado' : 'cartões atrasados'} aguardando revisão hoje.` : ''}`,
      acoes: [{ tipo: 'abrir_flashcards', rotulo: atrasados > 0 ? `Revisar ${atrasados} cartões atrasados` : 'Abrir Flashcards', ...(prio ? { topicId: prio.topicId } : {}) }, ...acoes.slice(0, 2)],
    };
  }
  if (/micro|subt[oó]pico|oculto|mascarad|ponto fraco|detalhad/.test(msg)) {
    const listaMicro = (micro?.pontosFracosMicro || []).slice(0, 4);
    if (!listaMicro.length) {
      return {
        resposta: 'Ainda não há acúmulo de erros em subtópicos específicos nos últimos 14 dias para apontar pontos fracos micro ocultos. Conforme você responder mais questões vinculadas a nós do mapa, eu passo a detectar subtópicos críticos mesmo dentro de assuntos com boa média geral.',
        acoes,
      };
    }
    const linhas = listaMicro.map((m, idx) => {
      const acerto = m.acerto != null ? `${Math.round(m.acerto * 100)}%` : '—';
      const macro = m.mascarado && m.acertoTopico != null ? ` (mascarado: assunto geral em ${Math.round(m.acertoTopico * 100)}%)` : '';
      return `${idx + 1}. **${m.subtopico}** (${m.topico}): ${m.E} erros em ${m.validas} itens (${acerto}${m.certezaErros ? `, ${m.certezaErros} com certeza` : ''})${macro}`;
    }).join('\n');
    const top1 = listaMicro[0];
    return {
      resposta: `Na análise micro por subtópico (últimos 14 dias), estes pontos merecem reforço cirúrgico:\n\n${linhas}`,
      acoes: [
        {
          tipo: 'iniciar_questoes',
          rotulo: `Treino micro: ${top1.subtopico.slice(0, 32)}`,
          topicId: top1.topico,
          ...(top1.nodeId ? { nodeId: top1.nodeId } : {}),
          subtopico: top1.subtopico,
        },
        ...(top1.nodeId ? [{ tipo: 'abrir_mapa', rotulo: `Mapa: ${top1.subtopico.slice(0, 32)}`, topicId: top1.topico, nodeId: top1.nodeId, subtopico: top1.subtopico }] : []),
        ...acoes.slice(0, 1),
      ],
    };
  }
  if (/pareto|80\/20|onde estou errando|mecanismo|armadilha|dano l[ií]quido/.test(msg)) {
    const listaDano = (erros?.paretoDano || erros?.pareto || []).slice(0, 3);
    const mecTop = erros?.paretoMecanismos?.[0];
    const mecInfo = mecTop ? CEBRASPE_V1_TAXONOMY[mecTop.codigo] : null;
    const resumoTopicos = listaDano.length
      ? `Seus principais focos de dano líquido (80/20) na semana são: ${listaDano.map((g, idx) => `${idx + 1}. ${g.topico} (dano −${g.dano ?? g.erros}, ${g.erros} erros${g.certeza ? `, ${g.certeza} com certeza` : ''})`).join('; ')}.`
      : 'Ainda não há erros suficientes na semana recente para traçar a curva 80/20.';
    const resumoMec = mecTop
      ? `\n\nNa análise transversal de mecanismos CEBRASPE, a armadilha mais frequente é **${mecTop.codigo} (${mecInfo?.n || mecTop.codigo})** com ${mecTop.erros} erros.${mecInfo?.v ? ` Vacina: ${mecInfo.v}` : ''}`
      : '';
    return {
      resposta: `${resumoTopicos}${resumoMec}`,
      acoes: [
        ...(mecTop?.topicos?.[0] ? [{ tipo: 'abrir_tutor', modoTutor: 'armadilhas', topicId: mecTop.topicos[0], rotulo: `Vacina ${mecTop.codigo} no Tutor` }] : []),
        ...acoes.slice(0, 2),
      ],
    };
  }
  if (/cebraspe|certo|errado|branco|chut|nota l[ií]quida|wilson/.test(msg)) {
    return {
      resposta: 'Na modalidade Certo/Errado do CEBRASPE (1 erro anula 1 acerto), o ponto de equilíbrio matemático é 50% de chance real de acerto. O Navegador calcula o intervalo de confiança de Wilson a 95% em cada assunto: quando o limite inferior supera 50%, a recomendação tática é Marcar; quando o limite superior fica abaixo de 50%, deixar em branco preserva sua nota líquida.',
      acoes: [{ tipo: 'navegar', destino: 'desempenho', rotulo: 'Ver análise de Desempenho' }, ...acoes.slice(0, 2)],
    };
  }
  const resValidas = topicos?.geral?.validas || 0;
  const acertoGeral = topicos?.geral?.acerto != null ? Math.round(topicos.geral.acerto * 100) + '%' : 'sem amostra suficiente';
  const resumoPrio = prio ? `Sua prioridade número 1 agora é **${prio.materia} — ${prio.titulo}** (${prio.motivo}).` : 'Ainda não há prioridades ranqueadas; resolver uma bateria de questões inéditas calibrará seu diagnóstico.';
  return {
    resposta: `Sou O Navegador, seu agente de direção estratégica no QBAsc. Nos últimos 14 dias você registra ${resValidas} primeiras tentativas válidas (acerto de ${acertoGeral}, ${erros?.totalErros || 0} erros na semana). ${resumoPrio}\n\nVocê pode me pedir para analisar matérias, tirar dúvidas sobre métodos de estudo (Feynman, Cornell, Flashcards, NEXO), ajustar suas horas ou montar seu plano da semana.`,
    acoes,
  };
}

/** Síntese determinística do estado cognitivo atual para exibição imediata na bússola do Navegador. */
export function diagnosticarMomentoEstudo({ topicos, erros, cartoes = null, tasks = [], today, horas = [], prioridades = [], micro = null }) {
  const principal = prioridades[0] || null;
  const geral = topicos?.geral || { validas: 0, C: 0, E: 0, certezaN: 0, certezaErros: 0, causas: {} };
  const causasEntries = Object.entries(geral.causas || {}).filter(([, qtd]) => qtd > 0).sort((a, b) => b[1] - a[1]);
  const causaGlobal = causasEntries[0] ? { codigo: causasEntries[0][0], nome: NOMES_CAUSA[causasEntries[0][0]] || causasEntries[0][0], qtd: causasEntries[0][1] } : null;
  const atrasadas = atrasadasParaConfirmar(tasks);
  const dias7 = today ? Array.from({ length: 7 }, (_, i) => addDays(today, i)) : [];
  const minutosLivres7d = dias7.reduce((acc, d) => {
    const disp = (Number(horas[new Date(d + 'T12:00:00Z').getUTCDay()]) || 0) * 60;
    const ocup = tasks.filter(t => !t.raw?.arquivadaEm && t.date === d).reduce((s, t) => s + (Number(t.minutes) || 0), 0);
    return acc + Math.max(0, disp - ocup);
  }, 0);
  const alertaConfianca = geral.certezaErros >= 2
    ? `${geral.certezaErros} erros com alta certeza (${geral.certezaN} marcadas): atenção a armadilhas da banca.`
    : null;
  const alertaCartoes = cartoes?.atrasados > 0
    ? `${cartoes.atrasados} ${cartoes.atrasados === 1 ? 'cartão atrasado' : 'cartões atrasados'} na revisão espaçada.`
    : null;
  return {
    principal,
    causaGlobal,
    alertaConfianca,
    alertaCartoes,
    atrasadasCount: atrasadas.itens.length,
    cartoesAtrasados: cartoes?.atrasados || 0,
    certezaErros: geral.certezaErros || 0,
    minutosLivres7d,
    focoParetoCount: erros?.foco?.length || 0,
    focoDanoCount: (erros?.focoDano || erros?.foco)?.length || 0,
    totalErrosSemana: erros?.totalErros || 0,
    totalDanoSemana: erros?.totalDano || erros?.totalErros || 0,
    mecanismoPrincipal: erros?.paretoMecanismos?.[0]
      ? {
          codigo: erros.paretoMecanismos[0].codigo,
          nome: CEBRASPE_V1_TAXONOMY[erros.paretoMecanismos[0].codigo]?.n || erros.paretoMecanismos[0].codigo,
          erros: erros.paretoMecanismos[0].erros,
          topico: erros.paretoMecanismos[0].topicos?.[0] || null,
        }
      : null,
    microPrincipal: (() => {
      const lista = micro?.pontosFracosMicro || [];
      const escolhido = lista.find(m => m.mascarado) || lista[0];
      if (!escolhido) return null;
      return {
        topico: escolhido.topico,
        nodeId: escolhido.nodeId || null,
        subtopico: escolhido.subtopico,
        erros: escolhido.E,
        validas: escolhido.validas,
        certezaErros: escolhido.certezaErros,
        mascarado: !!escolhido.mascarado,
        acertoPct: pct(escolhido.acerto),
        acertoTopicoPct: pct(escolhido.acertoTopico),
      };
    })(),
    microMascaradosCount: micro?.mascaradosCount || 0,
  };
}

/** Marca como concluída (nunca apaga). Só roda depois do clique do estudante no cartão. */
export const registroConcluida = (task, timestamp) => ({ ...task.raw, status: 'concluida', concluidaEm: timestamp, atualizadoEm: timestamp });

// Modelo Flash que a chave do Arquiteto lista; é só o backup, e QB_GEMINI_MODEL pode substituí-lo.
export const MODELO_BACKUP_PADRAO = 'gemini-flash-latest';

/**
 * Chamada principal na Base44; se ela falhar por qualquer motivo, tenta o backup no Gemini.
 * Se os dois falharem, o erro diz o que aconteceu em cada um. `principal` e `backup` são funções assíncronas.
 */
export async function chamarComBackup({ principal, backup }) {
  let falhaPrincipal;
  try {
    return { reply: await principal(), provider: 'base44', usouBackup: false };
  } catch (error) { falhaPrincipal = error; }
  try {
    return { reply: await backup(), provider: 'gemini', usouBackup: true };
  } catch (falhaBackup) {
    const msg = e => String(e?.message || e || 'erro desconhecido').slice(0, 300);
    throw new Error('A Base44 falhou (' + msg(falhaPrincipal) + ') e o backup no Gemini também (' + msg(falhaBackup) + ').');
  }
}
/** Cognitive suggestion contract: deliberately no write payload, scheduled date or task IDs. */
export function propostaCognitivaNavegador(recommendation) {
  if (!recommendation) return null;
  const { topicId, subjectId, title, next, stage, gaps, rankingReason } = recommendation;
  const porQue = {
    corrigir: 'A última tentativa não demonstrou o critério. Retome a base antes de tentar um caso novo.',
    pista: gaps?.length ? 'Ficou uma lacuna: ' + gaps.join('; ') + '.' : 'Há uma pergunta em andamento com ajuda.',
    evocar: 'Ainda falta uma resposta independente neste subtópico.',
    transferir: 'Há evocação registrada; falta aplicar o critério em um caso novo.',
    revisar: 'Já passou o intervalo recomendado para conferir a retenção.',
    fonte: 'O acervo ainda não sustenta uma correção; confirme o material antes de avaliar o domínio.',
  };
  return { topicId, subjectId, title, action: next, stage, reason: porQue[next],
    rankingReason, block: next === 'fonte' ? null : { minutes: 45, topics: 1, separateBreak: true } };
}
