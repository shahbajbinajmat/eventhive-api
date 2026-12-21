
import pg from "pg";
import env from "./env.js";

const { Pool } = pg;

export const pool = new Pool({
    connectionString: env.database_url,
});

pool.on("connect", () => {
    console.log("Connected to PostgreSQL");
});

pool.on("error", (error) => {
    console.error("Unexpected PostgreSQL error:", error);
});
