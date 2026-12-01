import { secrets } from "base44:runtime";
import { invokeArchitectGemini } from "@/lib/gemini-router";
import { architectKey, architectModels, invokeBase44StudyAI } from "./study-ai.server.js";
import { requireArchitectAccess, preparePersonalMapGan, prepareGanSourcePassages } from "@/lib/study-accounts";
import { GenerateMindMapGanSchema } from "./content-contracts.js";
import { runFlashcardGenerationPipeline } from "@/lib/flashcard-pipeline";

function parseProviderJson(raw) {
  if (raw && typeof raw === "object") return raw;
  const text = String(raw || "").trim();
  const unwrapped = text.replace(/^```(?:json)?\s*/i, "").replace(/\s*```$/, "");
  const start = unwrapped.indexOf("{");
  const end = unwrapped.lastIndexOf("}");
  if (start < 0 || end <= start) throw new Error("O provedor não retornou um JSON válido.");
  return JSON.parse(unwrapped.slice(start, end + 1));
}

function resolveFlashcardProvider(context, requestedProvider) {
  const canUseGemini = context.user?.role === "admin" && Boolean(architectKey());
  if (!canUseGemini) return "base44";
  if (requestedProvider === "gemini" || requestedProvider === "base44") return requestedProvider;
  const configured = (secrets.get("QB_FLASHCARD_PROVIDER") || secrets.get("QB_TUTOR_PROVIDER") || "").trim().toLowerCase();
  return configured === "gemini" ? "gemini" : "base44";
}

function makeFlashcardProviderAdapter(context, provider) {
  return async ({ prompt, schema, stage }) => {
    if (provider === "gemini") {
      const { reply } = await invokeArchitectGemini({
        apiKey: architectKey(),
        models: architectModels(),
        task: stage === "revisao_independente_cega" ? "flashcard-blind-review" : "flashcard-generation",
        prompt,
        responseJsonSchema: schema,
        maxOutputTokens: 6000,
      });
      return parseProviderJson(reply);
    }
    const res = await invokeBase44StudyAI(context, prompt, schema);
    return parseProviderJson(res);
  };
}

export const extractMaterialTextImpl = async ({ data, context }) => {
  const base44 = context.getBase44();
  const { signed_url } = await base44.asServiceRole.integrations.Core.CreateFileSignedUrl({
    file_uri: data.file_uri,
    expires_in: 300,
  });

  const prompt = [
    "Extraia e organize com fidelidade o texto de estudo contido no arquivo enviado (imagem, página digitalizada ou PDF).",
    data.topicLabel ? `Contexto do tópico: ${data.topicLabel}.` : "",
    "Corrija apenas quebras de linha quebradas por OCR, mantendo a redação técnica, artigos de lei e conceitos exatos. Retorne somente o texto extraído limpo.",
  ]
    .filter(Boolean)
    .join("\n\n");

  const res = await base44.asServiceRole.integrations.Core.InvokeLLM({
    prompt,
    file_urls: [signed_url],
  });

  return {
    text: typeof res === "string" ? res.trim() : JSON.stringify(res),
  };
};

export const generateFlashcardsFromMaterialImpl = async ({ data, context }) => {
  await requireArchitectAccess(context);
  const provider = resolveFlashcardProvider(context, data.provider);
  const invokeProvider = makeFlashcardProviderAdapter(context, provider);
  return runFlashcardGenerationPipeline({
    invokeGenerator: invokeProvider,
    invokeReviewer: invokeProvider,
    generatorProvider: provider,
    reviewerProvider: provider,
    topicId: data.topicId,
    topicLabel: data.topicLabel,
    subjectName: data.subjectName || "",
    sourceText: data.sourceText,
    existingCards: data.existingCards,
    count: data.count || 4,
    idPrefix: "scanner-card",
  });
};

export const generateMindMapFlashcardsImpl = async ({ data: request, context }) => {
  const personal = context.user.role === 'admin' ? null : await preparePersonalMapGan(context, request);
  const data = personal ? personal.data : GenerateMindMapGanSchema.parse(request);
  const node = data.mapa.nodes.find(item => item.id === data.targetNodeId);
  if (!node) throw new Error('Nó do mapa não localizado.');
  const sources = await prepareGanSourcePassages(context, data);
  const nodeSourceText = [node.summary, node.example, data.sourceContext].filter(Boolean).join('\n').slice(0, 8000);
  const totalLength = nodeSourceText.trim().length + sources.reduce((sum, entry) => sum + (entry.texto?.length || 0), 0);
  if (totalLength < 20) {
    throw new Error('Este nó precisa de um resumo ou de uma fonte textual para gerar flashcards.');
  }
  const provider = resolveFlashcardProvider(context, data.provider);
  const invokeProvider = makeFlashcardProviderAdapter(context, provider);
  return runFlashcardGenerationPipeline({
    invokeGenerator: invokeProvider,
    invokeReviewer: invokeProvider,
    generatorProvider: provider,
    reviewerProvider: provider,
    topicId: data.topicId,
    topicLabel: data.topicTitle,
    subjectName: data.subjectName || '',
    targetNodeId: data.targetNodeId,
    nodeLabel: node.label,
    mapa: data.mapa,
    sources,
    sourceText: nodeSourceText,
    existingCards: data.existingCards || [],
    count: data.count || 4,
    idPrefix: 'node-card',
  });
};
