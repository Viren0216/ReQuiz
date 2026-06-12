import { useEffect } from 'react'
import { useParams, useNavigate } from 'react-router-dom'
import { FullscreenLayout } from '@/components/FullscreenLayout'
import { QuizTimer } from '@/components/QuizTimer'
import { QuestionDisplay } from '@/components/QuestionDisplay'
import { OptionsList } from '@/components/OptionsList'
import { Button } from '@/components/ui/button'
import { Skeleton } from '@/components/ui/skeleton'
import { useQuizTakingStore } from '@/stores/quizTakingStore'
import { useStartQuiz, useSubmitQuiz } from '@/hooks/use-quizzes'
import { toast } from 'sonner'
import { ArrowLeft, ArrowRight } from 'lucide-react'

export function QuizTakingPage() {
  const { quizId } = useParams<{ quizId: string }>()
  const navigate = useNavigate()
  const parsedQuizId = Number(quizId)
  const startQuizMutation = useStartQuiz()
  const submitQuizMutation = useSubmitQuiz()

  const {
    quizId: storeQuizId,
    questions,
    currentQuestionIndex,
    answers,
    timeLimitSeconds,
    timeRemainingSeconds,
    startQuiz,
    setCurrentQuestionIndex,
    setAnswer,
    submitQuiz: submitQuizToStore,
    resetQuiz,
  } = useQuizTakingStore()

  const currentQuestion = questions[currentQuestionIndex]
  const currentAnswer = answers.find(
    (a) => a.questionId === currentQuestion?.id
  )?.selectedOptionIds || []

  // Start quiz on mount if not already in the store (e.g. page refresh with persisted state)
  useEffect(() => {
    if (parsedQuizId && (!storeQuizId || storeQuizId !== parsedQuizId)) {
      startQuizMutation.mutate(parsedQuizId)
    }
  }, [parsedQuizId, storeQuizId])

  // When start quiz mutation succeeds, initialize the store
  useEffect(() => {
    if (startQuizMutation.data) {
      resetQuiz()
      startQuiz(
        parsedQuizId,
        startQuizMutation.data.questions,
        startQuizMutation.data.quiz.timeLimitMinutes,
        startQuizMutation.data.startTime
      )
    }
  }, [startQuizMutation.data, parsedQuizId, startQuiz, resetQuiz])

  const handleTimeUp = async () => {
    await handleSubmitQuiz()
  }

  const handleSubmitQuiz = async () => {
    const store = useQuizTakingStore.getState()
    const quizIdVal = store.quizId
    if (!quizIdVal) return
    store.submitQuiz()
    try {
      const timeTaken = store.timeLimitSeconds - store.timeRemainingSeconds
      const result = await submitQuizMutation.mutateAsync({
        quizId: quizIdVal,
        answers: store.answers,
        timeTakenSeconds: timeTaken,
      })
      store.resetQuiz()
      navigate(`/quizzes/${quizIdVal}/results`, {
        state: { result },
      })
    } catch (error) {
      toast.error('Failed to submit quiz')
    }
  }

  const handleNextQuestion = () => {
    if (currentQuestionIndex < questions.length - 1) {
      setCurrentQuestionIndex(currentQuestionIndex + 1)
    }
  }

  const handlePrevQuestion = () => {
    if (currentQuestionIndex > 0) {
      setCurrentQuestionIndex(currentQuestionIndex - 1)
    }
  }

  const handleSelectOption = (optionId: number) => {
    if (!currentQuestion) return
    setAnswer(currentQuestion.id, [optionId])
  }

  const handleToggleOption = (optionId: number) => {
    if (!currentQuestion) return
    const newSelected = currentAnswer.includes(optionId)
      ? currentAnswer.filter((id) => id !== optionId)
      : [...currentAnswer, optionId]
    setAnswer(currentQuestion.id, newSelected)
  }

  if (startQuizMutation.isPending) {
    return (
      <FullscreenLayout>
        <div className="flex flex-col items-center justify-center min-h-screen p-8">
          <Skeleton className="h-10 w-1/3 mb-8" />
          <Skeleton className="h-8 w-1/2 mb-4" />
          <Skeleton className="h-4 w-full mb-2" />
          <Skeleton className="h-4 w-full mb-2" />
        </div>
      </FullscreenLayout>
    )
  }

  return (
    <FullscreenLayout>
      <div className="container mx-auto max-w-4xl p-8">
        <div className="flex justify-between items-center mb-8">
          <Button variant="ghost" onClick={() => navigate(-1)}>
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
          <QuizTimer onTimeUp={handleTimeUp} />
        </div>

        {currentQuestion && (
          <>
            <QuestionDisplay
              question={currentQuestion}
              questionNumber={currentQuestionIndex + 1}
              totalQuestions={questions.length}
            />
            <OptionsList
              question={currentQuestion}
              selectedOptionIds={currentAnswer}
              onSelectOption={handleSelectOption}
              onToggleOption={handleToggleOption}
            />

            <div className="flex justify-between mt-10">
              <Button
                variant="secondary"
                onClick={handlePrevQuestion}
                disabled={currentQuestionIndex === 0}
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Previous
              </Button>

              {currentQuestionIndex === questions.length - 1 ? (
                <Button
                  onClick={handleSubmitQuiz}
                  disabled={submitQuizMutation.isPending}
                >
                  {submitQuizMutation.isPending
                    ? 'Submitting...'
                    : 'Submit Quiz'}
                </Button>
              ) : (
                <Button onClick={handleNextQuestion}>
                  Next
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              )}
            </div>
          </>
        )}
      </div>
    </FullscreenLayout>
  )
}
