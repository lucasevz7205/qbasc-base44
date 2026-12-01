import { useQuery } from '@tanstack/react-query';
import { useAuth } from '@/lib/AuthContext';
import { canOpenAccountPilot } from '@/lib/account-pilot-access';

export function useAccountPilotAccess(enabled) {
  const { user } = useAuth();
  const access = useQuery({
    queryKey: ['account-pilot-access', user?.id],
    queryFn: () => canOpenAccountPilot(),
    enabled: enabled && user?.role === 'admin',
    retry: false,
    staleTime: 60_000,
  });
  return enabled && user?.role === 'admin' && access.data === true;
}
