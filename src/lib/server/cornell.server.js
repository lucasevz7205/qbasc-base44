import { invokeArchitectGemini } from "@/lib/gemini-router";
import { architectKey, architectModels } from "./study-ai.server.js";
import { parseCornellGemini } from "@/lib/cornell-gemini";
import { CORNELL_ASSESSMENT_SCHEMA, cornellAssessmentPrompt, normalizeCornellAssessment } from "@/lib/cornell-assessment";

export const generateCornellCuesImpl = async ({ data, context }) => {
  if (context.user?.role !== "admin") throw new Error("Acesso ao caderno Cornell reservado à conta administradora.");
  const prompt = [
    "Você é 'O Arquiteto', especialista no método Cornell de anotações para concursos de alto nível (Câmara dos Deputados · CEBRASPE).",
    `Com base nas anotações do estudante sobre "${data.topicLabel}", gere:`,
    "1) cues: de 4 a 6 perguntas curtas de evocação ativa (pistas para a coluna da esquerda do Caderno Cornell) sobre conceitos efetivamente escritos nas notas.",
    "2) summary: uma síntese de 2 a 3 frases condensando a ideia central das notas para o rodapé do Caderno Cornell.",
    "Não invente normas, prazos, quóruns, competências, fontes ou referências que não apareçam explicitamente nas notas. Não consulte outras fontes.",
    "Responda SOMENTE um JSON válido no formato: {\"cues\":[\"pergunta 1\",\"pergunta 2\"],\"summary\":\"síntese\"}.",
    `Anotações do estudante:\n"""\n${data.notes}\n"""`,
  ].join("\n\n");

  // Gemini externo, mediante ação explícita. Não há fallback para créditos Base44.
  const result = await invokeArchitectGemini({
    apiKey: architectKey(),
    models: architectModels(),
    task: "cornell-cues",
    prompt,
  });
  return parseCornellGemini(result.reply);
};

export const assessCornellNotebookImpl = async ({ data, context }) => {
  if (context.user?.role !== "admin") throw new Error("Acesso ao caderno Cornell reservado à conta administradora.");
  const result = await invokeArchitectGemini({
    apiKey: architectKey(), models: architectModels(), task: "cornell-assessment",
    prompt: cornellAssessmentPrompt(data), responseJsonSchema: CORNELL_ASSESSMENT_SCHEMA,
    maxOutputTokens: 6000, timeoutMs: 90000,
  });
  return { ...normalizeCornellAssessment(result.reply, data), provider: "gemini" };
};
