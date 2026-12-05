import { secrets } from 'base44:runtime';

export async function pilotAuthorized(user) {
  const email = user?.email?.trim().toLowerCase();
  if (user?.role !== 'admin' || !email) return false;
  const owner = await secrets.get('NEXO_PILOT_ACCOUNT_EMAIL');
  return Boolean(owner && email === owner.trim().toLowerCase());
}
