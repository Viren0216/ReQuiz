import { AppDataSource } from "../config/database.js";
import { User } from "../entities/User.js";
import { Quiz } from "../entities/Quiz.js";
import { QuizAttempt } from "../entities/QuizAttempt.js";
import { Category } from "../entities/Category.js";
import {
  UserRepository,
  CategoryRepository,
  QuizRepository,
} from "../repositories/index.js";
import { UserRole } from "../constants/enums/UserRole.js";
import { NotFoundError } from "../errors/NotFoundError.js";
import { ConflictError } from "../errors/ConflictError.js";

export class AdminService {
  private userRepo = new UserRepository();
  private categoryRepo = new CategoryRepository();
  private quizRepo = new QuizRepository();

  async getDashboardStats() {
    const totalUsers = await AppDataSource.getRepository(User).count();
    const activeUsers = await AppDataSource.getRepository(User).count({
      where: { isActive: true },
    });
    const totalQuizzes = await AppDataSource.getRepository(Quiz).count();
    const totalAttempts =
      await AppDataSource.getRepository(QuizAttempt).count();

    return {
      totalUsers,
      activeUsers,
      totalQuizzes,
      totalAttempts,
    };
  }

  async getAllUsers() {
    return await AppDataSource.getRepository(User).find({
      select: {
        id: true,
        username: true,
        email: true,
        role: true,
        isActive: true,
        isVerified: true,
      },
    });
  }

  async updateUserStatus(userId: number, isActive: boolean) {
    const user = await this.userRepo.findById(userId);
    if (!user) {
      throw new Error("User not found");
    }
    user.isActive = isActive;
    return await this.userRepo.save(user);
  }

  async getAllCategories() {
    return await this.categoryRepo.findAll();
  }

  async createCategory(name: string, description?: string) {
    const existing = await this.categoryRepo.findByName(name);
    if (existing) {
      throw new Error("Category already exists");
    }
    return await this.categoryRepo.create({ name, description });
  }

  async updateCategory(
    categoryId: number,
    name?: string,
    description?: string,
  ) {
    const category = await this.categoryRepo.findById(categoryId);
    if (!category) {
      throw new Error("Category not found");
    }
    if (name) category.name = name;
    if (description) category.description = description;
    return await this.categoryRepo.save(category);
  }

  async deleteCategory(categoryId: number) {
    const category = await this.categoryRepo.findById(categoryId);
    if (!category) {
      throw new NotFoundError("Category not found");
    }

    const quizCount = await AppDataSource.getRepository(Quiz).count({
      where: { category: { id: categoryId }, isDeleted: false },
    });
    if (quizCount > 0) {
      throw new ConflictError(
        `Cannot delete category: ${quizCount} quiz(es) are using it. Reassign or delete them first.`
      );
    }

    await this.categoryRepo.delete(categoryId);
  }

  async getAllQuizzes() {
    const quizzes = await AppDataSource.getRepository(Quiz).find({
      where: { isDeleted: false },
      relations: { createdBy: true, category: true, questions: true },
    });

    return quizzes.map((quiz) => ({
      id: quiz.id,
      title: quiz.title,
      description: quiz.description,
      difficulty: quiz.difficulty,
      timeLimitMinutes: quiz.timeLimitMinutes,
      isPublished: quiz.isPublished,
      createdAt: quiz.createdAt,
      category: quiz.category,
      questionCount: quiz.questions?.length || 0,
      createdBy: {
        id: quiz.createdBy.id,
        username: quiz.createdBy.username,
        email: quiz.createdBy.email,
      },
      questions: undefined,
    }));
  }

  async moderateQuiz(quizId: number, isPublished: boolean) {
    const quiz = await this.quizRepo.findById(quizId);
    if (!quiz) {
      throw new Error("Quiz not found");
    }
    quiz.isPublished = isPublished;
    return await this.quizRepo.save(quiz);
  }

  async deleteQuiz(quizId: number) {
    const quiz = await this.quizRepo.findById(quizId);
    if (!quiz) {
      throw new Error("Quiz not found");
    }
    quiz.isDeleted = true;
    return await this.quizRepo.save(quiz);
  }
}
