import { Request, Response, NextFunction } from "express";
import { GamificationService } from "../services/GamificationService.js";
import { AuthenticatedRequest } from "../types/AuthenticatedRequest.js";

export class GamificationController {
  private service = new GamificationService();

  getUserBadges = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const userId = req.user!.userId;
      const badges = await this.service.getUserBadges(userId);
      res.json({ success: true, data: badges });
    } catch (error) {
      next(error);
    }
  };
}
