import {
  UserRepository,
  BadgeRepository,
  UserBadgeRepository,
  QuizAttemptRepository,
} from "../repositories/index.js";
import { Badge, BadgeType } from "../entities/Badge.js";
import { AppDataSource } from "../config/database.js";
import { User } from "../entities/User.js";

export class GamificationService {
  private userRepo = new UserRepository();
  private badgeRepo = new BadgeRepository();
  private userBadgeRepo = new UserBadgeRepository();
  private quizAttemptRepo = new QuizAttemptRepository();

  async initializeBadges() {
    const existingBadges = await this.badgeRepo.findAll();
    if (existingBadges.length > 0) return;

    const defaultBadges = [
      {
        type: BadgeType.BEGINNER,
        name: "Beginner",
        description: "Complete your first quiz",
      },
      {
        type: BadgeType.EXPLORER,
        name: "Explorer",
        description: "Complete 10 quizzes",
      },
      {
        type: BadgeType.EXPERT,
        name: "Expert",
        description: "Maintain an average score of 80% or higher",
      },
      {
        type: BadgeType.CHAMPION,
        name: "Champion",
        description: "Reach the top of a quiz leaderboard",
      },
    ];

    for (const badgeData of defaultBadges) {
      await this.badgeRepo.create(badgeData);
    }
  }

  async awardPoints(userId: number, points: number) {
    const user = await this.userRepo.findById(userId);
    if (!user) return;
    user.totalPoints += points;
    await this.userRepo.save(user);
  }

  async checkAndAwardBadges(userId: number) {
    const user = await this.userRepo.findById(userId);
    if (!user) return;

    const attempts = await this.quizAttemptRepo.findUserAttempts(userId);
    const badges = await this.badgeRepo.findAll();

    for (const badge of badges) {
      const alreadyHas = await this.userBadgeRepo.findByUserIdAndBadgeId(
        userId,
        badge.id
      );
      if (alreadyHas) continue;

      let shouldAward = false;

      switch (badge.type) {
        case BadgeType.BEGINNER:
          shouldAward = attempts.length >= 1;
          break;
        case BadgeType.EXPLORER:
          shouldAward = attempts.length >= 10;
          break;
        case BadgeType.EXPERT:
          if (attempts.length > 0) {
            const avg =
              attempts.reduce((sum, a) => sum + Number(a.percentage), 0) / attempts.length;
            shouldAward = avg >= 80;
          }
          break;
        case BadgeType.CHAMPION:
          // For now, let's skip this one or implement leaderboard check later
          break;
      }

      if (shouldAward) {
        await this.userBadgeRepo.create({
          user,
          badge,
          earnedAt: new Date(),
        });
      }
    }
  }

  async getUserBadges(userId: number) {
    return await this.userBadgeRepo.findByUserId(userId);
  }
}
