import { Entity, Column, OneToMany } from "typeorm";
import { BaseEntity } from "./base/BaseEntity.js";
import { Quiz } from "./Quiz.js";

@Entity("categories")
export class Category extends BaseEntity {
  @Column({ type: "varchar", length: 100, unique: true })
  name!: string;

  @Column({ type: "text", nullable: true })
  description?: string;

  @OneToMany(() => Quiz, (quiz) => quiz.category)
  quizzes!: Quiz[];
}
