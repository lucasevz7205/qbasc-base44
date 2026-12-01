import { secrets } from "base44:runtime";
import { resolveArchitectModels } from "@/lib/gemini-router";

const namedArchitectKey = () => secrets.get("Arquiteto")?.trim() || secrets.get("ARQUITETO")?.trim();
// Modelos autorizados do Arquiteto: gemini-2.5-flash e gemini-2.5-flash-lite,
// substituíveis só pelos segredos QB_GEMINI_FLASH_MODEL e QB_GEMINI_LITE_MODEL.
export const architectModels = () => resolveArchitectModels(name => secrets.get(name));
export const architectKey = () => namedArchitectKey() || secrets.get("GEMINI_API_KEY")?.trim();

export function invokeBase44StudyAI(context, prompt, schema) {
  return context.getBase44().asServiceRole.integrations.Core.InvokeLLM({
    prompt,
    ...(schema && { response_json_schema: schema }),
  });
}
