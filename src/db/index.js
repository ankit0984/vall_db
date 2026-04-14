import "dotenv/config";
import { drizzle } from "drizzle-orm/mysql2";
import { authSchema } from "../schema/auth-schema.js";

// You can specify any property from the mysql2 connection options
const db = drizzle({
  connection: { uri: process.env.DATABASE_URL },
  schema: authSchema,
  mode: "default",
});

export { db };
