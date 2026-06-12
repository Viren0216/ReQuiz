import { Request, Response, NextFunction } from "express";
import { AdminService } from "../services/AdminService.js";
import { AuthenticatedRequest } from "../types/AuthenticatedRequest.js";

export class AdminController {
  private service = new AdminService();

  getDashboardStats = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const stats = await this.service.getDashboardStats();
      res.json({ success: true, data: stats });
    } catch (error) {
      next(error);
    }
  };

  getAllUsers = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const users = await this.service.getAllUsers();
      res.json({ success: true, data: users });
    } catch (error) {
      next(error);
    }
  };

  updateUserStatus = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const userId = parseInt(req.params.userId as string);
      const { isActive } = req.body;
      const user = await this.service.updateUserStatus(userId, isActive);
      res.json({ success: true, data: user });
    } catch (error) {
      next(error);
    }
  };

  getAllCategories = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const categories = await this.service.getAllCategories();
      res.json({ success: true, data: categories });
    } catch (error) {
      next(error);
    }
  };

  createCategory = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const { name, description } = req.body;
      const category = await this.service.createCategory(name, description);
      res.status(201).json({ success: true, data: category });
    } catch (error) {
      next(error);
    }
  };

  updateCategory = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const categoryId = parseInt(req.params.categoryId as string);
      const { name, description } = req.body;
      const category = await this.service.updateCategory(
        categoryId,
        name,
        description
      );
      res.json({ success: true, data: category });
    } catch (error) {
      next(error);
    }
  };

  deleteCategory = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const categoryId = parseInt(req.params.categoryId as string);
      await this.service.deleteCategory(categoryId);
      res.json({ success: true, message: "Category deleted successfully" });
    } catch (error) {
      next(error);
    }
  };

  getAllQuizzes = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const quizzes = await this.service.getAllQuizzes();
      res.json({ success: true, data: quizzes });
    } catch (error) {
      next(error);
    }
  };

  moderateQuiz = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const quizId = parseInt(req.params.quizId as string);
      const { isPublished } = req.body;
      const quiz = await this.service.moderateQuiz(quizId, isPublished);
      res.json({ success: true, data: quiz });
    } catch (error) {
      next(error);
    }
  };

  deleteQuiz = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const quizId = parseInt(req.params.quizId as string);
      const quiz = await this.service.deleteQuiz(quizId);
      res.json({ success: true, data: quiz });
    } catch (error) {
      next(error);
    }
  };
}
