import { create } from 'zustand'
import { persist } from 'zustand/middleware'
import type { QuestionForQuizTaking } from '@/types'

interface QuizAnswer {
  questionId: number
  selectedOptionIds: number[]
}

interface QuizTakingState {
  quizId: number | null
  questions: QuestionForQuizTaking[]
  currentQuestionIndex: number
  answers: QuizAnswer[]
  timeLimitSeconds: number
  timeRemainingSeconds: number
  isTimerRunning: boolean
  isQuizSubmitted: boolean
  startTime: number | null // Unix timestamp in ms
  startQuiz: (
    quizId: number,
    questions: QuestionForQuizTaking[],
    timeLimitMinutes: number,
    startTime?: string | number | Date
  ) => void
  setCurrentQuestionIndex: (index: number) => void
  setAnswer: (questionId: number, selectedOptionIds: number[]) => void
  setTimeRemaining: (time: number | ((prev: number) => number)) => void
  setIsTimerRunning: (running: boolean) => void
  submitQuiz: () => void
  resetQuiz: () => void
}

const STORAGE_KEY = 'quiz-taking-storage'

export const useQuizTakingStore = create<QuizTakingState>()(
  persist(
    (set, get) => ({
      quizId: null,
      questions: [],
      currentQuestionIndex: 0,
      answers: [],
      timeLimitSeconds: 0,
      timeRemainingSeconds: 0,
      isTimerRunning: false,
      isQuizSubmitted: false,
      startTime: null,

      startQuiz: (quizId, questions, timeLimitMinutes, startTime) => {
        console.log("quizTakingStore.startQuiz called with quizId:", quizId);
        console.log("quizTakingStore.startQuiz timeLimitMinutes:", timeLimitMinutes);
        console.log("quizTakingStore.startQuiz startTime:", startTime);
        const now = Date.now();
        let actualStartTime: number = now;
        let safeTimeLimitMinutes: number = 5; // Default to 5 minutes if invalid
        
        // Validate timeLimitMinutes
        if (typeof timeLimitMinutes === 'number' && Number.isFinite(timeLimitMinutes) && timeLimitMinutes > 0) {
          safeTimeLimitMinutes = timeLimitMinutes;
        }
        
        if (startTime) {
          if (typeof startTime === 'string') {
            // Parse ISO string from API
            const parsed = new Date(startTime);
            console.log("quizTakingStore.startQuiz - parsed ISO startTime to Date:", parsed);
            if (!isNaN(parsed.getTime())) {
              actualStartTime = parsed.getTime();
            } else {
              actualStartTime = now;
            }
          } else if (typeof startTime === 'number' && Number.isFinite(startTime) && startTime > 0) {
            // Already a timestamp from localStorage
            actualStartTime = startTime;
          } else if (startTime instanceof Date && !isNaN(startTime.getTime())) {
            actualStartTime = startTime.getTime();
          } else {
            actualStartTime = now;
          }
        } else {
          actualStartTime = now;
        }
        
        const safeTimeLimitSeconds = safeTimeLimitMinutes * 60;
        const elapsedSeconds = Math.max(0, Math.floor((now - actualStartTime) / 1000));
        const remainingSeconds = Math.max(0, safeTimeLimitSeconds - elapsedSeconds);
        
        console.log("quizTakingStore.startQuiz - final safeTimeLimitSeconds:", safeTimeLimitSeconds);
        console.log("quizTakingStore.startQuiz - elapsedSeconds:", elapsedSeconds);
        console.log("quizTakingStore.startQuiz - remainingSeconds:", remainingSeconds);

        set({
          quizId,
          questions,
          currentQuestionIndex: 0,
          answers: [],
          timeLimitSeconds: safeTimeLimitSeconds,
          timeRemainingSeconds: remainingSeconds,
          isTimerRunning: remainingSeconds > 0,
          isQuizSubmitted: false,
          startTime: actualStartTime,
        });
      },

      setCurrentQuestionIndex: (index) => {
        set({ currentQuestionIndex: index })
      },

      setAnswer: (questionId, selectedOptionIds) => {
        set((state) => {
          const existingAnswerIndex = state.answers.findIndex(
            (a) => a.questionId === questionId
          );

          let newAnswers;
          if (existingAnswerIndex !== -1) {
            newAnswers = [...state.answers];
            newAnswers[existingAnswerIndex] = {
              questionId,
              selectedOptionIds,
            };
          } else {
            newAnswers = [
              ...state.answers,
              {
                questionId,
                selectedOptionIds,
              },
            ];
          }

          return { answers: newAnswers };
        });
      },

      setTimeRemaining: (time) => {
        const resolvedTime = typeof time === 'function' ? time(get().timeRemainingSeconds) : time;
        const safeTime = typeof resolvedTime === 'number' && Number.isFinite(resolvedTime) && resolvedTime >= 0 ? resolvedTime : 0;
        set({ timeRemainingSeconds: safeTime });
      },

      setIsTimerRunning: (running) => {
        set({ isTimerRunning: running });
      },

      submitQuiz: () => {
        set({ isTimerRunning: false, isQuizSubmitted: true });
      },

      resetQuiz: () => {
        console.log("quizTakingStore.resetQuiz called - clearing storage and state");
        localStorage.removeItem(STORAGE_KEY);
        set({
          quizId: null,
          questions: [],
          currentQuestionIndex: 0,
          answers: [],
          timeLimitSeconds: 0,
          timeRemainingSeconds: 0,
          isTimerRunning: false,
          isQuizSubmitted: false,
          startTime: null,
        });
      },
    }),
    {
      name: STORAGE_KEY,
      partialize: (state) => ({
        quizId: state.quizId,
        questions: state.questions,
        currentQuestionIndex: state.currentQuestionIndex,
        answers: state.answers,
        timeLimitSeconds: state.timeLimitSeconds,
        timeRemainingSeconds: state.timeRemainingSeconds,
        isTimerRunning: state.isTimerRunning,
        isQuizSubmitted: state.isQuizSubmitted,
        startTime: state.startTime,
      }),
      onRehydrateStorage: () => (state) => {
        if (!state || !state.startTime || !state.timeLimitSeconds) return

        // Recalibrate timer based on actual elapsed time since startTime
        const now = Date.now()
        const elapsedSeconds = Math.max(0, Math.floor((now - state.startTime) / 1000))
        const expectedRemaining = Math.max(0, state.timeLimitSeconds - elapsedSeconds)

        if (expectedRemaining <= 0) {
          state.timeRemainingSeconds = 0
          state.isTimerRunning = false
        } else if (state.timeRemainingSeconds !== expectedRemaining) {
          // Use the more conservative value to prevent timer abuse
          state.timeRemainingSeconds = Math.min(state.timeRemainingSeconds, expectedRemaining)
        }
      },
    },
  ),
)
