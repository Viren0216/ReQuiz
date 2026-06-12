import { AppDataSource } from "./database.js";
import { GamificationService } from "../services/GamificationService.js";

export const connectDatabase = async () => {
  try {
    await AppDataSource.initialize();

   

    console.log("Database connected successfully");

    // Initialize default badges
    const gamificationService = new GamificationService();
    await gamificationService.initializeBadges();
    console.log("Badges initialized successfully");
  } catch (error) {
    console.error("Database connection failed");
    console.error(error);
    process.exit(1);
  }
};
