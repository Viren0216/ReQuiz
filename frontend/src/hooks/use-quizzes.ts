import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import api from '@/lib/api';
import type {
  QuizResponse,
  QuizResponseWithQuestions,
  UserStats,
  CategoryPerformance,
  StartQuizResponse,
  SubmitQuizResponse,
  QuizAnswer,
  CreateQuizDto,
  UpdateQuizDto,
  Category,
} from '@/types';

export const quizKeys = {
  all: ['quizzes'] as const,
  my: ['quizzes', 'my'] as const,
  detail: (id: number) => ['quizzes', id] as const,
  categories: ['categories'] as const,
};

export function useQuizzes() {
  return useQuery({
    queryKey: quizKeys.all,
    queryFn: async (): Promise<QuizResponse[]> => {
      const { data } = await api.get('/quizzes');
      return data.data;
    },
  });
}

export function useQuiz(id: number) {
  return useQuery({
    queryKey: quizKeys.detail(id),
    queryFn: async (): Promise<QuizResponseWithQuestions> => {
      const { data } = await api.get(`/quizzes/${id}`);
      return data.data;
    },
    enabled: !!id,
  });
}

export function useMyQuizzes() {
  return useQuery({
    queryKey: quizKeys.my,
    queryFn: async (): Promise<QuizResponse[]> => {
      const { data } = await api.get('/quizzes/my');
      return data.data;
    },
  });
}

export function useCategories() {
  return useQuery({
    queryKey: quizKeys.categories,
    queryFn: async (): Promise<Category[]> => {
      const { data } = await api.get('/quizzes/categories');
      return data.data;
    },
  });
}

export function useCreateQuiz() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (quizData: CreateQuizDto): Promise<QuizResponseWithQuestions> => {
      const { data } = await api.post('/quizzes', quizData);
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: quizKeys.my });
      queryClient.invalidateQueries({ queryKey: quizKeys.all });
    },
  });
}

export function useUpdateQuiz() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, quizData }: { id: number; quizData: UpdateQuizDto }): Promise<QuizResponse> => {
      const { data } = await api.put(`/quizzes/${id}`, quizData);
      return data.data;
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: quizKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: quizKeys.my });
      queryClient.invalidateQueries({ queryKey: quizKeys.all });
    },
  });
}

export function useDeleteQuiz() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      await api.delete(`/quizzes/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: quizKeys.my });
      queryClient.invalidateQueries({ queryKey: quizKeys.all });
    },
  });
}

export function usePublishQuiz() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async ({ id, publish }: { id: number; publish: boolean }): Promise<QuizResponse> => {
      const { data } = await api.patch(`/quizzes/${id}/publish`, { publish });
      return data.data;
    },
    onSuccess: (_, { id }) => {
      queryClient.invalidateQueries({ queryKey: quizKeys.detail(id) });
      queryClient.invalidateQueries({ queryKey: quizKeys.my });
      queryClient.invalidateQueries({ queryKey: quizKeys.all });
    },
  });
}

export const progressKeys = {
  stats: ['progress', 'stats'] as const,
  categories: ['progress', 'categories'] as const,
};

export function useUserStats() {
  return useQuery({
    queryKey: progressKeys.stats,
    queryFn: async (): Promise<UserStats> => {
      const { data } = await api.get('/progress/stats');
      return data.data;
    },
  });
}

export function useCategoryPerformance() {
  return useQuery({
    queryKey: progressKeys.categories,
    queryFn: async (): Promise<CategoryPerformance[]> => {
      const { data } = await api.get('/progress/categories');
      return data.data;
    },
  });
}

export function useStartQuiz() {
  return useMutation({
    mutationFn: async (quizId: number): Promise<StartQuizResponse> => {
      const { data } = await api.get(`/quiz-taking/${quizId}/start`);
      return data.data;
    },
  });
}

export function useSubmitQuiz() {
  const queryClient = useQueryClient();

  return useMutation({
    mutationFn: async ({
      quizId,
      answers,
      timeTakenSeconds,
    }: {
      quizId: number;
      answers: QuizAnswer[];
      timeTakenSeconds: number;
    }): Promise<SubmitQuizResponse> => {
      const { data } = await api.post(`/quiz-taking/${quizId}/submit`, {
        answers,
        timeTakenSeconds,
      });
      return data.data;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: progressKeys.stats });
      queryClient.invalidateQueries({ queryKey: progressKeys.categories });
    },
  });
}

