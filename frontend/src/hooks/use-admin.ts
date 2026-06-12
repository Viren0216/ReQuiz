import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import type { AdminDashboardStats, UserResponse, Category, QuizResponse } from '@/types';

export const adminKeys = {
  dashboard: ['admin', 'dashboard'] as const,
  users: ['admin', 'users'] as const,
  categories: ['admin', 'categories'] as const,
  quizzes: ['admin', 'quizzes'] as const,
};

export function useAdminDashboardStats() {
  return useQuery({
    queryKey: adminKeys.dashboard,
    queryFn: async (): Promise<AdminDashboardStats> => {
      const { data } = await api.get('/admin/dashboard');
      return data.data;
    },
  });
}

export function useAdminUsers() {
  return useQuery({
    queryKey: adminKeys.users,
    queryFn: async (): Promise<UserResponse[]> => {
      const { data } = await api.get('/admin/users');
      return data.data;
    },
  });
}

export function useUpdateUserStatus() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ userId, isActive }: { userId: number; isActive: boolean }) => {
      const { data } = await api.patch(`/admin/users/${userId}/status`, { isActive });
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminKeys.users });
    },
  });
}

export function useAdminCategories() {
  return useQuery({
    queryKey: adminKeys.categories,
    queryFn: async (): Promise<Category[]> => {
      const { data } = await api.get('/admin/categories');
      return data.data;
    },
  });
}

export function useCreateCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ name, description }: { name: string; description?: string }) => {
      const { data } = await api.post('/admin/categories', { name, description });
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminKeys.categories });
    },
  });
}

export function useUpdateCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ categoryId, name, description }: { categoryId: number; name?: string; description?: string }) => {
      const { data } = await api.patch(`/admin/categories/${categoryId}`, { name, description });
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminKeys.categories });
    },
  });
}

export function useDeleteCategory() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (categoryId: number) => {
      await api.delete(`/admin/categories/${categoryId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminKeys.categories });
    },
  });
}

export function useAdminQuizzes() {
  return useQuery({
    queryKey: adminKeys.quizzes,
    queryFn: async (): Promise<QuizResponse[]> => {
      const { data } = await api.get('/admin/quizzes');
      return data.data;
    },
  });
}

export function useModerateQuiz() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ quizId, isPublished }: { quizId: number; isPublished: boolean }) => {
      const { data } = await api.patch(`/admin/quizzes/${quizId}/moderate`, { isPublished });
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminKeys.quizzes });
    },
  });
}

export function useDeleteQuizAdmin() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (quizId: number) => {
      await api.delete(`/admin/quizzes/${quizId}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: adminKeys.quizzes });
    },
  });
}
