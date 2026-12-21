import app from "./app.js";
import { pool } from "./config/db.js";
import env from "./config/env.js";
import initDatabase from "./database/init.js";

const startServer = async () => {
  try {
    await pool.query("SELECT NOW()");

    console.log("Database connection successful!");

    await initDatabase();

    const server = app.listen(env.port, () => {
      console.log(`Server listening on port: ${env.port}`);
    });

    server.on("error", (error) => {
      console.error("Server startup failed:", error);
      process.exit(1);
    });
  } catch (error) {
    console.error("Database initialization failed:", error);
    process.exit(1);
  }
};

startServer();
