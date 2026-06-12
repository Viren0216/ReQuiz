import type { QuestionForQuizTaking, QuestionType } from '@/types'

interface OptionsListProps {
  question: QuestionForQuizTaking
  selectedOptionIds: number[]
  onSelectOption: (optionId: number) => void
  onToggleOption: (optionId: number) => void
}

export function OptionsList({
  question,
  selectedOptionIds,
  onSelectOption,
  onToggleOption,
}: OptionsListProps) {
  const isSingleChoice = question.questionType === 'SINGLE_CHOICE' as QuestionType
  const isTrueFalse = question.questionType === 'TRUE_FALSE' as QuestionType

  return (
    <div className="space-y-3">
      {question.options.map((option) => {
        const isSelected = selectedOptionIds.includes(option.id)
        return (
          <button
            key={option.id}
            onClick={() =>
              isSingleChoice || isTrueFalse
                ? onSelectOption(option.id)
                : onToggleOption(option.id)
            }
            className={`w-full text-left p-4 rounded-lg border-2 transition-all ${
              isSelected
                ? 'border-primary bg-primary/10'
                : 'border-border hover:border-primary/50 hover:bg-surface'
            }`}
          >
            <span className="font-medium">
              {option.optionText}
            </span>
            {option.optionImage && (
              <img
                src={option.optionImage}
                alt="Option"
                className="mt-2 max-w-full rounded-md"
              />
            )}
          </button>
        )
      })}
    </div>
  )
}
