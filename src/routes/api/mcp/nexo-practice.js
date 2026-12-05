import { createFileRoute } from '@tanstack/react-router';
import { requireUserRoute } from '@/lib/auth-middleware';
import { pilotAuthorized } from '@/lib/nexo/pilot-authorization.server.js';
import { nexoPractice } from '@/lib/nexo/plugin-practice.js';

export const Route = createFileRoute('/api/mcp/nexo-practice')({
  server: {
    middleware: [requireUserRoute],
    handlers: {
      POST: async ({ request, context }) => {
        if (!await pilotAuthorized(context.user)) return Response.json({ error: 'Acesso restrito ao piloto NEXO.' }, { status: 403 });
        let input;
        try { input = await request.json(); }
        catch { return Response.json({ error: 'JSON inválido.' }, { status: 400 }); }
        return nexoPractice(input);
      },
    },
  },
});
