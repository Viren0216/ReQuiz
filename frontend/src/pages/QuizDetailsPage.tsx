import { useParams, Link } from 'react-router-dom';
import { MainLayout } from '@/components/MainLayout';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useQuiz } from '@/hooks/use-quizzes';
import { ArrowLeft, Clock, BookOpen, BarChart3, Play } from 'lucide-react';

export function QuizDetailsPage() {
  const { id } = useParams<{ id: string }>();
  const quizId = Number(id);
  const { data: quiz, isLoading } = useQuiz(quizId);

  if (isLoading) {
    return (
      <MainLayout maxWidth="sm">
        <div className="max-w-2xl mx-auto">
          <Skeleton className="h-4 w-24 mb-6" />
          <div className="bg-surface border border-border rounded-xl p-6 space-y-4">
            <Skeleton className="h-8 w-3/4" />
            <Skeleton className="h-5 w-16" />
            <Skeleton className="h-16 w-full" />
            <Skeleton className="h-10 w-full" />
          </div>
        </div>
      </MainLayout>
    );
  }

  if (!quiz) {
    return (
      <MainLayout maxWidth="sm">
        <div className="text-center py-16">
          <h2 className="text-xl font-semibold mb-2">Quiz not found</h2>
          <p className="text-text-secondary text-sm mb-4">The quiz you're looking for doesn't exist or has been removed.</p>
          <Button asChild>
            <Link to="/quizzes">Browse quizzes</Link>
          </Button>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout maxWidth="sm">
      <div className="max-w-2xl mx-auto">
        <Link
          to="/quizzes"
          className="inline-flex items-center gap-1.5 text-sm text-text-secondary hover:text-text transition-colors mb-6"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to quizzes
        </Link>

        <div className="bg-surface border border-border rounded-xl overflow-hidden">
          <div className="p-6 pb-4">
            <div className="flex items-start justify-between gap-4 mb-3">
              <h1 className="text-2xl font-bold tracking-tight">{quiz.title}</h1>
              <Badge
                variant={
                  quiz.difficulty === 'EASY' ? 'default' :
                  quiz.difficulty === 'MEDIUM' ? 'secondary' : 'destructive'
                }
                className="shrink-0"
              >
                {quiz.difficulty}
              </Badge>
            </div>

            {quiz.category && (
              <div className="flex items-center gap-1.5 text-xs text-text-secondary mb-4">
                <BookOpen className="h-3.5 w-3.5" />
                {quiz.category.name}
              </div>
            )}

            <p className="text-sm text-text-secondary leading-relaxed">
              {quiz.description || 'No description provided.'}
            </p>
          </div>

          <div className="px-6 pb-4">
            <div className="flex items-center gap-4 text-sm text-text-secondary mb-4">
              <span className="flex items-center gap-1.5">
                <Clock className="h-4 w-4" />
                {quiz.timeLimitMinutes} minutes
              </span>
              {quiz.questionCount != null && (
                <span className="flex items-center gap-1.5">
                  <BarChart3 className="h-4 w-4" />
                  {quiz.questionCount} questions
                </span>
              )}
            </div>
          </div>

          <div className="px-6 pb-6">
            <Button size="lg" className="w-full" asChild>
              <Link to={`/quiz-taking/${quiz.id}/start`}>
                <Play className="h-4 w-4 mr-1.5" />
                Start Quiz
              </Link>
            </Button>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
