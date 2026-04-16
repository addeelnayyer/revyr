import { useQuery } from '@tanstack/react-query';
import { apiClient } from './client';
import type { User, UserDetail } from '@/types';

export function useUsers() {
  return useQuery<User[]>({
    queryKey: ['users'],
    queryFn: () => apiClient<User[]>('/users'),
  });
}

export function useUserDetail(userId: string) {
  return useQuery<UserDetail>({
    queryKey: ['user', userId],
    queryFn: () => apiClient<UserDetail>(`/users/${userId}`),
    enabled: !!userId,
  });
}
