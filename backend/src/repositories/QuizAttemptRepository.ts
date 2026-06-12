import { AppDataSource } from "../config/database.js";
import { QuizAttempt } from "../entities/QuizAttempt.js";

export class QuizAttemptRepository {
  private repository = AppDataSource.getRepository(QuizAttempt);

  async create(attemptData: Partial<QuizAttempt>): Promise<QuizAttempt> {
    const attempt = this.repository.create(attemptData);

    return await this.repository.save(attempt);
  }

  async findById(id: number): Promise<QuizAttempt | null> {
    return await this.repository.findOne({
      where: { id },
      relations: {
        user: true,
        quiz: true,
        answers: true,
      },
    });
  }

  async findUserAttempts(userId: number): Promise<QuizAttempt[]> {
    return await this.repository.find({
      where: {
        user: {
          id: userId,
        },
      },
      relations: {
        quiz: true,
      },
      order: {
        createdAt: "DESC",
      },
    });
  }

  async save(attempt: QuizAttempt): Promise<QuizAttempt> {
    return await this.repository.save(attempt);
  }
}
