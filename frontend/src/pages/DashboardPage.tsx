import { MainLayout } from '@/components/MainLayout';
import { PageHeader } from '@/components/PageHeader';
import { StatCard } from '@/components/StatCard';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Skeleton } from '@/components/ui/skeleton';
import { useUserStats, useQuizzes } from '@/hooks/use-quizzes';
import { useCurrentUser } from '@/hooks/use-auth';
import { useGlobalLeaderboard } from '@/hooks/use-leaderboard';
import { Link } from 'react-router-dom';
import { BookOpen, Trophy, TrendingUp, CheckCircle, ArrowRight, Target, Sparkles } from 'lucide-react';

function StatCardSkeleton() {
  return (
    <div className="bg-surface border border-border rounded-xl p-4 space-y-3">
      <Skeleton className="h-4 w-20" />
      <Skeleton className="h-8 w-16" />
    </div>
  );
}

export function DashboardPage() {
  const { data: currentUser } = useCurrentUser();
  const { data: stats, isLoading: statsLoading } = useUserStats();
  const { data: quizzes, isLoading: quizzesLoading } = useQuizzes();
  const { data: leaderboard } = useGlobalLeaderboard();

  const currentUserRank = leaderboard?.find(
    (entry) => entry.userId === currentUser?.id
  );

  const statCards = [
    { label: 'Quizzes Taken', value: stats?.totalQuizzesTaken ?? 0, icon: <BookOpen className="h-4 w-4" />, trend: undefined },
    { label: 'Passed', value: stats?.totalQuizzesPassed ?? 0, icon: <CheckCircle className="h-4 w-4" />, trend: undefined },
    { label: 'Avg Score', value: `${stats?.averageScore ?? 0}%`, icon: <TrendingUp className="h-4 w-4" />, trend: undefined },
    { label: 'Best Score', value: `${stats?.bestScore ?? 0}%`, icon: <Target className="h-4 w-4" />, trend: undefined },
  ];

  const displayQuizzes = Array.isArray(quizzes) ? quizzes.slice(0, 3) : [];

  return (
    <MainLayout>
      <PageHeader
        title={`Welcome back, ${currentUser?.username ?? 'there'}`}
        description="Here's an overview of your learning journey"
        action={
          <Button asChild>
            <Link to="/quizzes">
              Take a quiz
              <ArrowRight className="h-4 w-4 ml-1.5" />
            </Link>
          </Button>
        }
      />

      {/* Stats Grid */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-4 mb-8">
        {statsLoading
          ? Array.from({ length: 4 }).map((_, i) => <StatCardSkeleton key={i} />)
          : statCards.map((stat, i) => (
              <StatCard key={i} {...stat} />
            ))}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Main Content */}
        <div className="lg:col-span-2 space-y-6">
          {/* Recent / Available Quizzes */}
          <div className="bg-surface border border-border rounded-xl p-5">
            <div className="flex items-center justify-between mb-4">
              <h2 className="font-semibold">Available Quizzes</h2>
              <Button variant="ghost" size="sm" asChild>
                <Link to="/quizzes">
                  View all
                  <ArrowRight className="h-3.5 w-3.5 ml-1" />
                </Link>
              </Button>
            </div>
            {quizzesLoading ? (
              <div className="space-y-3">
                {[1, 2, 3].map((i) => (
                  <Skeleton key={i} className="h-16 rounded-lg" />
                ))}
              </div>
            ) : displayQuizzes.length > 0 ? (
              <div className="space-y-2">
                {displayQuizzes.map((quiz) => (
                  <Link
                    key={quiz.id}
                    to={`/quizzes/${quiz.id}`}
                    className="flex items-center justify-between p-3 rounded-lg hover:bg-surface-hover transition-colors group"
                  >
                    <div className="flex items-center gap-3 min-w-0">
                      <div className="h-8 w-8 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                        <BookOpen className="h-4 w-4 text-primary" />
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate group-hover:text-primary transition-colors">{quiz.title}</p>
                        <div className="flex items-center gap-2 text-xs text-text-secondary">
                          <span>{quiz.timeLimitMinutes} min</span>
                          <span>·</span>
                          <Badge variant="secondary" className="text-[10px] px-1.5 py-0">{quiz.difficulty}</Badge>
                        </div>
                      </div>
                    </div>
                    <Button variant="ghost" size="sm" className="shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                      Start
                      <ArrowRight className="h-3.5 w-3.5 ml-1" />
                    </Button>
                  </Link>
                ))}
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-sm text-text-secondary mb-3">No quizzes available yet</p>
                <Button size="sm" asChild>
                  <Link to="/create-quiz">Create a quiz</Link>
                </Button>
              </div>
            )}
          </div>
        </div>

        {/* Sidebar */}
        <div className="space-y-6">
          {/* Current Rank */}
          <div className="bg-surface border border-border rounded-xl p-5">
            <div className="flex items-center gap-2 mb-4">
              <Trophy className="h-4 w-4 text-warning" />
              <h2 className="font-semibold text-sm">Your Rank</h2>
            </div>
            {leaderboard ? (
              <div className="text-center py-2">
                <p className="text-3xl font-bold tracking-tight">
                  {currentUserRank ? `#${currentUserRank.rank}` : '—'}
                </p>
                <p className="text-xs text-text-secondary mt-1">
                  {currentUserRank ? `${currentUserRank.totalPoints} points` : 'Take quizzes to get ranked'}
                </p>
              </div>
            ) : (
              <Skeleton className="h-16 rounded-lg" />
            )}
          </div>

          {/* Progress Overview */}
          <div className="bg-surface border border-border rounded-xl p-5">
            <div className="flex items-center gap-2 mb-4">
              <Sparkles className="h-4 w-4 text-primary" />
              <h2 className="font-semibold text-sm">Overall Progress</h2>
            </div>
            {stats ? (
              <div className="space-y-3">
                <div>
                  <div className="flex justify-between text-xs mb-1.5">
                    <span className="text-text-secondary">Success rate</span>
                    <span className="font-medium">
                      {stats.totalQuizzesTaken > 0
                        ? Math.round((stats.totalQuizzesPassed / stats.totalQuizzesTaken) * 100)
                        : 0}%
                    </span>
                  </div>
                  <Progress
                    value={stats.totalQuizzesTaken > 0
                      ? (stats.totalQuizzesPassed / stats.totalQuizzesTaken) * 100
                      : 0}
                    className="h-2"
                  />
                </div>
                <div className="flex justify-between text-xs text-text-secondary pt-1">
                  <span>Passed {stats.totalQuizzesPassed}/{stats.totalQuizzesTaken}</span>
                  <span>{stats.totalQuizzesTaken > 0 ? `${Math.round(stats.averageScore)}% avg` : 'No data'}</span>
                </div>
              </div>
            ) : (
              <Skeleton className="h-16 rounded-lg" />
            )}
          </div>

          {/* Quick Actions */}
          <div className="bg-surface border border-border rounded-xl p-5">
            <h2 className="font-semibold text-sm mb-3">Quick Actions</h2>
            <div className="space-y-2">
              <Button variant="secondary" className="w-full justify-start" size="sm" asChild>
                <Link to="/quizzes">
                  <BookOpen className="h-4 w-4 mr-2" />
                  Browse quizzes
                </Link>
              </Button>
              <Button variant="secondary" className="w-full justify-start" size="sm" asChild>
                <Link to="/leaderboard">
                  <Trophy className="h-4 w-4 mr-2" />
                  View leaderboard
                </Link>
              </Button>
              <Button variant="secondary" className="w-full justify-start" size="sm" asChild>
                <Link to="/create-quiz">
                  <BookOpen className="h-4 w-4 mr-2" />
                  Create a quiz
                </Link>
              </Button>
            </div>
          </div>
        </div>
      </div>
    </MainLayout>
  );
}
