import { QuizRepository } from "../repositories/QuizRepository.js";
import { UserRepository } from "../repositories/UserRepository.js";
import { CategoryRepository } from "../repositories/CategoryRepository.js";
import { Quiz } from "../entities/Quiz.js";
import { Category } from "../entities/Category.js";
import { UserRole } from "../constants/enums/UserRole.js";

export class QuizService {
  private quizRepo = new QuizRepository();
  private userRepo = new UserRepository();
  private categoryRepo = new CategoryRepository();

  async createQuiz(userId: number, data: any) {
    const user = await this.userRepo.findById(userId);
    if (!user) throw new Error("User not found");

    let category: Category;
    if (data.categoryId || data.category) {
      const catId = data.categoryId || (typeof data.category === 'object' ? data.category.id : data.category);
      const foundCategory = await this.categoryRepo.findById(catId);
      if (!foundCategory) throw new Error("Category not found");
      category = foundCategory;
    } else {
      throw new Error("Category is required");
    }

    // Map questions and options to proper entity structure
    const mappedQuestions = (data.questions || []).map((q: any) => ({
      questionText: q.questionText,
      questionType: q.questionType,
      questionImage: q.questionImage || null,
      points: q.points,
      options: (q.options || []).map((o: any) => ({
        optionText: o.optionText,
        displayOrder: o.displayOrder,
        isCorrect: o.isCorrect || false,
      })),
    }));

    const quizData: Partial<Quiz> = {
      title: data.title,
      description: data.description || "",
      category: category,
      difficulty: data.difficulty,
      timeLimitMinutes: data.timeLimitMinutes || 0,
      createdBy: user,
      isPublished: false,
      questions: mappedQuestions,
    };

    const quiz = await this.quizRepo.create(quizData);
    return quiz;
  }

  async getQuiz(userId: number | null, role: string | undefined, id: number) {
    const quiz = await this.quizRepo.findById(id);
    if (!quiz) throw new Error("Quiz not found");

    if (!quiz.isPublished) {
      if (!userId) throw new Error("Quiz not published");
      if (role !== UserRole.ADMIN && quiz.createdBy.id !== userId) throw new Error("Not authorized to view this quiz");
    }

    return quiz;
  }

  async listVisibleQuizzes(userId?: number, role?: string) {
    if (role === UserRole.ADMIN) {
      return await this.quizRepo.findAllNonDeleted();
    }
    if (userId) {
      return await this.quizRepo.findAllVisible(userId);
    }
    return await this.quizRepo.findAllPublished();
  }

  async listMyQuizzes(userId: number) {
    console.log("QuizService.listMyQuizzes - userId:", userId);
    try {
      const result = await this.quizRepo.findByUserId(userId);
      console.log("QuizService.listMyQuizzes - result:", result);
      return result;
    } catch (err) {
      console.error("QuizService.listMyQuizzes - error:", err);
      throw err;
    }
  }

  async updateQuiz(userId: number, id: number, data: any) {
    console.log("[QuizService.updateQuiz] Incoming payload:", JSON.stringify(data, null, 2));
    
    const quiz = await this.quizRepo.findById(id);
    if (!quiz) throw new Error("Quiz not found");
    if (quiz.createdBy.id !== userId) throw new Error("Not authorized");

    console.log("[QuizService.updateQuiz] Questions before update:", JSON.stringify(quiz.questions, null, 2));

    if (data.categoryId) {
      const category = await this.categoryRepo.findById(data.categoryId);
      if (!category) throw new Error("Category not found");
      quiz.category = category;
      delete data.categoryId;
    }

    // Handle questions update
    if (data.questions) {
      // Delete all existing questions first
      quiz.questions = [];
      
      // Add new questions
      const mappedQuestions = (data.questions || []).map((q: any) => ({
        questionText: q.questionText,
        questionType: q.questionType,
        questionImage: q.questionImage || null,
        points: q.points,
        options: (q.options || []).map((o: any) => ({
          optionText: o.optionText,
          displayOrder: o.displayOrder,
          isCorrect: o.isCorrect || false,
        })),
      }));
      quiz.questions = mappedQuestions as any;
      
      delete data.questions;
    }

    if (data.title !== undefined) quiz.title = data.title;
    if (data.description !== undefined) quiz.description = data.description;
    if (data.difficulty !== undefined) quiz.difficulty = data.difficulty;
    if (data.timeLimitMinutes !== undefined) quiz.timeLimitMinutes = data.timeLimitMinutes;
    const savedQuiz = await this.quizRepo.save(quiz);
    
    console.log("[QuizService.updateQuiz] Questions after save:", JSON.stringify(savedQuiz.questions, null, 2));
    
    return savedQuiz;
  }

  async deleteQuiz(userId: number, id: number) {
    const quiz = await this.quizRepo.findById(id);
    if (!quiz) throw new Error("Quiz not found");
    if (quiz.createdBy.id !== userId) throw new Error("Not authorized");
    await this.quizRepo.delete(id);
    return { message: "Deleted" };
  }

  async publishQuiz(userId: number, id: number, publish: boolean) {
    const quiz = await this.quizRepo.findById(id);
    if (!quiz) throw new Error("Quiz not found");
    if (quiz.createdBy.id !== userId) throw new Error("Not authorized");
    quiz.isPublished = publish;
    await this.quizRepo.save(quiz);
    return quiz;
  }
}
