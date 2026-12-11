import { z } from "zod";

export const EditorialSuggestionSchema = z.object({
  kind: z.enum(["question", "flashcard"]),
  issue: z.enum(["formulacao", "gabarito", "fundamentacao", "desatualizacao", "outro"]),
  note: z.string().max(500).optional().default(""),
  topicLabel: z.string().min(1).max(300),
  subjectName: z.string().trim().max(200).optional(),
  content: z.object({
    id: z.string().min(1).max(160),
    front: z.string().max(2600).optional(),
    back: z.string().max(6000).optional(),
    statement: z.string().max(4000).optional(),
    key: z.enum(["C", "E"]).optional(),
    explanation: z.string().max(6500).optional(),
    basis: z.string().max(2000).optional(),
    origin: z.string().max(300).optional(),
    node: z.string().max(200).optional(),
    mecanismo: z.string().max(12).optional(),
    trechoDecisivo: z.string().max(600).optional(),
    correcaoMinima: z.string().max(800).optional(),
  }),
});

const ExistingCardPeerSchema = z.object({
  id: z.string().max(160).optional(),
  front: z.string().max(600),
  back: z.string().max(1200).optional().default(""),
});

export const GenerateFlashcardsSchema = z.object({
  topicId: z.string().max(160).optional().default(""),
  topicLabel: z.string().min(1).max(300),
  subjectName: z.string().trim().max(200).optional(),
  sourceText: z.string().min(20).max(10000),
  count: z.number().int().min(1).max(8).optional(),
  provider: z.enum(["base44", "gemini"]).optional(),
  existingCards: z.array(ExistingCardPeerSchema).max(200).optional().default([]),
});

const GanNodeSchema = z.object({
  id: z.string().min(1).max(160),
  parent: z.string().max(160).nullable().optional(),
  label: z.string().min(1).max(240),
  summary: z.string().max(1500).optional(),
  example: z.string().max(1000).optional(),
});

// Quantos itens de cada nível o lote deve trazer (regra 3-2-1 ou um nível só, escolhido no Arquiteto).
export const DifficultyMixSchema = z.object({
  facil: z.number().int().min(0).max(6),
  medio: z.number().int().min(0).max(6),
  dificil: z.number().int().min(0).max(6),
}).strict();

export const KeyMixSchema = z.object({
  C: z.number().int().min(0).max(6),
  E: z.number().int().min(0).max(6),
}).strict();

export const GenerateMindMapGanSchema = z.object({
  topicId: z.string().min(1).max(160),
  topicTitle: z.string().min(1).max(300),
  subjectName: z.string().max(200).optional(),
  targetNodeId: z.string().min(1).max(160),
  targetNodeLabel: z.string().min(1).max(240),
  targetNodePath: z.array(z.string().max(240)).max(12).optional(),
  count: z.number().int().min(1).max(6).optional(),
  dificuldades: DifficultyMixSchema.optional(),
  keyMix: KeyMixSchema.optional(),
  provider: z.enum(["base44", "gemini"]).optional(),
  existingCards: z.array(ExistingCardPeerSchema).max(200).optional().default([]),
  mapa: z.object({
    id: z.string().max(200).optional(),
    title: z.string().max(300).optional(),
    nodes: z.array(GanNodeSchema).min(1).max(120),
  }),
  sourceContext: z.string().max(8000).optional(),
});

export const PersonalMapGanSchema = GenerateMindMapGanSchema.pick({ topicId: true, count: true, dificuldades: true, keyMix: true })
  .extend({ targetNodeId: z.string().min(1).max(250) })
  .extend({ queue: z.boolean().optional() }).strict();