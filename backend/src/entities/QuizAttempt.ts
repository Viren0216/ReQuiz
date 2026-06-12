import {
  Entity,
  Column,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from "typeorm";

import { BaseEntity } from "./base/BaseEntity.js";

import { User } from "./User.js";
import { Quiz } from "./Quiz.js";
import { AttemptAnswer } from "./AttemptAnswer.js";

import { AttemptStatus } from "../constants/enums/AttemptStatus.js";

@Entity("quiz_attempts")
export class QuizAttempt extends BaseEntity {
  @ManyToOne(
    () => User,
    (user) => user.attempts,
    { onDelete: "CASCADE" }
  )
  @JoinColumn({ name: "userId" })
  user!: User;

  @ManyToOne(
    () => Quiz,
    (quiz) => quiz.attempts,
    { onDelete: "CASCADE" }
  )
  @JoinColumn({ name: "quizId" })
  quiz!: Quiz;

  @Column({
    type: "datetime",
  })
  startedAt!: Date;

  @Column({
    type: "datetime",
  })
  submittedAt!: Date;

  @Column({
    type: "enum",
    enum: AttemptStatus,
  })
  status!: AttemptStatus;

  @Column({
    type: "int",
  })
  timeTakenSeconds!: number;

  @Column({
    type: "decimal",
    precision: 8,
    scale: 2,
  })
  score!: number;

  @Column({
    type: "decimal",
    precision: 5,
    scale: 2,
  })
  percentage!: number;

  @Column({
    type: "int",
  })
  correctAnswers!: number;

  @Column({
    type: "int",
  })
  totalQuestions!: number;

  @Column({
    type: "int",
  })
  attemptNumber!: number;

  @OneToMany(
    () => AttemptAnswer,
    (answer) => answer.attempt
  )
  answers!: AttemptAnswer[];
}