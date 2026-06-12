import { IsEnum, IsInt, IsNotEmpty, IsOptional, IsString, ValidateNested, ArrayMinSize } from "class-validator";
import { Type } from "class-transformer";

export class OptionDto {
  @IsString()
  @IsNotEmpty()
  optionText!: string;

  @IsInt()
  displayOrder!: number;

  @IsOptional()
  isCorrect?: boolean;
}

export class QuestionDto {
  @IsString()
  @IsNotEmpty()
  questionText!: string;

  @IsOptional()
  @IsString()
  questionImage?: string;

  @IsEnum(["SINGLE_CHOICE", "MULTI_SELECT", "TRUE_FALSE"] as any)
  questionType!: string;

  @IsInt()
  points!: number;

  @ValidateNested({ each: true })
  @Type(() => OptionDto)
  @ArrayMinSize(1)
  options!: OptionDto[];
}
