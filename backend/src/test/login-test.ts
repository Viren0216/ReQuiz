import { connectDatabase } from "../config/connectDatabase.js";
import { AuthService } from "../services/AuthService.js";

await connectDatabase();

const authService =
  new AuthService();

const result =
  await authService.login({
    email: "test@test.com",
    password: "Password1",
  });

console.log(result); 


//npx tsx src/test/login-test.ts