import "dotenv/config";
import { drizzle } from "drizzle-orm/node-postgres";
import { Pool } from "pg";
import * as schema from "./schema";

const databaseUrl = process.env.DATABASE_URL;

if (!databaseUrl) {
  throw new Error("DATABASE_URL is not defined");
}

const pool = new Pool({
  connectionString: databaseUrl,
});

// pg evicts the idle client before emitting this error, outside any query's try/catch.
pool.on("error", (error) => {
  console.error("Idle PostgreSQL connection failed", error.message);
});

export const db = drizzle(pool, { schema });

export { pool };
