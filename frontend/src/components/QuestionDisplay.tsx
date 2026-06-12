import type { QuestionForQuizTaking } from '@/types'

interface QuestionDisplayProps {
  question: QuestionForQuizTaking
  questionNumber: number
  totalQuestions: number
}

export function QuestionDisplay({
  question,
  questionNumber,
  totalQuestions,
}: QuestionDisplayProps) {
  return (
    <div className="mb-8">
      <div className="flex justify-between items-center mb-6">
        <span className="text-sm font-semibold text-text-muted">
          Question {questionNumber} of {totalQuestions}
        </span>
      </div>
      <h2 className="text-2xl font-bold mb-4">{question.questionText}</h2>
      {question.questionImage && (
        <div className="mb-4">
          <img
            src={question.questionImage}
            alt="Question"
            className="max-w-full rounded-lg"
          />
        </div>
      )}
    </div>
  )
}
