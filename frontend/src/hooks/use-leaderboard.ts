import { useQuery } from '@tanstack/react-query';
import api from '@/lib/api';
import type { QuizLeaderboardEntry, GlobalLeaderboardEntry } from '@/types';

export const leaderboardKeys = {
  quiz: (id: number) => ['leaderboard', 'quiz', id] as const,
  global: ['leaderboard', 'global'] as const,
};

export function useQuizLeaderboard(quizId: number) {
  return useQuery({
    queryKey: leaderboardKeys.quiz(quizId),
    queryFn: async (): Promise<QuizLeaderboardEntry[]> => {
      const { data } = await api.get(`/leaderboards/quiz/${quizId}`);
      return data.data;
    },
    enabled: !!quizId,
  });
}

export function useGlobalLeaderboard() {
  return useQuery({
    queryKey: leaderboardKeys.global,
    queryFn: async (): Promise<GlobalLeaderboardEntry[]> => {
      const { data } = await api.get('/leaderboards/global');
      return data.data;
    },
    staleTime: 30_000,
  });
}
