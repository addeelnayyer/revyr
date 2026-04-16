import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { apiClient } from './client';
import type { CrmStatus, CrmProvider } from '@/types';

export function useCrmStatuses() {
  return useQuery<CrmStatus[]>({
    queryKey: ['crm-status'],
    queryFn: () => apiClient<CrmStatus[]>('/crm-status'),
  });
}

export function useCrmAction() {
  const queryClient = useQueryClient();

  return useMutation<CrmStatus, Error, { provider: CrmProvider; action: 'connect' | 'disconnect' | 'retry' }>({
    mutationFn: ({ provider, action }) =>
      apiClient<CrmStatus>(`/crm/${provider}/${action}`, { method: 'POST' }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['crm-status'] });
    },
  });
}
