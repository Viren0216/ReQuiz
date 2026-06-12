import {
  Response,
  NextFunction,
} from "express";

import { verifyAccessToken } from "../utils/jwt.js";

import { UnauthorizedError } from "../errors/UnauthorizedError.js";

import { AuthenticatedRequest } from "../types/AuthenticatedRequest.js";

export function authenticate(
  req: AuthenticatedRequest,
  res: Response,
  next: NextFunction
) {
  try {
    const authHeader =
      req.headers.authorization;

    if (!authHeader) {
      throw new UnauthorizedError(
        "Access token required"
      );
    }

    if (
      !authHeader.startsWith(
        "Bearer "
      )
    ) {
      throw new UnauthorizedError(
        "Invalid authorization header"
      );
    }

    const token =
      authHeader.split(" ")[1];

    const payload =
      verifyAccessToken(token);

    req.user = payload;

    next();
  } catch {
    next(
      new UnauthorizedError(
        "Invalid or expired token"
      )
    );
  }
}