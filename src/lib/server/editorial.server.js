import { preparePersonalQuestionEditorial } from "@/lib/study-accounts";
import { EditorialSuggestionSchema } from "./content-contracts.js";
import { invokeBase44StudyAI } from "./study-ai.server.js";
import { parseEditorialSuggestion } from "@/lib/editorial-overrides";
import { CEBRASPE_V1_GENERATION_RULES } from "@/lib/cebraspe-v1-taxonomy";
import { FLASHCARD_RULES } from "@/lib/flashcard-rules";
import { stripFlashcardContext } from "@/lib/flashcard-standard";

function editorialResponseSchema(kind) {
  const text = { type: "string" };
  const properties = kind === "question"
    ? { statement: text, key: { ...text, enum: ["C", "E"] }, mecanismo: text, trechoDecisivo: text, correcaoMinima: text, explanation: text, basis: text }
    : { front: text, back: text, basis: text };
  return {
    type: "object",
    properties: {
      parecer: text,
      needsHumanReview: { type: "boolean" },
      replacement: { type: "object", properties, required: Object.keys(properties), additionalProperties: false },
    },
    required: ["parecer", "needsHumanReview", "replacement"],
    additionalProperties: false,
  };
}

export const proposeEditorialRevisionImpl = async ({ data, context }) => {
  const personal = context.user.role !== "admin";
  if (personal && data.kind !== "question") throw new Error("Acesso editorial restrito à reformulação de questões.");
  const workspace = personal ? await preparePersonalQuestionEditorial(context, data.content.id) : null;
  const c = workspace ? EditorialSuggestionSchema.shape.content.parse(workspace.content) : data.content;
  if (data.kind === "question" && (!c.statement || !c.key)) throw new Error("Questão inválida para curadoria.");
  if (data.kind === "flashcard" && (!c.front || !c.back)) throw new Error("Flashcard inválido para curadoria.");
  const prompt = [
    "Você é O Arquiteto, curador pedagógico de questões CEBRASPE e cartões de evocação ativa do Quebrando a Banca A Ascensão.",
    "Avalie a queixa com rigor. Não considere automaticamente que o estudante esteja certo.",
    "FONTE: use EXCLUSIVAMENTE o enunciado, o gabarito, o comentário, o verso e a base textual fornecidos. Referência bibliográfica isolada NÃO é evidência do teor de uma lei.",
    "Não crie artigos, jurisprudência, números, prazos ou fontes que não estejam transcritos no conteúdo enviado.",
    "Se não houver suporte textual bastante para alterar uma resposta factual ou gabarito, conserve a resposta/gabarito anterior, proponha somente melhoria de redação e deixe needsHumanReview=true.",
    "Se houver ambiguidade não resolvida, sinalize no parecer e deixe needsHumanReview=true. Não invente correção para preencher campos.",
    "Questão: preserve padrão Certo/Errado, teste uma regra, com uma resposta inequívoca; comentário aponta trecho decisivo; item errado inclui versão correta por extenso quando comprovável.",
    CEBRASPE_V1_GENERATION_RULES,
    "Flashcard: proponha apenas UM cartão neste fluxo, sem novos IDs. Se o cartão original mistura duas ideias, escolha a principal e explique no parecer que o restante precisa de outro cartão.",
    data.kind === "flashcard" ? FLASHCARD_RULES : "",
    data.kind === "flashcard" ? "Matéria e assunto ficam nos metadados do cabeçalho; NÃO escreva prefixo 'Matéria · Assunto:' no início da frente." : "",
    "Preserve o vínculo com o mesmo assunto e nó, e não afirme proveniência de prova real quando um enunciado tiver sido reescrito.",
    "Preencha os campos do formato solicitado. Em parecer, justifique a mudança em até três frases. Em basis, mantenha a referência original ou use uma string vazia quando ela estiver ausente.",
    data.kind === "question"
      ? [
          "Em replacement, informe: enunciado; gabarito (C ou E); mecanismo (código da taxonomia QB V1: F1–F10 se o gabarito for E, V1–V4 se for C, o mecanismo realmente aplicado); trechoDecisivo (trecho LITERAL dos textos fornecidos que decide o item; string vazia se nenhum texto fornecido o contiver); correcaoMinima; comentário; referência.",
          "correcaoMinima: a menor alteração que inverteria o gabarito. Em item E, a versão correta por extenso. Em item C, a menor mudança que o tornaria Errado, com o código F dessa falsificação (por exemplo, trocar um prazo ou um quórum, ou generalizar com 'sempre').",
          "Comentário: no mínimo duas frases completas. Primeira: o veredito e a regra, citando o dispositivo ou o trecho quando constar nos textos fornecidos. Segunda: em item C, por que ele parece errado e mesmo assim está certo; em item E, onde está o erro e qual é a versão correta. Não repita a referência no lugar do comentário e não reescreva o enunciado como se fosse explicação.",
          "Se os textos fornecidos não bastam para explicar com segurança, escreva o melhor comentário possível apenas com eles, aponte a lacuna no parecer e mantenha needsHumanReview=true. Nunca invente artigo, prazo, quórum ou fonte.",
        ].join("\n")
      : "Em replacement, informe uma frente direta, um verso conciso e a referência.",
    `Tipo: ${data.kind === "question" ? "questão CEBRASPE C/E" : "flashcard"}`,
    `Assunto: ${workspace?.topicLabel ?? data.topicLabel}`,
    `Problema: ${data.issue}`,
    `Observação do estudante: ${data.note || "Nenhuma"}`,
    `ID de origem: ${c.id}; Nó: ${c.node || "não vinculado"}`,
    data.kind === "question"
      ? `ENUNCIADO ORIGINAL: ${c.statement}\nGABARITO ORIGINAL: ${c.key}\nCOMENTÁRIO ORIGINAL: ${c.explanation || "ausente"}\nREFERÊNCIA ORIGINAL: ${c.basis || "ausente"}\nMECANISMO ORIGINAL: ${c.mecanismo || "ausente"}\nTRECHO DECISIVO ORIGINAL: ${c.trechoDecisivo || "ausente"}\nCORREÇÃO MÍNIMA ORIGINAL: ${c.correcaoMinima || "ausente"}\nORIGEM: ${c.origin || "não informada"}`
      : `FRENTE ORIGINAL: ${c.front}\nVERSO ORIGINAL: ${c.back}\nFONTE ORIGINAL: ${c.basis || "ausente"}`,
  ].filter(Boolean).join("\n\n");
  const result = await invokeBase44StudyAI(context, prompt, editorialResponseSchema(data.kind));
  const proposal = parseEditorialSuggestion(typeof result === "string" ? result : JSON.stringify(result), data.kind);
  if (data.kind === "flashcard") {
    proposal.replacement.front = stripFlashcardContext(proposal.replacement.front, data.subjectName, data.topicLabel);
  }
  return workspace ? { ...proposal, baseRevision: workspace.baseRevision } : proposal;
};
