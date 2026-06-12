import { UserRepository } from "../repositories/UserRepository.js";
import { RefreshTokenRepository } from "../repositories/RefreshTokenRepository.js";
import { EmailService } from "./EmailService.js";
import { env } from "../config/env.js";

import { hashPassword, comparePassword } from "../utils/password.js";
import { createRandomToken, hashToken } from "../utils/token.js";
import { generateAccessToken } from "../utils/jwt.js";

import { RegisterUserDto } from "../validators/auth/RegisterUserDto.js";
import { LoginUserDto } from "../validators/auth/LoginUserDto.js";

import { UserRole } from "../constants/enums/UserRole.js";
import { ConflictError } from "../errors/ConflictError.js";
import { UnauthorizedError } from "../errors/UnauthorizedError.js";

const DEFAULT_REFRESH_TOKEN_DAYS = 7;
const REMEMBER_ME_REFRESH_TOKEN_DAYS = 30;

export class AuthService {
  private userRepository = new UserRepository();
  private refreshTokenRepository = new RefreshTokenRepository();
  private emailService = new EmailService();

  async register(data: RegisterUserDto) {
    const existingEmail = await this.userRepository.findByEmail(data.email);

    if (existingEmail) {
      throw new ConflictError("Email already exists");
    }

    const existingUsername = await this.userRepository.findByUsername(
      data.username,
    );

    if (existingUsername) {
      throw new ConflictError("Username already exists");
    }

    const passwordHash = await hashPassword(data.password);
    const verificationToken = createRandomToken();
    const verificationTokenHash = hashToken(verificationToken);
    const verificationExpiresAt = new Date(
      Date.now() + 24 * 60 * 60 * 1000
    );

    const user = await this.userRepository.create({
      username: data.username,
      email: data.email,
      passwordHash,
      role: UserRole.USER,
      emailVerificationTokenHash: verificationTokenHash,
      emailVerificationTokenExpiresAt: verificationExpiresAt,
    });

    console.log('========================================');
    console.log('🔑 EMAIL VERIFICATION TOKEN:', verificationToken);
    console.log('Use this token to verify:');
    console.log(`${env.APP_URL}/api/auth/verify-email?token=${verificationToken}`);
    console.log('========================================');
    
    try {
      await this.emailService.sendVerificationEmail(
        user.email,
        verificationToken,
      );
    } catch (error) {
      console.warn(
        "Email verification delivery failed:",
        error,
      );
    }

    return {
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
      isVerified: user.isVerified,
      isActive: user.isActive,
    };
  }

  async verifyEmail(token: string) {
    const tokenHash = hashToken(token);
    const user = await this.userRepository.findByEmailVerificationTokenHash(
      tokenHash,
    );

    if (
      !user ||
      !user.emailVerificationTokenExpiresAt ||
      user.emailVerificationTokenExpiresAt < new Date()
    ) {
      throw new UnauthorizedError(
        "Invalid or expired verification token",
      );
    }

    user.isVerified = true;
    user.emailVerificationTokenHash = null;
    user.emailVerificationTokenExpiresAt = null;

    await this.userRepository.save(user);

    return {
      message: "Email verified successfully",
    };
  }

  async resendVerification(email: string) {
    const user = await this.userRepository.findByEmail(email);

    if (!user) {
      throw new UnauthorizedError("Invalid request");
    }

    if (user.isVerified) {
      return { message: "Email already verified" };
    }

    const verificationToken = createRandomToken();
    const verificationTokenHash = hashToken(verificationToken);
    const verificationExpiresAt = new Date(Date.now() + 24 * 60 * 60 * 1000);

    user.emailVerificationTokenHash = verificationTokenHash;
    user.emailVerificationTokenExpiresAt = verificationExpiresAt;

    await this.userRepository.save(user);

    console.log('========================================');
    console.log('🔑 RESENT EMAIL VERIFICATION TOKEN:', verificationToken);
    console.log('Use this token to verify:');
    console.log(`${env.APP_URL}/api/auth/verify-email?token=${verificationToken}`);
    console.log('========================================');
    
    try {
      await this.emailService.sendVerificationEmail(user.email, verificationToken);
    } catch (error) {
      console.warn("Resend verification email failed:", error);
    }

    return { message: "Verification email sent" };
  }

  async forgotPassword(email: string) {
    const user = await this.userRepository.findByEmail(email);

    if (!user) {
      // respond generically to avoid user enumeration
      return { message: "If that email is registered, a reset link has been sent" };
    }

    const token = createRandomToken();
    const tokenHash = hashToken(token);
    const expiresAt = new Date(Date.now() + 60 * 60 * 1000); // 1 hour

    user.passwordResetToken = tokenHash;
    user.passwordResetExpiresAt = expiresAt;

    await this.userRepository.save(user);

    console.log('========================================');
    console.log('🔑 PASSWORD RESET TOKEN:', token);
    console.log('Use this token in Postman to reset password');
    console.log('========================================');
    
    try {
      await this.emailService.sendPasswordResetEmail(user.email, token);
    } catch (err) {
      console.warn("Password reset email send failed:", err);
    }

    return { message: "If that email is registered, a reset link has been sent" };
  }

  async resetPassword(token: string, newPassword: string) {
    const tokenHash = hashToken(token);
    const user = await this.userRepository.findByPasswordResetToken(tokenHash);

    if (!user || !user.passwordResetExpiresAt || user.passwordResetExpiresAt < new Date()) {
      throw new UnauthorizedError("Invalid or expired reset token");
    }

    user.passwordHash = await hashPassword(newPassword);
    user.passwordResetToken = null;
    user.passwordResetExpiresAt = null;

    await this.userRepository.save(user);

    return { message: "Password has been reset" };
  }

  async login(data: LoginUserDto) {
    const user = await this.userRepository.findByEmail(data.email);

    if (!user) {
      throw new UnauthorizedError("Invalid credentials");
    }

    if (!user.isActive) {
      throw new UnauthorizedError("User account is inactive");
    }

    if (!user.isVerified) {
      throw new UnauthorizedError("Email is not verified");
    }

    const passwordMatches = await comparePassword(
      data.password,
      user.passwordHash,
    );

    if (!passwordMatches) {
      throw new UnauthorizedError("Invalid credentials");
    }

    const accessToken = generateAccessToken({
      userId: user.id,
      role: user.role,
    });

    const refreshToken = createRandomToken();
    const refreshTokenHash = hashToken(refreshToken);
    const expiresAt = new Date(
      Date.now() +
        24 * 60 * 60 * 1000 *
          (data.rememberMe
            ? REMEMBER_ME_REFRESH_TOKEN_DAYS
            : DEFAULT_REFRESH_TOKEN_DAYS),
    );

    await this.refreshTokenRepository.create({
      tokenHash: refreshTokenHash,
      expiresAt,
      revoked: false,
      user,
    });

    return {
      accessToken,
      refreshToken,
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
        role: user.role,
        isVerified: user.isVerified,
        isActive: user.isActive,
        profileImage: user.profileImage,
      },
    };
  }

  async refreshToken(token: string) {
    const tokenHash = hashToken(token);
    const existingToken =
      await this.refreshTokenRepository.findByTokenHash(
        tokenHash,
      );

    if (
      !existingToken ||
      existingToken.revoked ||
      existingToken.expiresAt < new Date()
    ) {
      throw new UnauthorizedError(
        "Invalid or expired refresh token",
      );
    }

    existingToken.revoked = true;
    await this.refreshTokenRepository.save(existingToken);

    const newRefreshToken = createRandomToken();
    const newRefreshTokenHash = hashToken(newRefreshToken);
    const expiresAt = new Date(
      Date.now() +
        24 * 60 * 60 * 1000 * DEFAULT_REFRESH_TOKEN_DAYS,
    );

    await this.refreshTokenRepository.create({
      tokenHash: newRefreshTokenHash,
      expiresAt,
      revoked: false,
      user: existingToken.user,
    });

    const accessToken = generateAccessToken({
      userId: existingToken.user.id,
      role: existingToken.user.role,
    });

    return {
      accessToken,
      refreshToken: newRefreshToken,
      user: {
        id: existingToken.user.id,
        username: existingToken.user.username,
        email: existingToken.user.email,
        role: existingToken.user.role,
        isVerified: existingToken.user.isVerified,
        isActive: existingToken.user.isActive,
        profileImage: existingToken.user.profileImage,
      },
    };
  }

  async logout(token: string) {
    const tokenHash = hashToken(token);
    const existingToken =
      await this.refreshTokenRepository.findByTokenHash(
        tokenHash,
      );

    if (!existingToken) {
      return {
        message: "Logout successful",
      };
    }

    existingToken.revoked = true;
    await this.refreshTokenRepository.save(existingToken);

    return {
      message: "Logout successful",
    };
  }

  async getCurrentUser(userId: number) {
    const user = await this.userRepository.findById(userId);

    if (!user) {
      throw new UnauthorizedError("User not found");
    }

    return {
      id: user.id,
      username: user.username,
      email: user.email,
      role: user.role,
      isVerified: user.isVerified,
      isActive: user.isActive,
      profileImage: user.profileImage,
    };
  }
}
