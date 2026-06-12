import { Router } from "express";
import { ProgressTrackingController } from "../controllers/ProgressTrackingController.js";
import { authenticate } from "../middlewares/authenticate.js";

const router = Router();
const controller = new ProgressTrackingController();

router.use(authenticate);

router.get("/stats", controller.getUserStats);
router.get("/categories", controller.getCategoryPerformance);

export default router;
