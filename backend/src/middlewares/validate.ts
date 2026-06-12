import { plainToInstance } from "class-transformer";

import { validate } from "class-validator";

import {
  Request,
  Response,
  NextFunction,
} from "express";

import { ValidationError } from "../errors/ValidationError.js";

export function validateDto(dtoClass: any) {
  return async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const dto = plainToInstance(
        dtoClass,
        req.body
      );

      const errors = await validate(dto, {
        whitelist: true,
        forbidNonWhitelisted: true,
      });

      if (errors.length > 0) {
        const messages = errors.flatMap(
          (error) =>
            Object.values(
              error.constraints ?? {}
            )
        );

        throw new ValidationError(
          messages
        );
      }

      req.body = dto;

      next();
    } catch (error) {
      next(error);
    }
  };
}