import {
  Entity,
  Column,
  ManyToOne,
  JoinColumn,
} from "typeorm";

import { BaseEntity } from "./base/BaseEntity.js";

import { QuizAttempt } from "./QuizAttempt.js";
import { Question } from "./Question.js";

@Entity("attempt_answers")
export class AttemptAnswer extends BaseEntity {
  @ManyToOne(
    () => QuizAttempt,
    (attempt) => attempt.answers,
    {
      onDelete: "CASCADE",
    }
  )
  @JoinColumn({
    name: "attemptId",
  })
  attempt!: QuizAttempt;

  @ManyToOne(
    () => Question,
    {
      onDelete: "CASCADE",
    }
  )
  @JoinColumn({
    name: "questionId",
  })
  question!: Question;

  @Column({
    type: "text",
  })
  questionTextSnapshot!: string;

  @Column({
    type: "json",
  })
  selectedOptionIds!: number[];

  @Column({
    type: "json",
  })
  correctOptionIds!: number[];

  @Column({
    type: "boolean",
  })
  isCorrect!: boolean;
}