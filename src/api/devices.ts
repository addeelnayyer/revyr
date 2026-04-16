import { useQuery } from '@tanstack/react-query';
import { apiClient } from './client';
import type { Device } from '@/types';

export function useDevices() {
  return useQuery<Device[]>({
    queryKey: ['devices'],
    queryFn: () => apiClient<Device[]>('/devices'),
  });
}
