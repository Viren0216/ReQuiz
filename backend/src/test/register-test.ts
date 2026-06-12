import { AuthService } from "../services/AuthService.js";
import { connectDatabase } from "../config/connectDatabase.js";

await connectDatabase();

const authService =
  new AuthService();

const user =
  await authService.register({
    username: "testuser",
    email: "test@test.com",
    password: "Password123",
  });

console.log(user);