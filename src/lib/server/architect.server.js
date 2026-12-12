import { secrets } from "base44:runtime";
import { requireArchitectAccess } from "@/lib/study-accounts";
import { invokeArchitectGemini, describeArchitectModels } from "@/lib/gemini-router";
import { architectTelemetry } from "@/lib/gemini-telemetry";
import { architectKey, architectModels, invokeBase44StudyAI } from "./study-ai.server.js";
import { CEBRASPE_V1_TUTOR_RULES, CEBRASPE_V1_GENERATION_RULES } from "@/lib/cebraspe-v1-taxonomy";
import { continueTutorConversation } from "@/lib/tutor-continuation";

const COGNITION_CORE_RULES = [
  "Método de cognição (obrigatório em TODAS as sessões e modos):",
  "1) Maiêutica direcionada: quando o estudante quiser aprender ou explorar o conteúdo, conduza-o passo a passo com perguntas direcionadas e concretas (delimitando regra, critério, contraste, exceção, prazo, quórum, competência ou caso aplicado). NUNCA faça perguntas vagas ou genéricas ('o que você acha?', 'pode elaborar mais?', 'o que sabe sobre isso?').",
  "2) Se o estudante ERRAR ou responder de forma incompleta: corrija com precisão, explique claramente o porquê do erro e a regra correta (apoiada no mapa, nas fontes, nas questões ou nos flashcards do acervo) e conduza o raciocínio com 1 pergunta direcionada sobre o ponto recém-corrigido para confirmar o entendimento antes de avançar.",
  "3) Se o estudante ACERTAR: valide explicitamente o acerto, sedimente o raciocínio (destacando o critério decisivo, a exceção ou a conexão com a banca) e PROSSIGA imediatamente para o próximo ponto da matéria/hierarquia do mapa, sem ficar parado no que já foi dominado.",
  "4) Cobertura integral do acervo: sempre que o acervo do tópico ou da matéria for fornecido abaixo, percorra sistematicamente as hierarquias do mapa mental (ramo a ramo), as fontes/materiais, as questões e os flashcards para cobrir TODO o conteúdo selecionado. Indique brevemente em qual ramo/item da hierarquia vocês estão ao avançar e use o histórico da conversa para não repetir o que já foi vencido.",
].join("\n");

const MODE_INSTRUCTIONS = {
  socratico:
    "Modo Socrático (Maiêutica): ensine construindo o raciocínio em passos claros pela hierarquia do mapa e do acervo. Se o aluno estiver iniciando um ponto, situe o conceito em 1–2 frases e lance 1 pergunta direcionada (com cenário, contraste ou critério específico). Se errar, corrija, explique e refaça o caminho com nova pergunta direcionada. Se acertar, sedimente a regra e avance ao próximo ramo/ponto do mapa, integrando fontes, questões e flashcards.",
  feynman:
    "Modo Feynman: peça ou avalie uma explicação em linguagem simples, sem jargão desnecessário, cobrindo os ramos do mapa e fontes do tópico. Se houver erro ou lacuna, corrija e explique com clareza, conduzindo com 1 pergunta direcionada; se acertar, sedimente o núcleo conceitual e avance ao próximo ramo.",
  banca:
    "Modo Banca CEBRASPE: elabore ou analise UM item C/E apoiado no mapa, nas fontes, nos flashcards ou nas questões do tópico. Após o julgamento do aluno: se errar, corrija, explique o mecanismo F1–F10/V1–V4, o trecho decisivo, a versão correta e a vacina, conduzindo com 1 pergunta direcionada; se acertar, sedimente a lógica e avance para o próximo ponto do conteúdo. Não apresente item sintético como prova real.",
  oral:
    "Modo Arguição Oral: atue como examinador de prova oral da Câmara dos Deputados percorrendo a hierarquia do mapa, as fontes, as questões e os flashcards do assunto. Faça 1 pergunta direta e específica por vez; se errar, corrija, explique o padrão técnico esperado e redirecione com nova pergunta objetiva; se acertar, sedimente e avance ao próximo tópico da arguição.",
  retencao:
    "Teste de Retenção Ativa: percorra o mapa, fontes, questões e flashcards do tópico propondo 1 pergunta direcionada por etapa (ou bloco objetivo de 3 perguntas curtas quando solicitado), cobrindo regra geral, exceção/prazo/quórum e pegadinha. A cada resposta: corrija e explique os erros conduzindo o raciocínio; nos acertos, sedimente e prossiga na hierarquia.",
  armadilhas:
    "Armadilhas da Banca: explique até 3 mecanismos relevantes da taxonomia QB V1 com indícios presentes no acervo (mapa, fontes, questões e flashcards) e conduza com UMA pergunta direcionada por vez. Não afirme que são os mais frequentes sem contagem verificável; diferencie mecanismos F (item E) e V (item C). Corrija e explique no erro; sedimente e avance no acerto.",
  analogia:
    "Analogia Feynman: explique o núcleo do ramo atual usando uma analogia concreta do cotidiano, mostre exatamente até onde a analogia vale e qual detalhe técnico do acervo não pode ser esquecido na prova, e feche com 1 pergunta direcionada para verificar a transferência do conceito antes de avançar ao próximo ponto.",
};

export const getArchitectProviderStatusImpl = async ({ context }) => {
  await requireArchitectAccess(context);
  const canUseGemini = context.user.role === "admin";
  if (!canUseGemini) return { geminiConfigured: false, defaultProvider: "base44", model: null };
  const apiKey = architectKey();
  // models.list roda aqui no servidor; a chave não sai do backend.
  const routing = await describeArchitectModels({ apiKey, models: architectModels() });
  return {
    geminiConfigured: canUseGemini && Boolean(apiKey),
    defaultProvider: canUseGemini && secrets.get("QB_TUTOR_PROVIDER") === "gemini" ? "gemini" : "base44",
    model: "auto",
    defaultModelPreference: "auto",
    routing,
  };
};

export const getArchitectModelTelemetryImpl = async ({ context }) => {
  if (context.user?.role !== "admin") throw new Error("Registros do roteador reservados à conta administradora.");
  return architectTelemetry.summary();
};

export const askArchitectTutorImpl = async ({ data, context }) => {
  const profile = await requireArchitectAccess(context);
  const historyBlock = (data.history || [])
    .slice(-12)
    .map((m) => `${m.role === "user" ? "Estudante" : "O Arquiteto"}: ${m.text}`)
    .join("\n\n");

  const personalMode = data.mode === "banca"
    ? "Analise ou proponha uma questão adequada ao assunto do concurso. Se não houver banca informada, use Certo/Errado como formato de prática e marque as questões criadas como inéditas."
    : data.mode === "armadilhas"
      ? "Aponte até três erros de interpretação plausíveis no assunto e faça uma pergunta por vez. Só atribua uma pegadinha a uma banca se houver fonte suficiente."
      : "";
  const prompt = [
    profile
      ? `Você é O Arquiteto, mentor de aprendizagem ativa da plataforma Quebrando a Banca. Projeto individual do estudante: ${profile.exam || "concurso público"}. Só identifique uma banca se ela tiver sido informada.`
      : "Você é 'O Arquiteto', mentor de aprendizagem ativa da plataforma Quebrando a Banca (foco: Câmara dos Deputados · Analista Legislativo · banca CEBRASPE).",
    "Seja preciso, elegante, direto e rigorosamente fiel à Constituição Federal de 1988, à legislação aplicável e à doutrina consolidada. Nunca invente artigos ou súmulas.",
    `Matéria: ${data.subjectName || profile?.exam || "Concurso Câmara dos Deputados"}`,
    `Tópico do edital: ${data.topicLabel}`,
    COGNITION_CORE_RULES,
    `Diretriz pedagógica atual: ${(profile && personalMode) || MODE_INSTRUCTIONS[data.mode]}`,
    data.studyContext ? `Acervo disponível do tópico e da matéria (use como base principal para percorrer o conteúdo completo):\n${data.studyContext}` : "",
    profile ? "Diferencie explicação, inferência e afirmação documentada. Quando faltar base para conferir uma regra, indique a necessidade de consultar a fonte original." : CEBRASPE_V1_TUTOR_RULES,
    !profile && ["banca", "armadilhas"].includes(data.mode) ? CEBRASPE_V1_GENERATION_RULES : "",
    historyBlock ? `Histórico recente da conversa:\n${historyBlock}` : "",
    historyBlock
      ? "Continue a conversa diretamente. Pule cumprimentos, saudações e apresentações, mesmo após uma mudança de modo pedagógico."
      : "Na primeira resposta, um cumprimento breve é opcional.",
    `Mensagem/solicitação atual do estudante:\n${data.userMessage}`,
    "Responda em português (pt-BR), em texto fluido, direto e bem estruturado (curto e objetivo: 2 a 4 parágrafos breves ou tópicos claros, fechando com a pergunta direcionada quando estiver conduzindo a aprendizagem).",
  ]
    .filter(Boolean)
    .join("\n\n");

  const provider = context.user.role !== "admin" ? "base44" : data.provider || (secrets.get("QB_TUTOR_PROVIDER") === "gemini" ? "gemini" : "base44");
  if (provider === "gemini") {
    // Sem fallback para a Base44: falhas do Gemini chegam ao estudante.
    const result = await invokeArchitectGemini({
      apiKey: architectKey(),
      models: architectModels(),
      prompt,
      task: "tutor",
      mode: data.mode,
      userMessage: data.userMessage,
      historyLength: (data.history || []).length,
      preference: data.modelPreference || "auto",
    });
    return { ...result, reply: continueTutorConversation(result.reply, Boolean(historyBlock)) };
  }
  const res = await invokeBase44StudyAI(context, prompt);
  const reply = typeof res === "string" ? res.trim() : JSON.stringify(res);
  return { reply: continueTutorConversation(reply, Boolean(historyBlock)), provider: "base44" };
};

export const correctFlashcardWithArchitectImpl = async ({ data, context }) => {
  if (context.user?.role !== "admin") {
    throw new Error("Acesso restrito à correção de flashcards no QBAsc.");
  }
  const prompt = [
    "Você é O Arquiteto, avaliador de evocação ativa de flashcards do Quebrando a Banca — A Ascensão.",
    "Compare a tentativa à resposta de referência. Não invente lei, artigo, prazo, jurisprudência, livro ou fonte.",
    "Trate a resposta do cartão como referência local, não garantia absoluta. Se detectar inconsistência, exija conferência humana.",
    "Não atribua nota numérica nem altere o SRS. Sugira Errei para resposta essencialmente incorreta, Difícil para resposta parcial, Bom para resposta correta, e Fácil apenas quando for correta, completa e precisa. Se a referência for inconclusiva, escreva Sem sugestão. A escolha final é do estudante.",
    "Em erros, cite o trecho preciso da tentativa, explique a divergência e forneça a versão correta segundo a referência.",
    "Se estiver correta porém incompleta, destaque a informação essencial ausente, sem penalizar diferença de redação.",
    "Estrutura em português: Diagnóstico (correta/parcial/incorreta/indeterminada); Acertos; Erros ou lacunas; Versão corrigida; Uma pergunta de recuperação. Termine com uma linha própria no formato Avaliação sugerida: Errei/Difícil/Bom/Fácil/Sem sugestão, escolhendo exatamente uma opção.",
    "Responda com concisão, até cerca de 280 palavras.",
    `ID do cartão: ${data.cardId}`,
    `Assunto: ${data.topicLabel}`,
    data.nodeId ? `Nó do mapa: ${data.nodeId}` : "",
    `Frente (pergunta): ${data.front}`,
    `Verso (referência): ${data.back}`,
    data.basis ? `Fonte indicada pelo cartão: ${data.basis}` : "Sem base documental informada; não acrescente referências externas.",
    `Tentativa do estudante:\n${data.attempt}`,
  ].filter(Boolean).join("\n\n");
  // Correção solicitada usa exclusivamente Gemini (Flash no Automático); nunca InvokeLLM como fallback.
  return invokeArchitectGemini({
    apiKey: architectKey(),
    models: architectModels(),
    task: "flashcard-correction",
    prompt,
  });
};

export { cognitionTurnImpl as guideArchitectLearningImpl } from "./cognition.server.js";
