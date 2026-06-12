import { IsEnum, IsInt, IsOptional, IsString, ValidateNested, ArrayMinSize } from "class-validator";
import { Type } from "class-transformer";
import { QuizDifficulty } from "../../constants/enums/QuizDifficulty.js";
import { QuestionDto } from "./QuestionDto.js";

export class UpdateQuizDto {
  @IsOptional()
  @IsString()
  title?: string;

  @IsOptional()
  @IsString()
  description?: string;

  @IsOptional()
  @IsInt()
  categoryId?: number;

  @IsOptional()
  @IsEnum(QuizDifficulty)
  difficulty?: QuizDifficulty;

  @IsOptional()
  @IsInt()
  timeLimitMinutes?: number;

  @IsOptional()
  @ValidateNested({ each: true })
  @Type(() => QuestionDto)
  @ArrayMinSize(1)
  questions?: QuestionDto[];
}
