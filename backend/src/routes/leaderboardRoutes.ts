import { Router } from "express";
import { LeaderboardController } from "../controllers/LeaderboardController.js";

const router = Router();
const controller = new LeaderboardController();

router.get("/quiz/:quizId", controller.getQuizLeaderboard);
router.get("/global", controller.getGlobalLeaderboard);

export default router;
