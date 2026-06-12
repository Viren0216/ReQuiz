import "reflect-metadata";
import app from "./app.js";
import { env } from "./config/env.js";
import { connectDatabase } from "./config/connectDatabase.js";

const startServer = async () => {
  await connectDatabase();

app.listen(env.PORT, () => {
  console.log(`Server running on port http://localhost:${env.PORT}`);
});
};

startServer();