import { drizzle } from "drizzle-orm/postgres-js";
import postgres from "postgres";
import dotenv from "dotenv";
import * as schema from "./schema";

// Load environment variables
dotenv.config();

// Neon DB connection string from environment
const connectionString = process.env.DATABASE_URL!;

if (!connectionString) {
  throw new Error("DATABASE_URL environment variable is required");
}

// Create postgres client optimized for Neon serverless
// Neon uses connection pooling, so we keep max connections moderate
export const client = postgres(connectionString, {
  max: 10, // Lower max for serverless (Neon handles pooling)
  idle_timeout: 20, // Shorter idle timeout for serverless
  connect_timeout: 10, // Longer connect timeout for cold starts
});

// Create drizzle instance with schema
export const db = drizzle(client, { schema });

// Export schema and types
export * from "./schema";

// Cleanup function for graceful shutdown
export const closeDatabase = async () => {
  await client.end();
  console.log("Database connection closed");
};
