import { createServerFn } from '@tanstack/react-start';
import { requireUser } from './auth-middleware';
import { pilotAuthorized } from './nexo/pilot-authorization.server.js';

export const canOpenAccountPilot = createServerFn({ method: 'GET' })
  .middleware([requireUser])
  .handler(({ context }) => pilotAuthorized(context.user));
