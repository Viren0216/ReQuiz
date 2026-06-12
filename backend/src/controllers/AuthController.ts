import { Request, Response, NextFunction } from "express";

import { AuthService } from "../services/AuthService.js";

import { AuthenticatedRequest }
  from "../types/AuthenticatedRequest.js";

import { UnauthorizedError } from "../errors/UnauthorizedError.js";

export class AuthController {
  private authService = new AuthService();

  resendVerification = async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const { email } = req.body;
      const result = await this.authService.resendVerification(email);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  };

  register = async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const result =
        await this.authService.register(req.body);

      res.status(201).json(result);
    } catch (error) {
      next(error);
    }
  };

  login = async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const result =
        await this.authService.login(req.body);

      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  };

  verifyEmail = async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const token = String(req.query.token ?? "");

      if (!token) {
        throw new UnauthorizedError(
          "Verification token is required"
        );
      }

      const result =
        await this.authService.verifyEmail(token);

      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  };

  refreshToken = async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const { token } = req.body;

      const result =
        await this.authService.refreshToken(token);

      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  };

  forgotPassword = async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const { email } = req.body;
      const result = await this.authService.forgotPassword(email);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  };

  resetPassword = async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const { token, newPassword } = req.body;
      const result = await this.authService.resetPassword(token, newPassword);
      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  };

  logout = async (
    req: Request,
    res: Response,
    next: NextFunction
  ) => {
    try {
      const { token } = req.body;

      const result =
        await this.authService.logout(token);

      res.status(200).json(result);
    } catch (error) {
      next(error);
    }
  };

  getCurrentUser = async (
    req: AuthenticatedRequest,
    res: Response,
    next: NextFunction
  ) => {
    try {
      if (!req.user) {
        throw new UnauthorizedError("User not authenticated");
      }

      const result =
        await this.authService.getCurrentUser(
          req.user.userId
        );

      res.status(200).json({
        user: result,
      });
    } catch (error) {
      next(error);
    }
  };
}
