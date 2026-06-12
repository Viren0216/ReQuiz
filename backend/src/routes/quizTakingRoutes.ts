import { Router } from "express";
import { QuizTakingController } from "../controllers/QuizTakingController.js";
import { authenticate } from "../middlewares/authenticate.js";

const router = Router();
const controller = new QuizTakingController();

router.use(authenticate);

router.get("/:quizId/start", controller.startQuiz);
router.post("/:quizId/submit", controller.submitQuiz);

export default router;
