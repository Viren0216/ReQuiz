import jwt from "jsonwebtoken";

import { env } from "../config/env.js";

export interface JwtPayload {
  userId: number;
  role: string;
}

const jwtSecret = env.JWT_SECRET;

if (!jwtSecret || jwtSecret.trim() === "") {
  throw new Error("JWT secret must be configured in the environment.");
}

export function generateAccessToken(
  payload: JwtPayload
): string {
  return jwt.sign(
    payload,
    jwtSecret,
    {
      expiresIn: "1d",
    }
  );
}

export function verifyAccessToken(
  token: string
): JwtPayload {
  return jwt.verify(
    token,
    jwtSecret
  ) as JwtPayload;
}