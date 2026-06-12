import { Request, Response, NextFunction } from "express";
import { QuizService } from "../services/QuizService.js";
import { CategoryRepository } from "../repositories/CategoryRepository.js";
import { Category } from "../entities/Category.js";

export class QuizController {
  private service = new QuizService();
  private categoryRepo = new CategoryRepository();

  create = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = (req as any).user?.userId as number;
      const quiz = await this.service.createQuiz(userId, req.body);
      res.status(201).json({ data: quiz });
    } catch (err) {
      next(err);
    }
  };

  get = async (req: Request, res: Response, next: NextFunction) => {
    try {
      console.log("QuizController.get - req.params.id:", req.params.id);
      const userId = (req as any).user?.userId as number | null;
      const role = (req as any).user?.role as string | undefined;
      const id = Number(req.params.id);
      
      if (!Number.isFinite(id) || !Number.isInteger(id) || id <= 0) {
        console.log("QuizController.get - invalid id:", id);
        return res.status(400).json({ message: `Invalid quiz id: ${req.params.id}` });
      }
      
      const quiz = await this.service.getQuiz(userId, role, id);
      res.json({ data: quiz });
    } catch (err) {
      console.error("QuizController.get - error:", err);
      next(err);
    }
  };

  list = async (req: Request, res: Response, next: NextFunction) => {
    try {
      const userId = (req as any).user?.userId as number | undefined;
      const role = (req as any).user?.role as string | undefined;
      const quizzes = await this.service.listVisibleQuizzes(userId, role);
      res.json({ data: quizzes });
    } catch (err) {
      next(err);
    }
  };

  listMy = async (req: Request, res: Response, next: NextFunction) => {
    try {
      console.log("QuizController.listMy - req.user:", (req as any).user);
      const userId = (req as any).user?.userId as number;
      console.log("QuizController.listMy - userId:", userId);
      const quizzes = await this.service.listMyQuizzes(userId);
      console.log("QuizController.listMy - quizzes found:", quizzes?.length);
      res.json({ data: quizzes });
    } catch (err) {
      console.error("QuizController.listMy - error:", err);
      next(err);
    }
  };

  update = async (req: Request, res: Response, next: NextFunction) => {
    try {
      console.log("QuizController.update - req.params.id:", req.params.id);
      const userId = (req as any).user?.userId as number;
      const id = Number(req.params.id);
      
      if (!Number.isFinite(id) || !Number.isInteger(id) || id <= 0) {
        console.log("QuizController.update - invalid id:", id);
        return res.status(400).json({ message: `Invalid quiz id: ${req.params.id}` });
      }
      
      const updated = await this.service.updateQuiz(userId, id, req.body);
      res.json({ data: updated });
    } catch (err) {
      console.error("QuizController.update - error:", err);
      next(err);
    }
  };

  remove = async (req: Request, res: Response, next: NextFunction) => {
    try {
      console.log("QuizController.remove - req.params.id:", req.params.id);
      const userId = (req as any).user?.userId as number;
      const id = Number(req.params.id);
      
      if (!Number.isFinite(id) || !Number.isInteger(id) || id <= 0) {
        console.log("QuizController.remove - invalid id:", id);
        return res.status(400).json({ message: `Invalid quiz id: ${req.params.id}` });
      }
      
      const result = await this.service.deleteQuiz(userId, id);
      res.json(result);
    } catch (err) {
      console.error("QuizController.remove - error:", err);
      next(err);
    }
  };

  publish = async (req: Request, res: Response, next: NextFunction) => {
    try {
      console.log("QuizController.publish - req.params.id:", req.params.id);
      const userId = (req as any).user?.userId as number;
      const id = Number(req.params.id);
      
      if (!Number.isFinite(id) || !Number.isInteger(id) || id <= 0) {
        console.log("QuizController.publish - invalid id:", id);
        return res.status(400).json({ message: `Invalid quiz id: ${req.params.id}` });
      }
      
      const { publish } = req.body;
      const result = await this.service.publishQuiz(userId, id, Boolean(publish));
      res.json({ data: result });
    } catch (err) {
      console.error("QuizController.publish - error:", err);
      next(err);
    }
  };

  listCategories = async (_req: Request, res: Response, next: NextFunction) => {
    try {
      const categories = await this.categoryRepo.findAll();
      // We don't need to send all quizzes in public category response
      const categoriesWithoutQuizzes = categories.map(({ id, name, description }: Category) => ({
        id,
        name,
        description,
      }));
      res.json({ data: categoriesWithoutQuizzes });
    } catch (err) {
      next(err);
    }
  };
}