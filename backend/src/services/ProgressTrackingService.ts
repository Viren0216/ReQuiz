import { AppDataSource } from "../config/database.js";
import { QuizAttempt } from "../entities/QuizAttempt.js";
import { Category } from "../entities/Category.js";
import { UserBadge } from "../entities/UserBadge.js";

export class ProgressTrackingService {
  async getUserStats(userId: number) {
    console.log("ProgressTrackingService.getUserStats called with userId:", userId);
    const attempts = await AppDataSource.getRepository(QuizAttempt).find({
      where: { user: { id: userId } },
      relations: { quiz: true },
    });
    console.log("ProgressTrackingService.getUserStats - attempts:", attempts);

    const totalQuizzesTaken = attempts.length;
    const totalQuizzesPassed = attempts.filter(
      (a) => Number(a.percentage) >= 50
    ).length;

    const percentages = attempts.map((a) => Number(a.percentage));
    console.log("ProgressTrackingService.getUserStats - percentages:", percentages);
    const averageScore =
      percentages.length > 0
        ? percentages.reduce((a, b) => a + b, 0) / percentages.length
        : 0;
    const bestScore = percentages.length > 0 ? Math.max(...percentages) : 0;
    const worstScore = percentages.length > 0 ? Math.min(...percentages) : 0;

    const result = {
      totalQuizzesTaken,
      totalQuizzesPassed,
      averageScore: Math.round(averageScore * 100) / 100,
      bestScore,
      worstScore,
    };
    console.log("ProgressTrackingService.getUserStats returning:", result);
    return result;
  }

  async getCategoryPerformance(userId: number) {
    const attempts = await AppDataSource.getRepository(QuizAttempt).find({
      where: { user: { id: userId } },
      relations: { quiz: {
        category: true
      } 
    },
    });

    const categoryStats: { [key: string]: { total: number; sum: number } } = {};

    for (const attempt of attempts) {
      const categoryName = attempt.quiz.category?.name || "Unknown";
      if (!categoryStats[categoryName]) {
        categoryStats[categoryName] = { total: 0, sum: 0 };
      }
      categoryStats[categoryName].total++;
      categoryStats[categoryName].sum += attempt.percentage;
    }

    return Object.entries(categoryStats).map(([name, stats]) => ({
      category: name,
      averagePercentage:
        stats.total > 0 ? Math.round((stats.sum / stats.total) * 100) / 100 : 0,
      totalAttempts: stats.total,
    }));
  }
}
