import { AppDataSource } from "../config/database.js";
import { RefreshToken } from "../entities/RefreshToken.js";

export class RefreshTokenRepository {
  private repository = AppDataSource.getRepository(RefreshToken);

  async create(
    tokenData: Partial<RefreshToken>
  ): Promise<RefreshToken> {
    const token = this.repository.create(tokenData);

    return await this.repository.save(token);
  }

  async findByTokenHash(
    tokenHash: string
  ): Promise<RefreshToken | null> {
    return await this.repository.findOne({
      where: { tokenHash },
      relations: {
        user: true,
      },
    });
  }

  async save(token: RefreshToken): Promise<RefreshToken> {
    return await this.repository.save(token);
  }
}
