import { AppDataSource } from "../config/database.js";
import { UserBadge } from "../entities/UserBadge.js";

export class UserBadgeRepository {
  private repository = AppDataSource.getRepository(UserBadge);

  async create(userBadgeData: Partial<UserBadge>): Promise<UserBadge> {
    const userBadge = this.repository.create(userBadgeData);
    return await this.repository.save(userBadge);
  }

  async findByUserId(userId: number): Promise<UserBadge[]> {
    return await this.repository.find({
      where: { user: { id: userId } },
      relations: { badge: true},
    });
  }

  async findByUserIdAndBadgeId(
    userId: number,
    badgeId: number
  ): Promise<UserBadge | null> {
    return await this.repository.findOne({
      where: { user: { id: userId }, badge: { id: badgeId } },
    });
  }
}
