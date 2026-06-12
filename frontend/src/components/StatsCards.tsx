import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import type{ UserStats } from '@/types';
import { BookOpen, CheckCircle, Trophy, TrendingUp } from 'lucide-react';

interface StatsCardsProps {
  stats?: UserStats;
  isLoading?: boolean;
}

export function StatsCards({ stats, isLoading }: StatsCardsProps) {
  console.log("StatsCards.tsx - stats:", stats);
  const statItems = [
    {
      label: 'Quizzes Taken',
      value: stats?.totalQuizzesTaken || 0,
      icon: <BookOpen className="h-6 w-6 text-primary" />,
    },
    {
      label: 'Quizzes Passed',
      value: stats?.totalQuizzesPassed || 0,
      icon: <CheckCircle className="h-6 w-6 text-success" />,
    },
    {
      label: 'Average Score',
      value: `${stats?.averageScore || 0}%`,
      icon: <TrendingUp className="h-6 w-6 text-secondary" />,
    },
    {
      label: 'Best Score',
      value: `${stats?.bestScore || 0}%`,
      icon: <Trophy className="h-6 w-6 text-warning" />,
    },
  ];

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
      {statItems.map((item, index) => (
        <Card key={index}>
          <CardHeader className="flex flex-row items-center justify-between pb-2">
            <CardTitle className="text-sm font-medium text-text-muted">{item.label}</CardTitle>
            {item.icon}
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {isLoading ? '...' : item.value}
            </div>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}
