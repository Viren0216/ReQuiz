import { AppDataSource } from "../config/database.js";
import { Quiz } from "../entities/Quiz.js";

export class QuizRepository {
  private repository = AppDataSource.getRepository(Quiz);

  async create(quizData: Partial<Quiz>): Promise<Quiz> {
    const quiz = this.repository.create(quizData);

    return await this.repository.save(quiz);
  }

 async findById(id: number): Promise<Quiz | null> {
  return await this.repository.findOne({
    where: { id },
    relations: {
      createdBy: true,
      category: true,
      questions: {
        options: true,
      },
    },
  });
}

async findPublishedById(
  id: number
): Promise<Quiz | null> {
  return await this.repository.findOne({
    where: {
      id,
      isPublished: true,
    },
    relations: {
      questions: {
        options: true,
      },
    },
  });
}

  async findAllPublished(): Promise<Quiz[]> {
    return await this.repository.find({
      where: {
        isPublished: true,
        isDeleted: false
      },
      select: {
        id: true,
        title: true,
        description: true,
        difficulty: true,
        timeLimitMinutes: true,
        isPublished: true,
        createdAt: true,
        updatedAt: true,
        category: {
          id: true,
          name: true,
          description: true
        }
      },
      relations: { category: true }
    });
  }

  async findByUserId(userId: number): Promise<Quiz[]> {
    console.log("QuizRepository.findByUserId - userId:", userId);
    try {
      // Filter out deleted quizzes too!
      const result = await this.repository.find({
        where: {
          createdBy: { id: userId },
          isDeleted: false
        },
        relations: { category: true, createdBy: false }, // No category quizzes, but category only id/name/description!
        select: {
          id: true,
          title: true,
          description: true,
          difficulty: true,
          timeLimitMinutes: true,
          isPublished: true,
          isDeleted: true,
          createdAt: true,
          updatedAt: true,
          category: {
            id: true,
            name: true,
            description: true
          }
        },
        order: { createdAt: 'DESC' },
      });
      console.log("QuizRepository.findByUserId - result:", result);
      return result;
    } catch (err) {
      console.error("QuizRepository.findByUserId - error:", err);
      throw err;
    }
  }

  async findAllNonDeleted(): Promise<Quiz[]> {
    return await this.repository.find({
      where: { isDeleted: false },
      select: {
        id: true,
        title: true,
        description: true,
        difficulty: true,
        timeLimitMinutes: true,
        isPublished: true,
        createdAt: true,
        updatedAt: true,
        category: {
          id: true,
          name: true,
          description: true,
        },
      },
      relations: { category: true },
      order: { createdAt: "DESC" },
    });
  }

  async findAllVisible(userId: number): Promise<Quiz[]> {
    // Published quizzes visible to everyone
    const published = await this.repository.find({
      where: { isPublished: true, isDeleted: false },
      select: {
        id: true,
        title: true,
        description: true,
        difficulty: true,
        timeLimitMinutes: true,
        isPublished: true,
        createdAt: true,
        updatedAt: true,
        category: {
          id: true,
          name: true,
          description: true,
        },
      },
      relations: { category: true },
    });

    // User's own quizzes (published + unpublished)
    const own = await this.repository.find({
      where: { createdBy: { id: userId }, isDeleted: false },
      select: {
        id: true,
        title: true,
        description: true,
        difficulty: true,
        timeLimitMinutes: true,
        isPublished: true,
        createdAt: true,
        updatedAt: true,
        category: {
          id: true,
          name: true,
          description: true,
        },
      },
      relations: { category: true },
    });

    // Deduplicate by id (own quiz may also be published)
    const map = new Map<number, Quiz>();
    for (const q of published) map.set(q.id, q);
    for (const q of own) map.set(q.id, q);

    return Array.from(map.values()).sort(
      (a, b) => (b.createdAt?.getTime() || 0) - (a.createdAt?.getTime() || 0),
    );
  }

  async save(quiz: Quiz): Promise<Quiz> {
    return await this.repository.save(quiz);
  }

  async delete(id: number): Promise<void> {
    await this.repository.delete(id);
  }
}