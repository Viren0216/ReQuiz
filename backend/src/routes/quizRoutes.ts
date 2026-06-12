import { Router } from "express";
import { QuizController } from "../controllers/QuizController.js";
import { authenticate } from "../middlewares/authenticate.js";
import { optionalAuth } from "../middlewares/optionalAuth.js";
import { authorize } from "../middlewares/authorize.js";
import { validateDto } from "../middlewares/validate.js";
import { CreateQuizDto } from "../validators/quiz/CreateQuizDto.js";
import { UpdateQuizDto } from "../validators/quiz/UpdateQuizDto.js";

const router = Router();
const controller = new QuizController();

router.get("/", optionalAuth, controller.list);
router.get("/categories", controller.listCategories); // static before dynamic!

router.use(authenticate);

router.get("/my", controller.listMy); // static before dynamic!
router.get("/:id", controller.get);
router.post("/", validateDto(CreateQuizDto), controller.create);
router.put("/:id", validateDto(UpdateQuizDto), controller.update);
router.delete("/:id", controller.remove);
router.patch("/:id/publish", controller.publish);

export default router;
