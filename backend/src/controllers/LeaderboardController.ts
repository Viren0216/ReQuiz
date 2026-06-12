import { Request, Response, NextFunction } from "express";
import { LeaderboardService } from "../services/LeaderboardService.js";

export class LeaderboardController {
  private service = new LeaderboardService();

  getQuizLeaderboard = async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const quizId = parseInt(req.params.quizId as string);
      const limit = parseInt(req.query.limit as string) || 10;
      const result = await this.service.getQuizLeaderboard(quizId, limit);
      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  };

  getGlobalLeaderboard = async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const limit = parseInt(req.query.limit as string) || 10;
      const result = await this.service.getGlobalLeaderboard(limit);
      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  };
}
