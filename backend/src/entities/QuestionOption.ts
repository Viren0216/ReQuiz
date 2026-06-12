import {
  Entity,
  Column,
  ManyToOne,
  JoinColumn,
} from "typeorm";

import { BaseEntity } from "./base/BaseEntity.js";

import { Question } from "./Question.js";

@Entity("question_options")
export class QuestionOption extends BaseEntity {
  @Column({
    type: "varchar",
    length: 500,
    nullable: true,
  })
  optionText!: string | null;

  @Column({
    type: "varchar",
    length: 255,
    nullable: true,
  })
  optionImage!: string | null;

  @Column({
    type: "boolean",
    default: false,
  })
  isCorrect!: boolean;

  @Column({
    type: "int",
  })
  displayOrder!: number;

  @ManyToOne(
    () => Question,
    (question) => question.options,
    {
      onDelete: "CASCADE",
    }
  )
  @JoinColumn({
    name: "questionId",
  })
  question!: Question;
}