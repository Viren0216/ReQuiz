import {
  Entity,
  Column,
  OneToMany,
} from "typeorm";

import { BaseEntity } from "./base/BaseEntity.js";

import { UserRole } from "../constants/enums/UserRole.js";

import { Quiz } from "./Quiz.js";
import { QuizAttempt } from "./QuizAttempt.js";
import { RefreshToken } from "./RefreshToken.js";
import { UserBadge } from "./UserBadge.js";

@Entity("users")
export class User extends BaseEntity {
  @Column({
    type: "varchar",
    length: 50,
    unique: true,
  })
  username!: string;

  @Column({
    type: "varchar",
    length: 255,
    unique: true,
  })
  email!: string;

  @Column({
    type: "varchar",
    length: 255,
  })
  passwordHash!: string;

  @Column({
    type: "varchar",
    length: 255,
    nullable: true,
  })
  profileImage!: string | null;

  @Column({
    type: "enum",
    enum: UserRole,
    default: UserRole.USER,
  })
  role!: UserRole;

  @Column({
    type: "boolean",
    default: false,
  })
  isVerified!: boolean;

  @Column({
    type: "varchar",
    length: 255,
    nullable: true,
  })
  emailVerificationTokenHash!: string | null;

  @Column({
    type: "datetime",
    nullable: true,
  })
  emailVerificationTokenExpiresAt!: Date | null;

  @Column({
    type: "varchar",
    length: 255,
    nullable: true,
  })
  passwordResetToken!: string | null;

  @Column({
    type: "datetime",
    nullable: true,
  })
  passwordResetExpiresAt!: Date | null;

  @Column({
    type: "boolean",
    default: true,
  })
  isActive!: boolean;

  @Column({
    type: "int",
    default: 0,
  })
  totalPoints!: number;

  @OneToMany(
    () => RefreshToken,
    (refreshToken) => refreshToken.user
  )
  refreshTokens!: RefreshToken[];

  @OneToMany(
    () => Quiz,
    (quiz) => quiz.createdBy
  )
  quizzes!: Quiz[];

  @OneToMany(
    () => QuizAttempt,
    (attempt) => attempt.user
  )
  attempts!: QuizAttempt[];

  @OneToMany(() => UserBadge, (userBadge) => userBadge.user)
  userBadges!: UserBadge[];
}