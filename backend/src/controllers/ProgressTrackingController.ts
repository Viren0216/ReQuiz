import { Request, Response, NextFunction } from "express";
import { ProgressTrackingService } from "../services/ProgressTrackingService.js";
import { AuthenticatedRequest } from "../types/AuthenticatedRequest.js";

export class ProgressTrackingController {
  private service = new ProgressTrackingService();

  getUserStats = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const userId = req.user!.userId;
      const result = await this.service.getUserStats(userId);
      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  };

  getCategoryPerformance = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const userId = req.user!.userId;
      const result = await this.service.getCategoryPerformance(userId);
      res.json({ success: true, data: result });
    } catch (error) {
      next(error);
    }
  };
}
