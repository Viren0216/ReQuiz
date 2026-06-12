import { useEffect, useCallback, useRef } from 'react'
import { useQuizTakingStore } from '@/stores/quizTakingStore'
import { Clock } from 'lucide-react'

interface QuizTimerProps {
  onTimeUp?: () => void
}

export function QuizTimer({ onTimeUp }: QuizTimerProps) {
  const timeRemainingSeconds = useQuizTakingStore((s) => s.timeRemainingSeconds)
  const isTimerRunning = useQuizTakingStore((s) => s.isTimerRunning)
  const setTimeRemaining = useQuizTakingStore((s) => s.setTimeRemaining)
  const setIsTimerRunning = useQuizTakingStore((s) => s.setIsTimerRunning)
  const onTimeUpRef = useRef(onTimeUp)
  onTimeUpRef.current = onTimeUp

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60).toString().padStart(2, '0')
    const secs = (seconds % 60).toString().padStart(2, '0')
    return `${mins}:${secs}`
  }

  const tick = useCallback(() => {
    const store = useQuizTakingStore.getState()
    const prev = store.timeRemainingSeconds
    if (prev <= 1) {
      store.setTimeRemaining(0)
      store.setIsTimerRunning(false)
      onTimeUpRef.current?.()
    } else {
      store.setTimeRemaining(prev - 1)
    }
  }, [])

  useEffect(() => {
    if (isTimerRunning && timeRemainingSeconds > 0) {
      const timerId = setInterval(tick, 1000)
      return () => clearInterval(timerId)
    }
  }, [isTimerRunning, timeRemainingSeconds, tick])

  return (
    <div className="flex items-center gap-2 text-lg font-semibold">
      <Clock
        className={
          timeRemainingSeconds < 60
            ? 'text-red-500 animate-pulse'
            : 'text-primary'
        }
      />
      <span className={timeRemainingSeconds < 60 ? 'text-red-500' : ''}>
        {formatTime(timeRemainingSeconds)}
      </span>
    </div>
  )
}
