import {
  Request,
  Response,
  NextFunction,
} from "express";

import { ConflictError } from "../errors/ConflictError.js";

import { ForbiddenError } from "../errors/ForbiddenError.js";

import { NotFoundError } from "../errors/NotFoundError.js";

import { UnauthorizedError } from "../errors/UnauthorizedError.js";

import { ValidationError } from "../errors/ValidationError.js";

export function errorHandler(
  err: Error,
  req: Request,
  res: Response,
  next: NextFunction
) {
  if (err instanceof ValidationError) {
    return res.status(400).json({
      message: err.message,
      errors: err.errors,
    });
  }

  if (err instanceof ConflictError) {
    return res.status(409).json({
      message: err.message,
    });
  }

  if (err instanceof UnauthorizedError) {
    return res.status(401).json({
      message: err.message,
    });
  }

  if (err instanceof ForbiddenError) {
    return res.status(403).json({
      message: err.message,
    });
  }

  if (err instanceof NotFoundError) {
    return res.status(404).json({
      message: err.message,
    });
  }

  console.error(err);

  return res.status(500).json({
    message: "Internal Server Error",
  });
}