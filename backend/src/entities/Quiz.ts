import {
  Entity,
  Column,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from "typeorm";

import { BaseEntity } from "./base/BaseEntity.js";

import { User } from "./User.js";

import { Question } from "./Question.js";

import { QuizAttempt } from "./QuizAttempt.js";

import { Category } from "./Category.js";

import { QuizDifficulty } from "../constants/enums/QuizDifficulty.js";

@Entity("quizzes")
export class Quiz extends BaseEntity {
  @Column({
    type: "varchar",
    length: 255,
  })
  title!: string;

  @Column({
    type: "text",
  })
  description!: string;

  @ManyToOne(() => Category, (category) => category.quizzes, { eager: true })
  @JoinColumn({ name: "categoryId" })
  category!: Category;

  @Column({
    type: "enum",
    enum: QuizDifficulty,
  })
  difficulty!: QuizDifficulty;

  @Column({
    type: "int",
  })
  timeLimitMinutes!: number;

  @Column({
    type: "boolean",
    default: false,
  })
  isPublished!: boolean;

  @Column({
    type: "boolean",
    default: false,
  })
  isDeleted!: boolean;

  @ManyToOne(
    () => User,
    (user) => user.quizzes
  )
  @JoinColumn({
    name: "createdById",
  })
  createdBy!: User;

  @OneToMany(
    () => Question,
    (question) => question.quiz,
    { cascade: true, onDelete: "CASCADE" }
  )
  questions!: Question[];

  @OneToMany(
    () => QuizAttempt,
    (attempt) => attempt.quiz
  )
  attempts!: QuizAttempt[];
}