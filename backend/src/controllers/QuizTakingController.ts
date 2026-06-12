import { Request, Response, NextFunction } from "express";
import { QuizTakingService } from "../services/QuizTakingService.js";
import { AuthenticatedRequest } from "../types/AuthenticatedRequest.js";

export class QuizTakingController {
  private service = new QuizTakingService();

  startQuiz = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user!.userId;
      const role = req.user!.role;
      const quizId = parseInt(req.params.quizId as string);
      const result = await this.service.startQuiz(userId, role, quizId);
      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  };

  submitQuiz = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user!.userId;
      const quizId = parseInt(req.params.quizId as string);
      const { answers, timeTakenSeconds } = req.body;
      const result = await this.service.submitQuiz(userId, quizId, answers, timeTakenSeconds);
      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  };
}
