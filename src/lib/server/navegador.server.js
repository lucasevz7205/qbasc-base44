import { secrets } from "base44:runtime";
import { architectKey, architectModels, invokeBase44StudyAI } from "./study-ai.server.js";
import { invokeGeminiTutor } from "@/lib/gemini-tutor";
import { invokeArchitectGemini, supportsStructuredOutput } from "@/lib/gemini-router";
import { plannerPrompt, lerRespostaPlanner, chamarComBackup, MODELO_BACKUP_PADRAO, PLANNER_SCHEMA } from "@/lib/navegador-planner";

export const askNavegadorPlannerImpl = async ({ data, context }) => {
  if (context.user?.role !== "admin") throw new Error("O assistente de planejamento ainda não está liberado para esta conta.");
  const prompt = plannerPrompt({ resumo: data.resumo, history: data.history, userMessage: data.userMessage });
  const result = await chamarComBackup({
    principal: () => invokeBase44StudyAI(context, prompt, PLANNER_SCHEMA),
    backup: async () => {
      const apiKey = architectKey();
      const customModel = secrets.get("QB_GEMINI_MODEL")?.trim();
      if (customModel) {
        const r = await invokeGeminiTutor({
          apiKey, model: customModel, prompt,
          jsonReply: true,
          ...(supportsStructuredOutput(customModel) ? { responseJsonSchema: PLANNER_SCHEMA } : {}),
          maxOutputTokens: 2500, timeoutMs: 60000,
        });
        return r.reply;
      }
      try {
        const r = await invokeArchitectGemini({
          apiKey, models: architectModels(), task: "navegador-planner",
          prompt, jsonReply: true, responseJsonSchema: PLANNER_SCHEMA,
          maxOutputTokens: 2500, timeoutMs: 45000,
        });
        return r.reply;
      } catch {
        const r = await invokeGeminiTutor({
          apiKey, model: MODELO_BACKUP_PADRAO, prompt,
          jsonReply: true, maxOutputTokens: 2500, timeoutMs: 45000,
        });
        return r.reply;
      }
    },
  });
  return { ...lerRespostaPlanner(result.reply, { somenteExplicacao: Array.isArray(data.resumo.prioridadesCalculadas) }), provider: result.provider, usouBackup: result.usouBackup };
};