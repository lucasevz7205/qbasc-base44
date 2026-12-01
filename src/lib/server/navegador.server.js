import { secrets } from "base44:runtime";
import { architectKey, invokeBase44StudyAI } from "./study-ai.server.js";
import { invokeGeminiTutor } from "@/lib/gemini-tutor";
import { plannerPrompt, lerRespostaPlanner, chamarComBackup, MODELO_BACKUP_PADRAO, PLANNER_SCHEMA } from "@/lib/navegador-planner";

export const askNavegadorPlannerImpl = async ({ data, context }) => {
  if (context.user?.role !== "admin") throw new Error("O assistente de planejamento ainda não está liberado para esta conta.");
  const prompt = plannerPrompt({ resumo: data.resumo, history: data.history, userMessage: data.userMessage });
  const result = await chamarComBackup({
    principal: () => invokeBase44StudyAI(context, prompt, PLANNER_SCHEMA),
    backup: () => invokeGeminiTutor({
      apiKey: architectKey(), model: secrets.get("QB_GEMINI_MODEL")?.trim() || MODELO_BACKUP_PADRAO,
      prompt, responseJsonSchema: PLANNER_SCHEMA, maxOutputTokens: 2500, timeoutMs: 60000,
    }).then(r => r.reply),
  });
  return { ...lerRespostaPlanner(result.reply, { somenteExplicacao: Array.isArray(data.resumo.prioridadesCalculadas) }), provider: result.provider, usouBackup: result.usouBackup };
};
