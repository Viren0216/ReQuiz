import "reflect-metadata";
import { DataSource } from "typeorm";
import { env } from "./env.js";
import { User } from "../entities/User.js";
import { Quiz } from "../entities/Quiz.js";
import { Question } from "../entities/Question.js";
import { QuestionOption } from "../entities/QuestionOption.js";
import { QuizAttempt } from "../entities/QuizAttempt.js";
import { AttemptAnswer } from "../entities/AttemptAnswer.js";
import { RefreshToken } from "../entities/RefreshToken.js";
import { Category } from "../entities/Category.js";
import { Badge } from "../entities/Badge.js";
import { UserBadge } from "../entities/UserBadge.js";

export const AppDataSource = new DataSource({
  type: "mysql",

  host: env.DB_HOST,
  port: env.DB_PORT,

  username: env.DB_USERNAME,
  password: env.DB_PASSWORD,

  database: env.DB_NAME,

  synchronize: false,
  migrationsRun: true,

  logging: false,

  entities: [
    User,
    Quiz,
    Question,
    QuestionOption,
    QuizAttempt,
    AttemptAnswer,
    RefreshToken,
    Category,
    Badge,
    UserBadge,
  ],

  migrations: [
    "src/database/migrations/*.ts",
    "dist/database/migrations/*.js",
  ],

  subscribers: [],
});