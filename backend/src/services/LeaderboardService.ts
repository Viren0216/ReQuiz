import { AppDataSource } from "../config/database.js";
import { QuizAttempt } from "../entities/QuizAttempt.js";
import { User } from "../entities/User.js";
import { UserRole } from "../constants/enums/UserRole.js";

export class LeaderboardService {
  async getQuizLeaderboard(quizId: number, limit = 10) {
    const attempts = await AppDataSource.getRepository(QuizAttempt)
      .createQueryBuilder("attempt")
      .leftJoinAndSelect("attempt.user", "user")
      .where("attempt.quiz.id = :quizId", { quizId })
      .andWhere("user.role = :role", { role: UserRole.USER })
      .orderBy("attempt.score", "DESC")
      .addOrderBy("attempt.timeTakenSeconds", "ASC")
      .take(limit)
      .getMany();

    return attempts.map((attempt, index) => ({
      rank: index + 1,
      username: attempt.user.username,
      userId: attempt.user.id,
      score: Number(attempt.score),
      percentage: Number(attempt.percentage),
      timeTakenSeconds: attempt.timeTakenSeconds,
      completedAt: attempt.submittedAt,
    }));
  }

  async getGlobalLeaderboard(limit = 10) {
    const users = await AppDataSource.getRepository(User)
      .createQueryBuilder("user")
      .where("user.role = :role", { role: UserRole.USER })
      .orderBy("user.totalPoints", "DESC")
      .take(limit)
      .getMany();

    const userIds = users.map((u) => u.id);
    const countRows: { userId: number; count: string }[] =
      userIds.length > 0
        ? await AppDataSource.getRepository(QuizAttempt)
            .createQueryBuilder("attempt")
            .select("attempt.userId", "userId")
            .addSelect("COUNT(attempt.id)", "count")
            .where("attempt.userId IN (:...userIds)", { userIds })
            .groupBy("attempt.userId")
            .getRawMany()
        : [];

    const countMap = new Map<number, number>(
      countRows.map((r) => [Number(r.userId), Number(r.count)]),
    );

    return users.map((user, index) => ({
      rank: index + 1,
      userId: user.id,
      username: user.username,
      totalPoints: user.totalPoints,
      quizzesCompleted: countMap.get(user.id) ?? 0,
    }));
  }
}
