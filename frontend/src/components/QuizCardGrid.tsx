import { QuizCard } from './QuizCard';
import type { QuizResponse } from '@/types';
import { Skeleton } from './ui/skeleton';

interface QuizCardGridProps {
  quizzes: QuizResponse[];
  isLoading?: boolean;
}

export function QuizCardGrid({ quizzes, isLoading }: QuizCardGridProps) {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={i} className="space-y-4">
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-20" />
            <Skeleton className="h-10" />
          </div>
        ))}
      </div>
    );
  }

  if (!Array.isArray(quizzes) || quizzes.length === 0) {
    return (
      <div className="text-center py-12">
        <p className="text-xl text-text-muted">No quizzes found</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {quizzes.map((quiz) => (
        <QuizCard key={quiz.id} quiz={quiz} />
      ))}
    </div>
  );
}
