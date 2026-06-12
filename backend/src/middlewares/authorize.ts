import {
  Response,
  NextFunction,
} from "express";

import { ForbiddenError } from "../errors/ForbiddenError.js";

import { AuthenticatedRequest } from "../types/AuthenticatedRequest.js";

export function authorize(
  ...roles: string[]
) {
  return (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ) => {
    if (!req.user) {
      return next(
        new ForbiddenError(
          "Unauthorized"
        )
      );
    }

    if (
      !roles.includes(
        req.user.role
      )
    ) {
      return next(
        new ForbiddenError(
          "Insufficient permissions"
        )
      );
    }

    next();
  };
}