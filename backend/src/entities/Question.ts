import {
  Entity,
  Column,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from "typeorm";

import { BaseEntity } from "./base/BaseEntity.js";

import { Quiz } from "./Quiz.js";

import { QuestionOption } from "./QuestionOption.js";

import { QuestionType } from "../constants/enums/QuestionType.js";

@Entity("questions")
export class Question extends BaseEntity {
  @Column({
    type: "text",
  })
  questionText!: string;

  @Column({
    type: "varchar",
    length: 255,
    nullable: true,
  })
  questionImage!: string | null;

  @Column({
    type: "enum",
    enum: QuestionType,
  })
  questionType!: QuestionType;

  @Column({
    type: "int",
    default: 1,
  })
  points!: number;

  @ManyToOne(
    () => Quiz,
    (quiz) => quiz.questions,
    {
      onDelete: "CASCADE",
    }
  )
  @JoinColumn({
    name: "quizId",
  })
  quiz!: Quiz;

  @OneToMany(
  () => QuestionOption,
  (option) => option.question,
  {
    cascade: true,
  }
)
options!: QuestionOption[];
}