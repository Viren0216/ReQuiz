import "reflect-metadata";
import { AppDataSource } from "../../config/database.js";
import { User } from "../../entities/User.js";
import { Category } from "../../entities/Category.js";
import { Quiz } from "../../entities/Quiz.js";
import { Question } from "../../entities/Question.js";
import { QuestionOption } from "../../entities/QuestionOption.js";
import { Badge } from "../../entities/Badge.js";
import { hashPassword } from "../../utils/password.js";
import { UserRole } from "../../constants/enums/UserRole.js";
import { QuizDifficulty } from "../../constants/enums/QuizDifficulty.js";
import { QuestionType } from "../../constants/enums/QuestionType.js";
import { BadgeType } from "../../entities/Badge.js";

async function seedDatabase() {
  try {
    await AppDataSource.initialize();
    console.log("Connected to database for seeding");

    // 1. Seed Badges first (if not exist)
    console.log("Seeding badges...");
    const badgeRepository = AppDataSource.getRepository(Badge);
    const existingBadges = await badgeRepository.count();
    if (existingBadges === 0) {
      const badges = [
        { type: BadgeType.BEGINNER, name: "Beginner", description: "Complete your first quiz" },
        { type: BadgeType.EXPLORER, name: "Explorer", description: "Complete 10 quizzes" },
        { type: BadgeType.EXPERT, name: "Expert", description: "Maintain an average score of 80% or higher" },
        { type: BadgeType.CHAMPION, name: "Champion", description: "Reach the top of a quiz leaderboard" },
      ];
      for (const b of badges) {
        const badge = badgeRepository.create(b);
        await badgeRepository.save(badge);
      }
      console.log("Badges seeded!");
    } else {
      console.log("Badges already exist, skipping.");
    }

    // 2. Seed Users
    console.log("Seeding users...");
    const userRepository = AppDataSource.getRepository(User);

    // Check if admin exists
    let admin = await userRepository.findOneBy([
      { email: "rajputvirendrasinh317@gmail.com" },
      { username: "admin" }
    ]);
    if (!admin) {
      const adminPassword = await hashPassword("Admin123!");
      admin = userRepository.create({
        username: "admin",
        email: "rajputvirendrasinh317@gmail.com",
        passwordHash: adminPassword,
        role: UserRole.ADMIN,
        isVerified: true,
        isActive: true,
        totalPoints: 0
      });
      await userRepository.save(admin);
      console.log("Admin user created!");
    } else {
      console.log("Admin user already exists, skipping.");
    }

    // 3. Seed Categories
    console.log("Seeding categories...");
    const categoryRepository = AppDataSource.getRepository(Category);
    const existingCategories = await categoryRepository.count();
    const savedCategories = [];
    if (existingCategories === 0) {
      const categories = [
        { name: "General Knowledge", description: "Test your general knowledge" },
        { name: "Science", description: "Science and nature questions" },
        { name: "History", description: "Historical events and figures" },
        { name: "Geography", description: "Countries, capitals, and landmarks" },
      ];
      for (const c of categories) {
        const category = categoryRepository.create(c);
        savedCategories.push(await categoryRepository.save(category));
      }
      console.log("Categories seeded!");
    } else {
      savedCategories.push(...(await categoryRepository.find()));
      console.log("Categories already exist, using existing.");
    }

    // 4. Seed Quizzes
    console.log("Seeding quizzes...");
    const quizRepository = AppDataSource.getRepository(Quiz);
    const existingQuizzes = await quizRepository.count();
    if (existingQuizzes === 0) {
      const quiz1 = quizRepository.create({
        title: "General Knowledge - Easy",
        description: "A simple quiz to test your basic knowledge",
        category: savedCategories[0],
        difficulty: QuizDifficulty.EASY,
        timeLimitMinutes: 5,
        isPublished: true,
        isDeleted: false,
        createdBy: admin
      });
      await quizRepository.save(quiz1);

      const q1Questions = [
        {
          questionText: "What is the capital of France?",
          questionType: QuestionType.SINGLE_CHOICE,
          points: 10,
          options: [
            { optionText: "London", displayOrder: 1, isCorrect: false },
            { optionText: "Paris", displayOrder: 2, isCorrect: true },
            { optionText: "Berlin", displayOrder: 3, isCorrect: false },
            { optionText: "Madrid", displayOrder: 4, isCorrect: false },
          ]
        },
        {
          questionText: "What is 2 + 2?",
          questionType: QuestionType.SINGLE_CHOICE,
          points: 10,
          options: [
            { optionText: "3", displayOrder: 1, isCorrect: false },
            { optionText: "4", displayOrder: 2, isCorrect: true },
            { optionText: "5", displayOrder: 3, isCorrect: false },
          ]
        },
        {
          questionText: "Is the Earth round?",
          questionType: QuestionType.TRUE_FALSE,
          points: 10,
          options: [
            { optionText: "True", displayOrder: 1, isCorrect: true },
            { optionText: "False", displayOrder: 2, isCorrect: false },
          ]
        }
      ];

      for (const qData of q1Questions) {
        const question = AppDataSource.getRepository(Question).create({
          quiz: quiz1,
          questionText: qData.questionText,
          questionType: qData.questionType,
          points: qData.points,
        });
        await AppDataSource.getRepository(Question).save(question);

        for (const oData of qData.options) {
          const option = AppDataSource.getRepository(QuestionOption).create({
            question,
            optionText: oData.optionText,
            displayOrder: oData.displayOrder,
            isCorrect: oData.isCorrect,
          });
          await AppDataSource.getRepository(QuestionOption).save(option);
        }
      }

      const quiz2 = quizRepository.create({
        title: "Science - Medium",
        description: "Test your science knowledge",
        category: savedCategories[1],
        difficulty: QuizDifficulty.MEDIUM,
        timeLimitMinutes: 8,
        isPublished: true,
        isDeleted: false,
        createdBy: admin
      });
      await quizRepository.save(quiz2);

      const q2Questions = [
        {
          questionText: "What is the chemical symbol for water?",
          questionType: QuestionType.SINGLE_CHOICE,
          points: 15,
          options: [
            { optionText: "H2O", displayOrder: 1, isCorrect: true },
            { optionText: "CO2", displayOrder: 2, isCorrect: false },
            { optionText: "O2", displayOrder: 3, isCorrect: false },
          ]
        },
        {
          questionText: "What planet is known as the Red Planet?",
          questionType: QuestionType.SINGLE_CHOICE,
          points: 15,
          options: [
            { optionText: "Venus", displayOrder: 1, isCorrect: false },
            { optionText: "Mars", displayOrder: 2, isCorrect: true },
            { optionText: "Jupiter", displayOrder: 3, isCorrect: false },
          ]
        }
      ];

      for (const qData of q2Questions) {
        const question = AppDataSource.getRepository(Question).create({
          quiz: quiz2,
          questionText: qData.questionText,
          questionType: qData.questionType,
          points: qData.points,
        });
        await AppDataSource.getRepository(Question).save(question);

        for (const oData of qData.options) {
          const option = AppDataSource.getRepository(QuestionOption).create({
            question,
            optionText: oData.optionText,
            displayOrder: oData.displayOrder,
            isCorrect: oData.isCorrect,
          });
          await AppDataSource.getRepository(QuestionOption).save(option);
        }
      }

      console.log("Quizzes seeded!");
    } else {
      console.log("Quizzes already exist, skipping.");
    }

    console.log("\n✅ Database seeding complete!");
    console.log("\n📝 Login credentials:");
    console.log("   Admin:");
    console.log("   - Email: rajputvirendrasinh317@gmail.com");
    console.log("   - Password: Admin123!");
    console.log("\n   (Use your existing test user account for testing.");

  } catch (error) {
    console.error("Seeding failed:", error);
  } finally {
    await AppDataSource.destroy();
    process.exit(0);
  }
}

seedDatabase();
