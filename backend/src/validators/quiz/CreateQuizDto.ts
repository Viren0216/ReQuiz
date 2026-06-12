import { IsEnum, IsInt, IsNotEmpty, IsOptional, IsString, ValidateNested, ArrayMinSize } from "class-validator";
import { Type } from "class-transformer";
import { QuizDifficulty } from "../../constants/enums/QuizDifficulty.js";
import { QuestionDto } from "./QuestionDto.js";

export class CreateQuizDto {
  @IsString()
  @IsNotEmpty()
  title!: string;

  @IsString()
  @IsOptional()
  description?: string;

  @IsInt()
  @IsNotEmpty()
  categoryId!: number;

  @IsEnum(QuizDifficulty)
  difficulty!: QuizDifficulty;

  @IsInt()
  timeLimitMinutes!: number;

  @ValidateNested({ each: true })
  @Type(() => QuestionDto)
  @ArrayMinSize(1)
  questions!: QuestionDto[];
}
