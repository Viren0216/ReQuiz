import { useState, useMemo } from 'react';
import { Link } from 'react-router-dom';
import { MainLayout } from '@/components/MainLayout';
import { PageHeader } from '@/components/PageHeader';
import { SearchBar } from '@/components/SearchBar';
import { FilterBar } from '@/components/FilterBar';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Skeleton } from '@/components/ui/skeleton';
import { useQuizzes } from '@/hooks/use-quizzes';
import { BookOpen, Clock, BarChart3 } from 'lucide-react';

const difficultyOptions = [
  { value: 'ALL', label: 'All' },
  { value: 'EASY', label: 'Easy' },
  { value: 'MEDIUM', label: 'Medium' },
  { value: 'HARD', label: 'Hard' },
];

const sortOptions = [
  { value: 'newest', label: 'Newest' },
  { value: 'oldest', label: 'Oldest' },
  { value: 'title', label: 'Title A-Z' },
];

function QuizCardSkeleton() {
  return (
    <div className="bg-surface border border-border rounded-xl p-5 space-y-4">
      <Skeleton className="h-5 w-3/4" />
      <Skeleton className="h-4 w-full" />
      <div className="flex gap-2">
        <Skeleton className="h-5 w-16 rounded-full" />
        <Skeleton className="h-5 w-12 rounded-full" />
      </div>
    </div>
  );
}

export function QuizCatalogPage() {
  const { data: quizzes, isLoading } = useQuizzes();
  const [searchQuery, setSearchQuery] = useState('');
  const [difficultyFilter, setDifficultyFilter] = useState('ALL');
  const [sortBy, setSortBy] = useState('newest');

  const filteredQuizzes = useMemo(() => {
    if (!Array.isArray(quizzes)) return [];
    let filtered = quizzes.filter(quiz => {
      const matchesSearch = quiz.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
        (quiz.description?.toLowerCase() || '').includes(searchQuery.toLowerCase());
      const matchesDifficulty = difficultyFilter === 'ALL' || quiz.difficulty === difficultyFilter;
      return matchesSearch && matchesDifficulty;
    });

    filtered.sort((a, b) => {
      if (sortBy === 'title') return a.title.localeCompare(b.title);
      if (sortBy === 'oldest') return new Date(a.createdAt || 0).getTime() - new Date(b.createdAt || 0).getTime();
      return new Date(b.createdAt || 0).getTime() - new Date(a.createdAt || 0).getTime();
    });

    return filtered;
  }, [quizzes, searchQuery, difficultyFilter, sortBy]);

  return (
    <MainLayout>
      <PageHeader
        title="Browse Quizzes"
        description="Discover quizzes created by the community"
      />

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-3 mb-6">
        <SearchBar
          value={searchQuery}
          onChange={setSearchQuery}
          placeholder="Search quizzes by title or description..."
          className="flex-1"
        />
        <div className="flex gap-2">
          <FilterBar
            options={difficultyOptions}
            selected={difficultyFilter}
            onChange={setDifficultyFilter}
          />
          <FilterBar
            options={sortOptions}
            selected={sortBy}
            onChange={setSortBy}
          />
        </div>
      </div>

      {/* Grid */}
      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {Array.from({ length: 6 }).map((_, i) => (
            <QuizCardSkeleton key={i} />
          ))}
        </div>
      ) : filteredQuizzes.length > 0 ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {filteredQuizzes.map((quiz) => (
            <Link
              key={quiz.id}
              to={`/quizzes/${quiz.id}`}
              className="group bg-surface border border-border rounded-xl p-5 card-hover"
            >
              <div className="flex items-start justify-between mb-3">
                <div className="h-9 w-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  <BookOpen className="h-4.5 w-4.5 text-primary" />
                </div>
                <Badge
                  variant={
                    quiz.difficulty === 'EASY' ? 'default' :
                    quiz.difficulty === 'MEDIUM' ? 'secondary' : 'destructive'
                  }
                  className="text-[10px] px-2"
                >
                  {quiz.difficulty}
                </Badge>
              </div>

              <h3 className="font-semibold text-sm mb-1.5 group-hover:text-primary transition-colors line-clamp-1">
                {quiz.title}
              </h3>
              <p className="text-xs text-text-secondary line-clamp-2 mb-3 leading-relaxed">
                {quiz.description || 'No description'}
              </p>

              <div className="flex items-center gap-3 text-xs text-text-secondary">
                <span className="flex items-center gap-1">
                  <Clock className="h-3.5 w-3.5" />
                  {quiz.timeLimitMinutes} min
                </span>
                {quiz.questionCount != null && (
                  <span className="flex items-center gap-1">
                    <BarChart3 className="h-3.5 w-3.5" />
                    {quiz.questionCount} Qs
                  </span>
                )}
                {quiz.category && (
                  <span className="flex items-center gap-1">
                    {quiz.category.name}
                  </span>
                )}
              </div>
            </Link>
          ))}
        </div>
      ) : (
        <div className="text-center py-16 bg-surface border border-border rounded-xl">
          <div className="h-12 w-12 rounded-xl bg-muted flex items-center justify-center mx-auto mb-4">
            <BookOpen className="h-6 w-6 text-text-secondary" />
          </div>
          <h3 className="font-medium mb-1">No quizzes found</h3>
          <p className="text-sm text-text-secondary mb-4">
            {searchQuery || difficultyFilter !== 'ALL'
              ? 'Try adjusting your search or filters'
              : 'No quizzes have been created yet'}
          </p>
          {!searchQuery && difficultyFilter === 'ALL' && (
            <Button size="sm" asChild>
              <Link to="/create-quiz">Create the first quiz</Link>
            </Button>
          )}
        </div>
      )}
    </MainLayout>
  );
}
