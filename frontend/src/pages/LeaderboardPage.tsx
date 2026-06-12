import { useState } from 'react';
import { MainLayout } from '@/components/MainLayout';
import { PageHeader } from '@/components/PageHeader';
import { FilterBar } from '@/components/FilterBar';
import { Avatar, AvatarFallback } from '@/components/ui/avatar';
import { Skeleton } from '@/components/ui/skeleton';
import { useGlobalLeaderboard } from '@/hooks/use-leaderboard';
import { useAuthStore } from '@/stores/auth-store';
import { Trophy, Medal, Award, Crown } from 'lucide-react';

const periodOptions = [
  { value: 'all-time', label: 'All Time' },
  { value: 'monthly', label: 'Monthly' },
  { value: 'weekly', label: 'Weekly' },
];

const podiumColors = [
  { bg: 'from-amber-400 to-yellow-500', text: 'text-amber-500', icon: Crown },
  { bg: 'from-slate-300 to-slate-400', text: 'text-slate-400', icon: Medal },
  { bg: 'from-amber-700 to-amber-800', text: 'text-amber-700', icon: Award },
];

const rankBadges = [
  { bg: 'bg-amber-100 text-amber-700', icon: Trophy },
  { bg: 'bg-slate-100 text-slate-600', icon: Medal },
  { bg: 'bg-amber-100 text-amber-700', icon: Award },
];

export function LeaderboardPage() {
  const { user } = useAuthStore();
  const [period, setPeriod] = useState('all-time');
  const { data: entries, isLoading } = useGlobalLeaderboard();

  const topThree = entries?.slice(0, 3) || [];

  return (
    <MainLayout>
      <PageHeader
        title="Leaderboard"
        description="Top performers on ReQuiz"
        action={
          <FilterBar
            options={periodOptions}
            selected={period}
            onChange={setPeriod}
          />
        }
      />

      {/* Podium */}
      {!isLoading && topThree.length === 3 && (
        <div className="flex items-end justify-center gap-4 mb-10">
          {[1, 0, 2].map((idx) => {
            const entry = topThree[idx];
            const podium = podiumColors[idx];
            const PodiumIcon = podium.icon;
            const isUser = entry.userId === user?.id;

            return (
              <div
                key={entry.userId}
                className={`flex flex-col items-center ${idx === 0 ? 'order-2' : idx === 1 ? 'order-1' : 'order-3'}`}
              >
                <div className={`h-8 w-8 rounded-full bg-gradient-to-br ${podium.bg} flex items-center justify-center mb-2`}>
                  <PodiumIcon className={`h-4 w-4 text-white`} />
                </div>
                <Avatar className={`h-12 w-12 mb-2 ring-2 ${idx === 0 ? 'ring-amber-400 ring-offset-2 ring-offset-background' : 'ring-border'}`}>
                  <AvatarFallback className={idx === 0 ? 'bg-primary/10 text-primary font-semibold' : 'bg-muted text-text-secondary'}>
                    {entry.username.charAt(0).toUpperCase()}
                  </AvatarFallback>
                </Avatar>
                <p className={`text-sm font-semibold text-center ${isUser ? 'text-primary' : ''}`}>
                  {entry.username}
                  {isUser && ' (you)'}
                </p>
                <p className="text-xs text-text-secondary">{entry.totalPoints} pts</p>
              </div>
            );
          })}
        </div>
      )}

      {/* Leaderboard list */}
      {isLoading ? (
        <div className="bg-surface border border-border rounded-xl overflow-hidden">
          {Array.from({ length: 8 }).map((_, i) => (
            <div key={i} className="flex items-center gap-4 p-4 border-b border-border last:border-0">
              <Skeleton className="h-6 w-6 rounded-full" />
              <Skeleton className="h-8 w-8 rounded-full" />
              <Skeleton className="h-4 flex-1" />
              <Skeleton className="h-4 w-16" />
            </div>
          ))}
        </div>
      ) : entries && entries.length > 0 ? (
        <div className="bg-surface border border-border rounded-xl overflow-hidden">
          <div className="divide-y divide-border">
            {entries.map((entry) => {
              const isUser = entry.userId === user?.id;
              const badge = rankBadges[entry.rank - 1];

              return (
                <div
                  key={entry.userId}
                  className={`flex items-center gap-4 p-4 transition-colors ${
                    isUser ? 'bg-primary/5 ring-1 ring-primary/20' : 'hover:bg-surface-hover'
                  }`}
                >
                  {/* Rank */}
                  <div className="w-8 text-center shrink-0">
                    {entry.rank <= 3 ? (
                      <div className={`inline-flex items-center justify-center h-7 w-7 rounded-full ${badge.bg}`}>
                        <badge.icon className="h-3.5 w-3.5" />
                      </div>
                    ) : (
                      <span className="text-sm font-medium text-text-secondary">{entry.rank}</span>
                    )}
                  </div>

                  {/* Avatar + Name */}
                  <div className="flex items-center gap-3 flex-1 min-w-0">
                    <Avatar className={`h-8 w-8 ${isUser ? 'ring-2 ring-primary/30' : ''}`}>
                      <AvatarFallback className={`text-xs font-medium ${isUser ? 'bg-primary/10 text-primary' : 'bg-muted text-text-secondary'}`}>
                        {entry.username.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                    <div className="min-w-0">
                      <p className={`text-sm font-medium truncate ${isUser ? 'text-primary' : ''}`}>
                        {entry.username}
                        {isUser && <span className="text-text-secondary text-xs ml-1">(you)</span>}
                      </p>
                      <p className="text-xs text-text-secondary">
                        {entry.quizzesCompleted} quiz{entry.quizzesCompleted !== 1 ? 'zes' : ''} completed
                      </p>
                    </div>
                  </div>

                  {/* Points */}
                  <div className="text-right shrink-0">
                    <p className="text-sm font-semibold">{entry.totalPoints}</p>
                    <p className="text-[10px] text-text-secondary">points</p>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      ) : (
        <div className="text-center py-16 bg-surface border border-border rounded-xl">
          <Trophy className="h-10 w-10 text-text-secondary mx-auto mb-3" />
          <h3 className="font-medium mb-1">No rankings yet</h3>
          <p className="text-sm text-text-secondary">Take some quizzes to appear on the leaderboard.</p>
        </div>
      )}
    </MainLayout>
  );
}
