import { useParams, useLocation, useNavigate } from 'react-router-dom'
import { Button } from '@/components/ui/button'
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card'
import { FullscreenLayout } from '@/components/FullscreenLayout'
import { ArrowLeft, Trophy, CheckCircle, XCircle } from 'lucide-react'
import type { SubmitQuizResponse } from '@/types'

export function ResultsPage() {
  const { quizId } = useParams<{ quizId: string }>()
  const location = useLocation()
  const navigate = useNavigate()
  const result = location.state?.result as SubmitQuizResponse | undefined

  if (!result) {
    return (
      <FullscreenLayout>
        <div className="container mx-auto max-w-2xl p-8 text-center">
          <h1 className="text-2xl font-bold mb-4">No results found</h1>
          <Button onClick={() => navigate('/dashboard')}>Go Home</Button>
        </div>
      </FullscreenLayout>
    )
  }

  return (
    <FullscreenLayout>
      <div className="container mx-auto max-w-3xl p-8">
        <div className="flex justify-between items-center mb-8">
          <Button variant="ghost" onClick={() => navigate(-1)}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
        </div>

        <div className="text-center mb-12">
          <div className="inline-flex items-center gap-3 mb-4">
            <Trophy className="w-12 h-12 text-yellow-500" />
            <h1 className="text-4xl font-bold">Quiz Complete!</h1>
          </div>
          <p className="text-xl text-text-muted">{result.feedback}</p>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-3 gap-6 mb-12">
          <Card>
            <CardHeader>
              <CardTitle className="text-center">
                Correct Answers
              </CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <div className="flex items-center justify-center gap-2 text-3xl font-bold text-green-500">
                <CheckCircle />
                {result.correctAnswers}
              </div>
              <p className="text-text-muted">
                out of {result.totalQuestions}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-center">Score</CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <div className="text-3xl font-bold text-primary">
                {result.score}
              </div>
            </CardContent>
          </Card>

          <Card>
            <CardHeader>
              <CardTitle className="text-center">Percentage</CardTitle>
            </CardHeader>
            <CardContent className="text-center">
              <div className="text-3xl font-bold text-primary">
                {result.percentage}%
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="flex flex-col sm:flex-row gap-4 justify-center">
          <Button variant="secondary" onClick={() => navigate('/quizzes')}>
            Back to Quizzes
          </Button>
          <Button onClick={() => navigate('/dashboard')}>
            Go to Dashboard
          </Button>
        </div>
      </div>
    </FullscreenLayout>
  )
}
