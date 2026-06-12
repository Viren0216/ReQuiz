import { Response, NextFunction } from "express";
import { ProfileService } from "../services/ProfileService.js";
import { validateOrReject } from "class-validator";
import { plainToInstance } from "class-transformer";
import { UpdateProfileDto } from "../validators/profile/UpdateProfileDto.js";
import { AuthenticatedRequest } from "../types/AuthenticatedRequest.js";

export class ProfileController {
  private service = new ProfileService();

  getMe = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user?.userId as number;
      const user = await this.service.getProfile(userId);
      res.json({ data: user });
    } catch (error) {
      next(error);
    }
  };

  update = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user!.userId;
      const dto = plainToInstance(UpdateProfileDto, req.body);
      await validateOrReject(dto);
      const updated = await this.service.updateProfile(userId, dto as any);
      res.json({ data: updated });
    } catch (error) {
      next(error);
    }
  };

  uploadAvatar = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user!.userId;
      if (!req.file) return res.status(400).json({ message: "No file uploaded" });
      const rel = `/uploads/avatars/${req.file.filename}`;
      const updated = await this.service.updateAvatar(userId, rel);
      res.json({ data: updated });
    } catch (error) {
      next(error);
    }
  };

  changePassword = async (req: AuthenticatedRequest, res: Response, next: NextFunction) => {
    try {
      const userId = req.user!.userId;
      const { currentPassword, newPassword } = req.body;
      const result = await this.service.changePassword(userId, currentPassword, newPassword);
      res.json(result);
    } catch (error) {
      next(error);
    }
  };
}
