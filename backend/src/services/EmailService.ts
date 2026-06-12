import nodemailer from "nodemailer";

import { env } from "../config/env.js";

export class EmailService {
  private transporter =
    env.SMTP_HOST && env.SMTP_USER && env.SMTP_PASS
      ? nodemailer.createTransport({
          host: env.SMTP_HOST,
          port: env.SMTP_PORT,
          secure: env.SMTP_PORT === 465,
          auth: {
            user: env.SMTP_USER,
            pass: env.SMTP_PASS,
          },
        })
      : null;

  async sendVerificationEmail(
    email: string,
    token: string
  ): Promise<void> {
    const verificationUrl =
      `${env.APP_URL}/api/auth/verify-email?token=${token}`;

    const subject = "Verify your ReQuiz email";
    const text = `Please verify your ReQuiz email by visiting the following link: ${verificationUrl}`;
    const html = `
      <p>Please verify your ReQuiz email by clicking the link below:</p>
      <p><a href="${verificationUrl}">Verify Email</a></p>
      <p>If you did not create an account, you can ignore this email.</p>
    `;

    if (!this.transporter) {
      console.warn(
        "SMTP is not configured. Verification link:",
        verificationUrl
      );
      return;
    }

    await this.transporter.sendMail({
      from: env.SMTP_FROM,
      to: email,
      subject,
      text,
      html,
    });
  }

  async sendPasswordResetEmail(email: string, token: string): Promise<void> {
    const resetUrl = `${env.FRONTEND_URL}/reset-password?token=${token}`;

    const subject = "Reset your ReQuiz password";
    const text = `You can reset your ReQuiz password using this link: ${resetUrl}`;
    const html = `
      <p>To reset your ReQuiz password, click the link below:</p>
      <p><a href="${resetUrl}">Reset Password</a></p>
      <p>If you didn't request this, you can ignore this email.</p>
    `;

    if (!this.transporter) {
      console.warn("SMTP not configured. Password reset link:", resetUrl);
      return;
    }

    await this.transporter.sendMail({
      from: env.SMTP_FROM,
      to: email,
      subject,
      text,
      html,
    });
  }
}
