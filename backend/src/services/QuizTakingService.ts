import { QuizRepository } from "../repositories/QuizRepository.js";
import { UserRepository } from "../repositories/UserRepository.js";
import { QuizAttemptRepository } from "../repositories/QuizAttemptRepository.js";
import { Question } from "../entities/Question.js";
import { QuestionOption } from "../entities/QuestionOption.js";
import { QuizAttempt } from "../entities/QuizAttempt.js";
import { AttemptAnswer } from "../entities/AttemptAnswer.js";
import { AttemptStatus } from "../constants/enums/AttemptStatus.js";
import { UserRole } from "../constants/enums/UserRole.js";
import { NotFoundError } from "../errors/NotFoundError.js";
import { UnauthorizedError } from "../errors/UnauthorizedError.js";
import { ValidationError } from "../errors/ValidationError.js";
import { AppDataSource } from "../config/database.js";
import { GamificationService } from "./GamificationService.js";

export interface QuizAnswer {
  questionId: number;
  selectedOptionIds: number[];
}

export class QuizTakingService {
  private quizRepo = new QuizRepository();
  private userRepo = new UserRepository();
  private quizAttemptRepo = new QuizAttemptRepository();
  private gamificationService = new GamificationService();

  async startQuiz(userId: number, role: string, quizId: number) {
    console.log("QuizTakingService.startQuiz called with userId:", userId, "role:", role, "quizId:", quizId);
    const quiz = await this.quizRepo.findById(quizId);
    console.log("QuizTakingService.startQuiz - quiz found:", quiz);
    if (!quiz) {
      throw new NotFoundError("Quiz not found");
    }
    if (quiz.isDeleted) {
      throw new UnauthorizedError("Quiz is not available");
    }
    if (!quiz.isPublished) {
      if (role !== UserRole.ADMIN && quiz.createdBy.id !== userId) {
        throw new UnauthorizedError("Quiz is not available");
      }
    }

    const user = await this.userRepo.findById(userId);
    if (!user) {
      throw new UnauthorizedError("User not found");
    }

    // Shuffle questions if needed
    let shuffledQuestions = [...quiz.questions];
    // Here you could add shuffle logic, but for now let's just return the questions (without correct answers)
    const sanitizedQuestions = shuffledQuestions.map((q) => ({
      id: q.id,
      questionText: q.questionText,
      questionImage: q.questionImage,
      questionType: q.questionType,
      options: q.options.map((o) => ({
        id: o.id,
        optionText: o.optionText,
        optionImage: o.optionImage,
        displayOrder: o.displayOrder,
      })),
    }));

    return {
      quiz: {
        id: quiz.id,
        title: quiz.title,
        description: quiz.description,
        difficulty: quiz.difficulty,
        timeLimitMinutes: quiz.timeLimitMinutes,
      },
      questions: sanitizedQuestions,
      startTime: new Date(),
    };
  }

  async submitQuiz(
    userId: number,
    quizId: number,
    answers: QuizAnswer[],
    timeTakenSeconds: number
  ) {
    console.log("submitQuiz called with userId:", userId, "quizId:", quizId, "answers:", answers, "timeTakenSeconds:", timeTakenSeconds);
    
    if (!Array.isArray(answers)) {
      throw new ValidationError(["answers must be an array"]);
    }

    const quiz = await this.quizRepo.findById(quizId);
    if (!quiz) {
      throw new NotFoundError("Quiz not found");
    }

    const user = await this.userRepo.findById(userId);
    if (!user) {
      throw new UnauthorizedError("User not found");
    }

    const queryRunner = AppDataSource.createQueryRunner();
    await queryRunner.connect();
    await queryRunner.startTransaction();

    try {
      let totalQuestions = quiz.questions.length;
      let correctAnswersCount = 0;
      let totalPoints = 0;
      console.log("totalQuestions:", totalQuestions);

      const percentage = totalQuestions > 0 ? (correctAnswersCount / totalQuestions) * 100 : 0;

      const attemptNumber = await queryRunner.manager.count(QuizAttempt, {
        where: { user: { id: userId }, quiz: { id: quizId } },
      }) + 1;

      // First create and save the quiz attempt without answers
      const quizAttempt = queryRunner.manager.create(QuizAttempt, {
        user,
        quiz,
        startedAt: new Date(Date.now() - (timeTakenSeconds || 0) * 1000),
        submittedAt: new Date(),
        status: AttemptStatus.COMPLETED,
        timeTakenSeconds: timeTakenSeconds || 0,
        score: 0,
        percentage: 0,
        correctAnswers: 0,
        totalQuestions,
        attemptNumber,
      });

      await queryRunner.manager.save(quizAttempt);
      console.log("Quiz attempt saved with id:", quizAttempt.id);

      // Now process answers and save each attempt answer with the quizAttempt
      for (const question of quiz.questions) {
        const userAnswer = answers.find((a) => a.questionId === question.id);
        const correctOptionIds = question.options
          .filter((o) => o.isCorrect)
          .map((o) => o.id);
        let isCorrect = false;

        if (userAnswer) {
          // Check if all correct options are selected and no incorrect ones
          const allCorrectSelected = correctOptionIds.every((id) =>
            userAnswer.selectedOptionIds.includes(id)
          );
          const noIncorrectSelected = userAnswer.selectedOptionIds.every((id) =>
            correctOptionIds.includes(id)
          );
          isCorrect = allCorrectSelected && noIncorrectSelected;
        }

        if (isCorrect) {
          correctAnswersCount++;
          totalPoints += question.points;
        }

        const attemptAnswer = queryRunner.manager.create(AttemptAnswer, {
          attempt: quizAttempt,
          question,
          questionTextSnapshot: question.questionText,
          selectedOptionIds: userAnswer ? userAnswer.selectedOptionIds : [],
          correctOptionIds,
          isCorrect,
        });
        await queryRunner.manager.save(attemptAnswer);
      }

      // Now update the quiz attempt with final score/percentage
      const finalPercentage = totalQuestions > 0 ? (correctAnswersCount / totalQuestions) * 100 : 0;
      quizAttempt.score = totalPoints;
      quizAttempt.percentage = Math.round(finalPercentage * 100) / 100;
      quizAttempt.correctAnswers = correctAnswersCount;
      await queryRunner.manager.save(quizAttempt);

      await queryRunner.commitTransaction();

      // Award points and check for badges
      await this.gamificationService.awardPoints(userId, totalPoints);
      await this.gamificationService.checkAndAwardBadges(userId);

      // Determine feedback
      let feedback;
      if (finalPercentage >= 90) {
        feedback = "Excellent!";
      } else if (finalPercentage >= 75) {
        feedback = "Very Good!";
      } else if (finalPercentage >= 50) {
        feedback = "Good!";
      } else {
        feedback = "Needs Improvement";
      }

      return {
        attemptId: quizAttempt.id,
        totalQuestions,
        correctAnswers: correctAnswersCount,
        percentage: quizAttempt.percentage,
        score: quizAttempt.score,
        feedback,
        timeTakenSeconds,
      };
    } catch (error) {
      console.error("Error in submitQuiz:", error);
      await queryRunner.rollbackTransaction();
      throw error;
    } finally {
      await queryRunner.release();
    }
  }
}
