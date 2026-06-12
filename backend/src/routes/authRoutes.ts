import { Router } from "express";
import rateLimit from "express-rate-limit";

import { AuthController } from "../controllers/AuthController.js";

import { validateDto } from "../middlewares/validate.js";

import { RegisterUserDto } from "../validators/auth/RegisterUserDto.js";

import { LoginUserDto } from "../validators/auth/LoginUserDto.js";
import { RefreshTokenDto } from "../validators/auth/RefreshTokenDto.js";
import { ResendVerificationDto } from "../validators/auth/ResendVerificationDto.js";
import { ForgotPasswordDto } from "../validators/auth/ForgotPasswordDto.js";
import { ResetPasswordDto } from "../validators/auth/ResetPasswordDto.js";

import { authenticate }
  from "../middlewares/authenticate.js";

import { authorize }
  from "../middlewares/authorize.js";

const authLimiter = rateLimit({
  windowMs: 15 * 60 * 1000, // 15 minutes
  max: 100, // limit each IP to 100 requests per windowMs
  message: "Too many requests from this IP, please try again later."
});

const router = Router();
router.use(authLimiter);

const authController =
  new AuthController();

router.post(
  "/register",
  validateDto(RegisterUserDto),
  authController.register
);

router.post(
  "/login",
  validateDto(LoginUserDto),
  authController.login
);

router.get(
  "/verify-email",
  authController.verifyEmail
);

router.post(
  "/refresh-token",
  validateDto(RefreshTokenDto),
  authController.refreshToken
);

router.post(
  "/resend-verification",
  validateDto(ResendVerificationDto),
  authController.resendVerification
);

router.post(
  "/forgot-password",
  validateDto(ForgotPasswordDto),
  authController.forgotPassword
);

router.post(
  "/reset-password",
  validateDto(ResetPasswordDto),
  authController.resetPassword
);

router.post(
  "/logout",
  validateDto(RefreshTokenDto),
  authController.logout
);

router.get(
  "/me",
  authenticate,
  authController.getCurrentUser
);

router.get(
  "/admin-test",
  authenticate,
  authorize("ADMIN"),
  (req, res) => {
    res.status(200).json({
      message:
        "Admin Access Granted",
    });
  }
);
export default router;