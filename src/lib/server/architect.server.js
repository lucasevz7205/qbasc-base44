import { secrets } from "base44:runtime";
import { requireArchitectAccess } from "@/lib/study-accounts";
import { invokeArchitectGemini, describeArchitectModels } from "@/lib/gemini-router";
import { architectTelemetry } from "@/lib/gemini-telemetry";
import { architectKey, architectModels, invokeBase44StudyAI } from "./study-ai.server.js";
import { CEBRASPE_V1_TUTOR_RULES, CEBRASPE_V1_GENERATION_RULES } from "@/lib/cebraspe-v1-taxonomy";
import { continueTutorConversation } from "@/lib/tutor-continuation";

const MODE_INSTRUCTIONS = {
  socratico:
    "Modo Socrático: não entregue a resposta pronta de imediato. Conduza o aluno com 1 ou 2 perguntas incisivas que o façam evocar a regra constitucional/legal ou identificar a premissa central, validando o que ele já demonstrou saber.",
  feynman:
    "Modo Feynman: peça ou avalie uma explicação em linguagem simples, sem jargão desnecessário para a matéria do tópico, apontando eventuais lacunas conceituais e sugerindo uma analogia clara.",
  banca:
    "Modo Banca CEBRASPE: elabore ou analise UM item inédito C/E, indicando após o julgamento o mecanismo F1–F10 ou V1–V4 da taxonomia QB V1, o trecho decisivo, a versão correta para um item E e a vacina. Não apresente item sintético como prova real.",
  oral:
    "Modo Arguição Oral: atue como examinador de prova oral da Câmara dos Deputados. Faça uma pergunta direta de arguição ou avalie a resposta oral/escrita do candidato quanto à precisão técnica, estrutura e concisão.",
  retencao:
    "Teste de Retenção Ativa: proponha 3 perguntas rápidas de evocação ativa (sem consulta) cobrindo: 1) regra geral/conceito, 2) exceção ou prazo/quórum, e 3) pegadinha clássica de prova sobre o tópico.",
  armadilhas:
    "Armadilhas da Banca: explique até 3 mecanismos relevantes da taxonomia QB V1 com indícios presentes na fonte e faça UMA pergunta de cada vez. Não afirme que são os mais frequentes sem contagem verificável; diferencie mecanismos F (item E) e V (item C).",
  analogia:
    "Analogia Feynman: explique o núcleo do tópico usando uma analogia concreta do cotidiano e, ao final, mostre exatamente até onde a analogia funciona e qual o detalhe técnico (regra, exceção, prazo, definição ou comando, conforme a matéria) que não pode ser esquecido na prova.",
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
    .slice(-10)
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
    `Diretriz pedagógica atual: ${(profile && personalMode) || MODE_INSTRUCTIONS[data.mode]}`,
    profile ? "Diferencie explicação, inferência e afirmação documentada. Quando faltar base para conferir uma regra, indique a necessidade de consultar a fonte original." : CEBRASPE_V1_TUTOR_RULES,
    !profile && ["banca", "armadilhas"].includes(data.mode) ? CEBRASPE_V1_GENERATION_RULES : "",
    historyBlock ? `Histórico recente da conversa:\n${historyBlock}` : "",
    historyBlock
      ? "Continue a conversa diretamente. Pule cumprimentos, saudações e apresentações, mesmo após uma mudança de modo pedagógico."
      : "Na primeira resposta, um cumprimento breve é opcional.",
    `Mensagem/solicitação atual do estudante:\n${data.userMessage}`,
    "Responda em português (pt-BR), em texto fluido e bem estruturado (máximo de 2 a 3 parágrafos curtos ou tópicos objetivos).",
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
