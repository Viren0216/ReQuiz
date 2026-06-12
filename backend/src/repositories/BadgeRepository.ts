import { AppDataSource } from "../config/database.js";
import { Badge, BadgeType } from "../entities/Badge.js";

export class BadgeRepository {
  private repository = AppDataSource.getRepository(Badge);

  async create(badgeData: Partial<Badge>): Promise<Badge> {
    const badge = this.repository.create(badgeData);
    return await this.repository.save(badge);
  }

  async findAll(): Promise<Badge[]> {
    return await this.repository.find();
  }

  async findById(id: number): Promise<Badge | null> {
    return await this.repository.findOne({ where: { id } });
  }

  async findByType(type: string): Promise<Badge | null> {
    return await this.repository.findOne({ where: { type: type as BadgeType } });
  }

  async save(badge: Badge): Promise<Badge> {
    return await this.repository.save(badge);
  }
}
