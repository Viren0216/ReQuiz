import { useState } from 'react';
import { Link } from 'react-router-dom';
import { MainLayout } from '@/components/MainLayout';
import { PageHeader } from '@/components/PageHeader';
import { FilterBar } from '@/components/FilterBar';
import { EmptyState } from '@/components/EmptyState';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useMyQuizzes, usePublishQuiz, useDeleteQuiz } from '@/hooks/use-quizzes';
import { Edit2, Trash2, Plus, Eye, EyeOff, Play, FileText } from 'lucide-react';
import { toast } from 'sonner';

const tabOptions = [
  { value: 'all', label: 'All' },
  { value: 'published', label: 'Published' },
  { value: 'draft', label: 'Drafts' },
];

function QuizCardSkeleton() {
  return (
    <div className="bg-surface border border-border rounded-xl p-5 space-y-3">
      <Skeleton className="h-5 w-3/4" />
      <Skeleton className="h-4 w-1/2" />
      <div className="flex gap-2 pt-2">
        <Skeleton className="h-8 w-16 rounded-md" />
        <Skeleton className="h-8 w-16 rounded-md" />
      </div>
    </div>
  );
}

export function MyQuizzesPage() {
  const { data: quizzes, isLoading, error } = useMyQuizzes();
  const publishMutation = usePublishQuiz();
  const deleteMutation = useDeleteQuiz();
  const [tab, setTab] = useState('all');
  const [deletingId, setDeletingId] = useState<number | null>(null);
  const [publishingId, setPublishingId] = useState<number | null>(null);

  const filteredQuizzes = quizzes?.filter((quiz) => {
    if (tab === 'all') return true;
    if (tab === 'published') return quiz.isPublished;
    if (tab === 'draft') return !quiz.isPublished;
    return true;
  }) || [];

  const handlePublish = async (id: number, currentPublish: boolean) => {
    setPublishingId(id);
    try {
      await publishMutation.mutateAsync({ id, publish: !currentPublish });
      toast.success(currentPublish ? 'Quiz unpublished' : 'Quiz published');
    } catch {
      toast.error('Failed to update quiz status');
    } finally {
      setPublishingId(null);
    }
  };

  const handleDelete = async (id: number) => {
    if (!confirm('Are you sure you want to delete this quiz?')) return;
    setDeletingId(id);
    try {
      await deleteMutation.mutateAsync(id);
      toast.success('Quiz deleted');
    } catch {
      toast.error('Failed to delete quiz');
    } finally {
      setDeletingId(null);
    }
  };

  if (error) {
    return (
      <MainLayout>
        <PageHeader title="My Quizzes" />
        <div className="text-center py-16 bg-surface border border-border rounded-xl">
          <p className="text-sm text-error">Failed to load your quizzes.</p>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <PageHeader
        title="My Quizzes"
        description="Manage your created quizzes"
        action={
          <Button asChild>
            <Link to="/create-quiz">
              <Plus className="h-4 w-4 mr-1.5" />
              Create Quiz
            </Link>
          </Button>
        }
      />

      <FilterBar
        options={tabOptions}
        selected={tab}
        onChange={setTab}
        className="mb-6"
      />

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <QuizCardSkeleton key={i} />
          ))}
        </div>
      ) : filteredQuizzes.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredQuizzes.map((quiz) => (
            <div
              key={quiz.id}
              className="bg-surface border border-border rounded-xl p-5 card-hover group"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="flex items-center gap-2.5 min-w-0">
                  <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                    <FileText className="h-4 w-4 text-primary" />
                  </div>
                  <div className="min-w-0">
                    <h3 className="font-semibold text-sm truncate">{quiz.title}</h3>
                    {quiz.category && (
                      <p className="text-xs text-text-secondary truncate">{quiz.category.name}</p>
                    )}
                  </div>
                </div>
                <Badge variant={quiz.isPublished ? 'default' : 'secondary'} className="text-[10px] px-2 shrink-0">
                  {quiz.isPublished ? 'Published' : 'Draft'}
                </Badge>
              </div>

              <div className="flex items-center gap-2 mb-4">
                <Badge variant="outline" className="text-[10px] px-1.5">
                  {quiz.difficulty}
                </Badge>
                <span className="text-xs text-text-secondary">{quiz.timeLimitMinutes} min</span>
                {quiz.questionCount != null && (
                  <span className="text-xs text-text-secondary">{quiz.questionCount} Qs</span>
                )}
              </div>

              <p className="text-xs text-text-secondary line-clamp-2 mb-4 leading-relaxed">
                {quiz.description || 'No description'}
              </p>

              <div className="flex flex-wrap gap-1.5">
                <Button variant="secondary" size="sm" asChild>
                  <Link to={`/edit-quiz/${quiz.id}`}>
                    <Edit2 className="h-3.5 w-3.5 mr-1" />
                    Edit
                  </Link>
                </Button>
                {quiz.isPublished && (
                  <Button variant="default" size="sm" asChild>
                    <Link to={`/quiz/${quiz.id}`}>
                      <Play className="h-3.5 w-3.5 mr-1" />
                      Take
                    </Link>
                  </Button>
                )}
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handlePublish(quiz.id, quiz.isPublished)}
                  disabled={publishingId === quiz.id}
                >
                  {quiz.isPublished ? (
                    <EyeOff className="h-3.5 w-3.5 mr-1" />
                  ) : (
                    <Eye className="h-3.5 w-3.5 mr-1" />
                  )}
                </Button>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={() => handleDelete(quiz.id)}
                  disabled={deletingId === quiz.id}
                  className="text-error hover:text-error hover:bg-error/5"
                >
                  <Trash2 className="h-3.5 w-3.5" />
                </Button>
              </div>
            </div>
          ))}
        </div>
      ) : (
        <div className="bg-surface border border-border rounded-xl">
          <EmptyState
            icon={<FileText className="h-6 w-6" />}
            title={tab === 'all' ? 'No quizzes yet' : tab === 'published' ? 'No published quizzes' : 'No draft quizzes'}
            description={tab === 'all' ? 'Create your first quiz to get started' : 'No quizzes match this filter'}
            action={
              tab === 'all' ? (
                <Button size="sm" asChild>
                  <Link to="/create-quiz">
                    <Plus className="h-4 w-4 mr-1.5" />
                    Create your first quiz
                  </Link>
                </Button>
              ) : undefined
            }
          />
        </div>
      )}
    </MainLayout>
  );
}
