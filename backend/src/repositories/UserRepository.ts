import { AppDataSource } from "../config/database.js";
import { User } from "../entities/User.js";

export class UserRepository {
  private repository = AppDataSource.getRepository(User);

  async create(userData: Partial<User>): Promise<User> {
    const user = this.repository.create(userData);

    return await this.repository.save(user);
  }

  async findById(id: number): Promise<User | null> {
    return await this.repository.findOne({
      where: { id },
    });
  }

  async findByEmail(email: string): Promise<User | null> {
    return await this.repository.findOne({
      where: { email },
    });
  }

  async findByUsername(username: string): Promise<User | null> {
    return await this.repository.findOne({
      where: { username },
    });
  }

  async findByEmailVerificationTokenHash(
    tokenHash: string
  ): Promise<User | null> {
    return await this.repository.findOne({
      where: { emailVerificationTokenHash: tokenHash },
    });
  }

  async findByPasswordResetToken(
    tokenHash: string
  ): Promise<User | null> {
    return await this.repository.findOne({
      where: { passwordResetToken: tokenHash },
    });
  }

  async save(user: User): Promise<User> {
    return await this.repository.save(user);
  }
}