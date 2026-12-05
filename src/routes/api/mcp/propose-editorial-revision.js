import { createFileRoute } from "@tanstack/react-router";
import { requireUserRoute } from "@/lib/auth-middleware";
import { proposeEditorialRevision } from "@/lib/server-fns";

export const Route = createFileRoute("/api/mcp/propose-editorial-revision")({
  server: {
    middleware: [requireUserRoute],
    handlers: {
      POST: async ({ request, context }) => {
        const body = await request.json();
        
        try {
          const res = await proposeEditorialRevision({ data: body, context });
          return Response.json(res);
        } catch (err) {
          return Response.json({ error: err.message }, { status: 400 });
        }
      },
    },
  },
});