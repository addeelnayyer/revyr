import { useQuery } from '@tanstack/react-query';
import { apiClient } from './client';
import type { Call, CallDetail, CallFilters, PaginatedResponse } from '@/types';

export function useCallLogs(filters: CallFilters = {}) {
  const params = new URLSearchParams();
  if (filters.page) params.set('page', String(filters.page));
  if (filters.pageSize) params.set('pageSize', String(filters.pageSize));
  if (filters.search) params.set('search', filters.search);
  if (filters.status) params.set('status', filters.status);
  if (filters.direction) params.set('direction', filters.direction);
  if (filters.sortBy) params.set('sortBy', filters.sortBy);
  if (filters.sortOrder) params.set('sortOrder', filters.sortOrder);

  const queryString = params.toString();
  const endpoint = `/calls${queryString ? `?${queryString}` : ''}`;

  return useQuery<PaginatedResponse<Call>>({
    queryKey: ['calls', filters],
    queryFn: () => apiClient<PaginatedResponse<Call>>(endpoint),
  });
}

export function useCallDetail(callId: string) {
  return useQuery<CallDetail>({
    queryKey: ['call', callId],
    queryFn: () => apiClient<CallDetail>(`/calls/${callId}`),
    enabled: !!callId,
  });
}
