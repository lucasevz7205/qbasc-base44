import { createFileRoute } from "@tanstack/react-router";
import { requireUserRoute } from "@/lib/auth-middleware";
import { generateMindMapGanQuestions } from "@/lib/server-fns";

export const Route = createFileRoute("/api/mcp/generate-gan-questions")({
  server: {
    middleware: [requireUserRoute],
    handlers: {
      POST: async ({ request, context }) => {
        const body = await request.json();
        
        try {
          const res = await generateMindMapGanQuestions({ data: body, context });
          return Response.json(res);
        } catch (err) {
          return Response.json({ error: err.message }, { status: 400 });
        }
      },
    },
  },
});