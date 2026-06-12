import { Router } from "express";
import { ProfileController } from "../controllers/ProfileController.js";
import { authenticate } from "../middlewares/authenticate.js";
import { uploadAvatar } from "../middlewares/uploadAvatar.js";
import { validateDto } from "../middlewares/validate.js";
import { ChangePasswordDto } from "../validators/profile/ChangePasswordDto.js";

const router = Router();
const controller = new ProfileController();

router.use(authenticate);

router.get("/me", controller.getMe);
router.put("/", controller.update);
router.put("/password", validateDto(ChangePasswordDto), controller.changePassword);
router.post("/avatar", uploadAvatar.single("avatar"), controller.uploadAvatar);

export default router;
