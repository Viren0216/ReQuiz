import { Router } from "express";
import { GamificationController } from "../controllers/GamificationController.js";
import { authenticate } from "../middlewares/authenticate.js";

const router = Router();
const controller = new GamificationController();

router.use(authenticate);
router.get("/badges", controller.getUserBadges);

export default router;
