import { Card, CardContent, CardFooter, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { QuizResponse, Category } from '@/types';
import { Clock, BookOpen } from 'lucide-react';
import { Link } from 'react-router-dom';

interface QuizCardProps {
  quiz: QuizResponse;
}

export function QuizCard({ quiz }: QuizCardProps) {
  return (
    <Card className="hover:border-primary/50 transition-all hover:shadow-lg">
      <CardHeader>
        <div className="flex justify-between items-start">
          <CardTitle className="line-clamp-1 text-lg">{quiz.title}</CardTitle>
          <Badge variant={
            quiz.difficulty === 'EASY' ? 'default' :
            quiz.difficulty === 'MEDIUM' ? 'secondary' : 'destructive'
          }>
            {quiz.difficulty}
          </Badge>
        </div>
      </CardHeader>
      <CardContent>
        <p className="text-sm text-text-muted line-clamp-2 mb-4">
          {quiz.description}
        </p>
        <div className="flex items-center gap-4 text-sm text-text-muted">
          <span className="flex items-center gap-1">
            <Clock className="h-4 w-4" />
            {quiz.timeLimitMinutes} min
          </span>
        </div>
      </CardContent>
      <CardFooter>
        <Button asChild className="w-full">
          <Link to={`/quizzes/${quiz.id}`}>View Quiz</Link>
        </Button>
      </CardFooter>
    </Card>
  );
}
