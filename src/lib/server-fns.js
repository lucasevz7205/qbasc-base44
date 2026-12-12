import { listCognitionImpl, readCognitionImpl } from "./server/cognition.server.js";
import { createServerFn } from "@tanstack/react-start";
import { z } from "zod";
import { requireUser } from "@/lib/auth-middleware";
import { MODEL_PREFERENCES } from "@/lib/gemini-router";
import { notebookBody, notebookNotes } from "@/lib/cornell-assessment";
import { FEYNMAN_AUDIENCES, FEYNMAN_SCOPE_LIMITS, FEYNMAN_SOURCE_LIMITS } from "@/lib/feynman-scope";
import { EditorialSuggestionSchema, GenerateFlashcardsSchema, GenerateMindMapGanSchema, PersonalMapGanSchema } from "./server/content-contracts.js";
import { guideArchitectLearningImpl, getArchitectProviderStatusImpl, getArchitectModelTelemetryImpl, askArchitectTutorImpl, correctFlashcardWithArchitectImpl } from "./server/architect.server.js";
import { askNavegadorPlannerImpl } from "./server/navegador.server.js";
import { proposeEditorialRevisionImpl } from "./server/editorial.server.js";
import { evaluateFeynmanExplanationImpl, listFeynmanDueImpl } from "./server/feynman.server.js";
import { evaluateMapEvocationImpl } from "./server/evocation.server.js";
import { explainMapKeywordImpl } from "./server/keyword-explain.server.js";
import { generateCornellCuesImpl, assessCornellNotebookImpl } from "./server/cornell.server.js";
import { extractMaterialTextImpl, generateFlashcardsFromMaterialImpl, generateMindMapFlashcardsImpl } from "./server/materiais.server.js";
import { generateMindMapGanQuestionsImpl } from "./server/gan.server.js";

// As declarações permanecem neste arquivo: o TanStack associa o endereço RPC ao caminho e ao nome.

export const getServerTime = createServerFn({ method: "GET" }).handler(async () => ({
  now: new Date().toISOString(),
}));

const TutorInputSchema = z.object({
  mode: z.enum([
    "socratico",
    "feynman",
    "banca",
    "oral",
    "retencao",
    "armadilhas",
    "analogia",
  ]),
  subjectName: z.string().max(200).optional(),
  topicLabel: z.string().min(1).max(300),
  userMessage: z.string().min(1).max(3000),
  studyContext: z.string().max(26000).optional(),
  provider: z.enum(["gemini", "base44"]).optional(),
  modelPreference: z.enum(MODEL_PREFERENCES).optional(),
  history: z
    .array(
      z.object({
        role: z.enum(["user", "tutor"]),
        text: z.string().max(3000),
      }),
    )
    .max(16)
    .optional(),
});

export const getArchitectProviderStatus = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async args => getArchitectProviderStatusImpl(args));

/** Registros operacionais do roteador (instância atual), só para o administrador. */
export const getArchitectModelTelemetry = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async args => getArchitectModelTelemetryImpl(args));

export const askArchitectTutor = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(TutorInputSchema)
  .handler(async args => askArchitectTutorImpl(args));

const PlannerInputSchema = z.object({
  resumo: z.record(z.string(), z.any()).refine(v => JSON.stringify(v).length <= 60000, "Resumo grande demais."),
  userMessage: z.string().trim().min(1).max(1500),
  history: z.array(z.object({ role: z.enum(["user", "tutor"]), text: z.string().max(3000) })).max(16).optional(),
});

/**
 * Assistente de planejamento do Navegador. Só devolve texto e propostas; não escreve em nenhuma coleção.
 * Chamada principal na Base44 (InvokeLLM); se falhar, backup no Gemini. Restrito à conta administradora.
 */
export const askNavegadorPlanner = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(PlannerInputSchema)
  .handler(async args => askNavegadorPlannerImpl(args));

/**
 * Curadoria sob demanda: a IA propõe; o estudante revisa e aprova em outra ação.
 * Não escreve no banco nem chama InvokeLLM como fallback.
 */
export const proposeEditorialRevision = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(EditorialSuggestionSchema)
  .handler(async args => proposeEditorialRevisionImpl(args));

const FlashcardCorrectionSchema = z.object({
  cardId: z.string().min(1).max(160),
  topicLabel: z.string().min(1).max(300),
  front: z.string().min(1).max(2400),
  back: z.string().min(1).max(5000),
  basis: z.string().max(2000).optional().default(""),
  nodeId: z.string().max(180).optional().default(""),
  attempt: z.string().trim().min(8).max(3000),
});

/**
 * Correção explícita da tentativa, sem modificar flashcard, gabarito ou SRS.
 */
export const correctFlashcardWithArchitect = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(FlashcardCorrectionSchema)
  .handler(async args => correctFlashcardWithArchitectImpl(args));

const FeynmanInputSchema = z.object({
  audience: z.enum(Object.keys(FEYNMAN_AUDIENCES)).default("peer"),
  topicLabel: z.string().min(1).max(FEYNMAN_SCOPE_LIMITS.topic),
  subjectLabel: z.string().min(1).max(FEYNMAN_SCOPE_LIMITS.subject).optional(),
  subjectId: z.string().min(1).max(60).optional(),
  topicId: z.string().min(1).max(160),
  node: z.object({
    id: z.string().min(1).max(250),
    label: z.string().min(1).max(FEYNMAN_SCOPE_LIMITS.node),
    path: z.array(z.string().min(1).max(FEYNMAN_SCOPE_LIMITS.node)).min(1).max(FEYNMAN_SCOPE_LIMITS.path),
    summary: z.string().max(FEYNMAN_SCOPE_LIMITS.summary).optional(),
  }).optional(),
  sources: z.array(z.string().min(1).max(FEYNMAN_SOURCE_LIMITS.label)).max(FEYNMAN_SOURCE_LIMITS.count).optional(),
  explanation: z.string().min(15).max(5000),
});

export const evaluateFeynmanExplanation = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(FeynmanInputSchema)
  .handler(async args => evaluateFeynmanExplanationImpl(args));

const MapEvocationInputSchema = z.object({
  subjectLabel: z.string().max(200).optional(),
  topicId: z.string().min(1).max(120),
  topicLabel: z.string().max(300).optional(),
  node: z.object({
    id: z.string().min(1).max(250),
    label: z.string().min(1).max(300),
    path: z.array(z.string().min(1).max(300)).min(1).max(12),
    summary: z.string().max(8000).optional(),
  }),
  prime: z.string().max(300).optional(),
  keywords: z.array(z.string().min(1).max(200)).min(1).max(8),
  answer: z.string().trim().min(3).max(3000),
  attemptNo: z.number().int().min(1).max(50),
});

/** Evocação no mapa mental: O Arquiteto corrige pelo sentido e dá pistas sem entregar o termo. */
export const evaluateMapEvocation = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(MapEvocationInputSchema)
  .handler(async args => evaluateMapEvocationImpl(args));

const MapKeywordExplainInputSchema = z.object({
  subjectLabel: z.string().max(300).optional(),
  topicId: z.string().max(250).optional(),
  topicLabel: z.string().max(300).optional(),
  node: z.object({
    id: z.string().min(1).max(250),
    label: z.string().min(1).max(300),
    path: z.array(z.string().min(1).max(300)).min(1).max(12),
    summary: z.string().min(1).max(8000),
    example: z.string().max(4000).optional(),
    trap: z.string().max(4000).optional(),
  }),
  prime: z.string().max(300).optional(),
  keyword: z.string().trim().min(1).max(200),
  depth: z.string().max(4000).optional(),
});

/** Rótulo tocado no resumo: O Arquiteto explica o trecho no contexto do nó, só com o material do nó. */
export const explainMapKeyword = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(MapKeywordExplainInputSchema)
  .handler(async args => explainMapKeywordImpl(args));

/** Recortes que o estudante já explicou e deve reexplicar de memória hoje (1, 3 e 7 dias). */
export const listFeynmanDue = createServerFn({ method: "GET" })
  .middleware([requireUser])
  .handler(async args => listFeynmanDueImpl(args));

const CornellInputSchema = z.object({
  topicLabel: z.string().min(1).max(300),
  notes: z.string().min(15).max(8000),
});

export const generateCornellCues = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(CornellInputSchema)
  .handler(async args => generateCornellCuesImpl(args));

const CornellAssessmentInputSchema = z.object({
  topicLabel: z.string().trim().min(1).max(300),
  notebook: z.object({
    notes: z.string().max(40000), cues: z.string().max(40000), summary: z.string().max(40000),
    pairs: z.array(z.object({ title: z.string().max(40000), cue: z.string().max(40000), note: z.string().max(40000) })).max(100),
    linkedSummary: z.string().max(40000),
  }).refine(value => notebookBody(value).length <= 40000 && notebookNotes(value).length >= 15, 'Desenvolva uma nota ou síntese; o caderno deve ter até 40 mil caracteres.'),
  map: z.array(z.object({ label: z.string().max(140), parent: z.string().max(80) })).max(100),
  sources: z.array(z.object({
    id: z.string().min(1).max(100), title: z.string().min(1).max(300),
    kind: z.string().min(1).max(80), text: z.string().min(1).max(8000),
  })).max(10).refine(value => value.reduce((sum, source) => sum + source.text.length, 0) <= 22000 &&
    new Set(value.map(source => source.id)).size === value.length, 'Fontes repetidas ou contexto excessivo.'),
  contextLimited: z.boolean(),
  tentativa: z.object({
    pergunta: z.string().trim().min(10).max(800), resposta: z.string().trim().min(10).max(3000),
    confianca: z.union([z.literal(1), z.literal(2), z.literal(3)]),
  }).optional(),
});

// Parecer sob demanda: analisa uma cópia do caderno e do acervo selecionado.
// Mantém a mesma permissão do Cornell; nenhuma escrita ou fallback Base44.
export const assessCornellNotebook = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(CornellAssessmentInputSchema)
  .handler(async args => assessCornellNotebookImpl(args));

const ExtractMaterialSchema = z.object({
  file_uri: z.string().min(1).max(1000),
  topicLabel: z.string().max(300).optional(),
});

export const extractMaterialText = createServerFn({ method: "POST" })
  .validator(ExtractMaterialSchema)
  .handler(async args => extractMaterialTextImpl(args));

export const generateFlashcardsFromMaterial = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(GenerateFlashcardsSchema)
  .handler(async args => generateFlashcardsFromMaterialImpl(args));

export const generateMindMapFlashcards = createServerFn({ method: 'POST' })
  .middleware([requireUser])
  .validator(z.union([PersonalMapGanSchema, GenerateMindMapGanSchema]))
  .handler(async args => generateMindMapFlashcardsImpl(args));

export const generateMindMapGanQuestions = createServerFn({ method: "POST" })
  .middleware([requireUser])
  .validator(z.union([PersonalMapGanSchema, GenerateMindMapGanSchema]))
  .handler(args => generateMindMapGanQuestionsImpl(args));
const cognitionTopic = z.object({ topicId: z.string().trim().min(1).max(160) });
const cognitionRequest = cognitionTopic.extend({
  requestId: z.uuid(), cursor: z.union([z.literal(""), z.uuid()]),
});
export const readCognition = createServerFn({ method: "GET" })
  .middleware([requireUser]).validator(cognitionTopic.strict()).handler(readCognitionImpl);
export const listCognition = createServerFn({ method: "GET" })
  .middleware([requireUser]).handler(listCognitionImpl);
export const advanceCognition = createServerFn({ method: "POST" })
  .middleware([requireUser]).validator(z.discriminatedUnion("command", [
    cognitionRequest.extend({ command: z.literal("next"), feynman: z.boolean().optional() }).strict(),
    cognitionRequest.extend({ command: z.literal("hint") }).strict(),
    cognitionRequest.extend({ command: z.literal("respond"), answer: z.string().trim().min(2).max(3000) }).strict(),
  ])).handler(guideArchitectLearningImpl);
