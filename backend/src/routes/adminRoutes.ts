import { Router } from "express";
import { AdminController } from "../controllers/AdminController.js";
import { authenticate } from "../middlewares/authenticate.js";
import { authorize } from "../middlewares/authorize.js";
import { UserRole } from "../constants/enums/UserRole.js";

const router = Router();
const controller = new AdminController();

router.use(authenticate);
router.use(authorize(UserRole.ADMIN));

router.get("/dashboard", controller.getDashboardStats);

router.get("/users", controller.getAllUsers);
router.patch("/users/:userId/status", controller.updateUserStatus);

router.get("/categories", controller.getAllCategories);
router.post("/categories", controller.createCategory);
router.patch("/categories/:categoryId", controller.updateCategory);
router.delete("/categories/:categoryId", controller.deleteCategory);

router.get("/quizzes", controller.getAllQuizzes);
router.patch("/quizzes/:quizId/moderate", controller.moderateQuiz);
router.delete("/quizzes/:quizId", controller.deleteQuiz);

export default router;
