import { secrets } from "base44:runtime";
import { loadCognitionCatalog } from "../study-accounts.js";
import { createCognitionHandlers } from "./cognition-api.js";
import { invokeBase44StudyAI } from "./study-ai.server.js";

export const { readCognitionImpl, cognitionTurnImpl, listCognitionImpl } = createCognitionHandlers({
  enabled: () => secrets.get("QB_COGNITION_ENABLED") === "true",
  loadCatalog: loadCognitionCatalog,
  invoke: invokeBase44StudyAI,
});
