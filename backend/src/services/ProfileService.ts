import { AppDataSource } from "../config/database.js";
import { User } from "../entities/User.js";
import { UpdateProfileDto } from "../validators/profile/UpdateProfileDto.js";
import { hashPassword } from "../utils/password.js";
import { comparePassword } from "../utils/password.js";
import { EmailService } from "./EmailService.js";
import { createRandomToken, hashToken } from "../utils/token.js";

const VERIFICATION_TTL_MS = 24 * 60 * 60 * 1000; // 24 hours

export class ProfileService {
  private userRepo = AppDataSource.getRepository(User);
  private emailService = new EmailService();

  private toSafeUser(user: User) {
    const { passwordHash, ...safe } = user;
    return safe as unknown as User;
  }

  async getProfile(userId: number) {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) throw new Error("User not found");
    return this.toSafeUser(user);
  }

  async updateProfile(userId: number, dto: UpdateProfileDto) {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) throw new Error("User not found");

    if (dto.username && dto.username !== user.username) {
      const existing = await this.userRepo.findOne({ where: { username: dto.username } });
      if (existing && existing.id !== user.id) throw new Error("Username already taken");
      user.username = dto.username;
    }

    if (dto.email && dto.email !== user.email) {
      const existing = await this.userRepo.findOne({ where: { email: dto.email } });
      if (existing && existing.id !== user.id) throw new Error("Email already in use");
      user.email = dto.email;
      user.isVerified = false;
      const token = createRandomToken();
      const tokenHash = hashToken(token);
      const expiresAt = new Date(Date.now() + VERIFICATION_TTL_MS);
      user.emailVerificationTokenHash = tokenHash;
      user.emailVerificationTokenExpiresAt = expiresAt;
      // Send verification email (best-effort)
      await this.emailService.sendVerificationEmail(user.email, token).catch(() => {});
    }

    await this.userRepo.save(user);
    return this.toSafeUser(user);
  }

  async updateAvatar(userId: number, avatarPath: string) {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) throw new Error("User not found");
    user.profileImage = avatarPath;
    await this.userRepo.save(user);
    return this.toSafeUser(user);
  }

  async changePassword(userId: number, currentPassword: string, newPassword: string) {
    const user = await this.userRepo.findOne({ where: { id: userId } });
    if (!user) throw new Error("User not found");

    const matches = await comparePassword(currentPassword, user.passwordHash);
    if (!matches) throw new Error("Current password is incorrect");

    user.passwordHash = await hashPassword(newPassword);
    await this.userRepo.save(user);
    return { message: "Password updated" };
  }
}
